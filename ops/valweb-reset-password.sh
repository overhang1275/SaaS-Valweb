#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

APP=${VALWEB_APP_DIR:-/opt/valweb}
CONFIG=/etc/valweb/.env
RELEASE_LINK=$APP/current

usage() {
  cat <<'HELP'
Restablece localmente la contraseña de una cuenta activa de Valweb.
No envía correo. Requiere root dentro del LXC instalado.

  bash valweb-reset-password.sh          Restablecimiento interactivo
  bash valweb-reset-password.sh --check  Revisar instalación y dependencias
  bash valweb-reset-password.sh --help   Mostrar esta ayuda

Para una instalación ubicada en /srv, define VALWEB_APP_DIR=/srv/valweb.
HELP
}

die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

[[ ${1:-} != --help && ${1:-} != -h ]] || { usage; exit 0; }
[[ $# -eq 0 || ${1:-} == --check ]] || { usage >&2; exit 2; }
[[ $EUID -eq 0 ]] || die 'Ejecuta este script como root dentro del LXC.'
[[ -L $RELEASE_LINK && -f $CONFIG && ! -L $CONFIG ]] || die 'No se encontró /opt/valweb/current o /etc/valweb/.env.'
command -v runuser >/dev/null || die 'Falta runuser.'
command -v node >/dev/null || die 'Falta Node.js.'
RELEASE=$(realpath -e -- "$RELEASE_LINK") || die 'No se pudo resolver el release activo.'
RELEASES=$(realpath -e -- "$APP/releases") || die 'No se encontró el directorio de releases.'
[[ $RELEASE == "$RELEASES"/* && -d $RELEASE/node_modules ]] || die 'El release activo no está dentro de los releases de Valweb.'

if [[ ${1:-} == --check ]]; then
  (cd "$RELEASE" && node -e 'for (const name of ["dotenv", "pg", "argon2"]) require.resolve(name)') || die 'Falta una dependencia necesaria en el release activo.'
  cd "$RELEASE"
  node --input-type=commonjs - "$CONFIG" "$RELEASE" <<'NODE'
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const [configPath, release] = process.argv.slice(2);
let config;
try {
  config = require('dotenv').parse(fs.readFileSync(configPath, 'utf8'));
} catch {
  console.error('No se pudo leer la configuración de Valweb.');
  process.exit(78);
}
if (!config.DATABASE_URL?.trim()) {
  console.error('DATABASE_URL no está configurada en /etc/valweb/.env.');
  process.exit(78);
}
const child = String.raw`
const { Client } = require('pg');
(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    await client.query('SELECT 1');
    console.log('Conexión a PostgreSQL disponible para valweb.');
  } finally {
    await client.end();
  }
})().catch((error) => {
  const details = [error.code, error.syscall, error.address, error.port].filter(Boolean).join(' ');
  console.error('Falló la conexión a PostgreSQL' + (details ? ': ' + details : '.') );
  process.exitCode = 1;
});
`;
const env = { ...process.env, ...config, HOME: process.env.HOME, USER: 'valweb', LOGNAME: 'valweb' };
const result = spawnSync('runuser', ['--preserve-environment', '--user', 'valweb', '--', 'node', '--input-type=commonjs', '-e', child], { cwd: release, env, stdio: 'inherit' });
if (result.error) {
  console.error('No se pudo iniciar Node como el usuario valweb.');
  process.exit(1);
}
process.exit(result.status ?? 1);
NODE
  printf 'Instalación y dependencias disponibles. No se modificó ninguna cuenta.\n'
  exit 0
fi

read -r -p 'Correo de la cuenta: ' RESET_EMAIL
[[ -n $RESET_EMAIL ]] || die 'Escribe el correo de la cuenta.'
read -r -s -p 'Nueva contraseña (12 a 128 caracteres): ' RESET_PASSWORD
printf '\n'
read -r -s -p 'Repite la nueva contraseña: ' RESET_CONFIRM
printf '\n'
[[ $RESET_PASSWORD == "$RESET_CONFIRM" ]] || die 'Las contraseñas no coinciden.'
read -r -p "Para cambiar la cuenta $RESET_EMAIL, escribe RESTABLECER: " CONFIRM
[[ $CONFIRM == RESTABLECER ]] || die 'No se hizo ningún cambio.'

export VALWEB_RESET_EMAIL=$RESET_EMAIL VALWEB_RESET_PASSWORD=$RESET_PASSWORD
unset RESET_PASSWORD RESET_CONFIRM CONFIRM

cd "$RELEASE"
node --input-type=commonjs - "$CONFIG" "$RELEASE" <<'NODE'
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const [configPath, release] = process.argv.slice(2);
let config;
try {
  config = require('dotenv').parse(fs.readFileSync(configPath, 'utf8'));
} catch {
  console.error('No se pudo leer la configuración de Valweb.');
  process.exit(78);
}
if (!config.DATABASE_URL?.trim()) {
  console.error('DATABASE_URL no está configurada en /etc/valweb/.env.');
  process.exit(78);
}

const child = String.raw`
const { randomUUID } = require('node:crypto');
const { Client } = require('pg');
const { argon2id, hash } = require('argon2');
const { z } = require('zod');
(async () => {
  const email = z.email().max(254).parse(process.env.VALWEB_RESET_EMAIL.trim()).toLowerCase();
  const password = z.string().min(12).max(128).parse(process.env.VALWEB_RESET_PASSWORD);
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT "id", "name", "email", "role", "status" FROM "User" WHERE lower("email") = $1 FOR UPDATE', [email]);
    const user = found.rows[0];
    if (!user) throw new Error('No existe una cuenta con ese correo.');
    if (user.status !== 'ACTIVE') throw new Error('La cuenta no está activa. No se cambió su estado.');
    const passwordHash = await hash(password, { type: argon2id });
    await client.query('UPDATE "User" SET "passwordHash" = $1, "sessionVersion" = "sessionVersion" + 1, "updatedAt" = NOW() WHERE "id" = $2', [passwordHash, user.id]);
    await client.query('UPDATE "AccessToken" SET "usedAt" = NOW() WHERE "userId" = $1 AND "usedAt" IS NULL', [user.id]);
    await client.query('INSERT INTO "AuditLog" ("id", "action", "targetId", "createdAt") VALUES ($1, $2, $3, NOW())', [randomUUID(), 'PASSWORD_RESET_BY_OPERATOR', user.id]);
    await client.query('COMMIT');
    console.log('Contraseña restablecida para ' + user.name + ' (' + user.email + ', ' + user.role + ').');
    console.log('Se cerraron las sesiones activas. No se envió ningún correo.');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error(error instanceof Error ? error.message : 'No se pudo restablecer la contraseña.');
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})().catch(() => {
  console.error('No se pudo conectar a PostgreSQL. Revisa el servicio y la conexión DATABASE_URL configurada en /etc/valweb/.env.');
  process.exitCode = 1;
});
`;

const env = { ...process.env, ...config, VALWEB_RESET_EMAIL: process.env.VALWEB_RESET_EMAIL, VALWEB_RESET_PASSWORD: process.env.VALWEB_RESET_PASSWORD, HOME: process.env.HOME, USER: 'valweb', LOGNAME: 'valweb' };
const result = spawnSync('runuser', ['--preserve-environment', '--user', 'valweb', '--', 'node', '--input-type=commonjs', '-e', child], { cwd: release, env, stdio: 'inherit' });
if (result.error) {
  console.error('No se pudo iniciar Node como el usuario valweb.');
  process.exit(1);
}
process.exit(result.status ?? 1);
NODE

unset VALWEB_RESET_EMAIL VALWEB_RESET_PASSWORD
