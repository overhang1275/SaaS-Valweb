import nodemailer from 'nodemailer';
import addressparser from 'nodemailer/lib/addressparser';
import { z } from 'zod';
import { getSmtpConfig } from '../system/mail-settings';
export { encryptSecret as encryptAccessToken, decryptSecret as decryptAccessToken } from '../../lib/secrets';

const htmlEscapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => htmlEscapes[char]);
async function smtpConfig() {
  const config = await getSmtpConfig();
  if (!process.env.NEXTAUTH_URL) throw new Error('El correo SMTP no está configurado.');
  return { ...config, baseUrl: process.env.NEXTAUTH_URL };
}

function createSmtpTransport(config: Awaited<ReturnType<typeof smtpConfig>>) {
  return nodemailer.createTransport({ host: config.host, port: config.port, connectionTimeout: 4000, greetingTimeout: 4000, socketTimeout: 8000, disableFileAccess: true, disableUrlAccess: true, secure: config.port === 465, requireTLS: Boolean(config.user), tls: { minVersion: 'TLSv1.2' }, auth: config.user ? { user: config.user, pass: config.password } : undefined });
}

export async function sendAccessEmail(email: string, token: string, purpose: 'INVITE' | 'RESET'): Promise<void> {
  const config = await smtpConfig();
  const url = new URL('/establecer-password', config.baseUrl);
  url.searchParams.set('token', token);
  const invite = purpose === 'INVITE';
  const title = invite ? 'Activa tu acceso' : 'Restablece tu contraseña';
  const intro = invite
    ? 'Te invitaron a unirte a Verifolia. Crea una contraseña para acceder a tu espacio.'
    : 'Recibimos una solicitud para cambiar la contraseña de tu cuenta de Verifolia.';
  const action = invite ? 'Crear contraseña' : 'Restablecer contraseña';
  const expiry = invite ? 'Este enlace vence en 48 horas.' : 'Este enlace vence en 1 hora.';
  const link = escapeHtml(url.toString());
  const text = `${intro}\n\n${action}: ${url.toString()}\n${expiry}\n\nSi no solicitaste este acceso, ignora este mensaje.`;
  const html = `<!doctype html>
<html lang="es">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f4f1e8;color:#203632;font-family:Arial,Helvetica,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${intro}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f4f1e8;">
      <tr><td align="center" style="padding:36px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;">
          <tr><td style="padding:0 8px 20px;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
              <td align="center" valign="middle" width="36" height="36" style="width:36px;height:36px;border-radius:9px;background:#347a62;color:#fffdf8;font-size:22px;font-weight:bold;">✓</td>
              <td style="padding-left:10px;color:#203632;font-size:21px;font-weight:bold;line-height:1.1;">Verifolia</td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:36px 32px;background:#fffdf8;border:1px solid #dedbcf;border-radius:12px;">
            <h1 style="margin:0 0 14px;color:#203632;font-size:25px;line-height:1.25;">${title}</h1>
            <p style="margin:0 0 26px;color:#596761;font-size:15px;line-height:1.7;">${intro}</p>
            <p style="margin:0 0 26px;">
              <a href="${link}" style="display:inline-block;padding:12px 20px;border:1px solid #203632;border-radius:8px;background:#203632;color:#fffdf8;font-size:14px;font-weight:bold;line-height:1.4;text-decoration:none;">${action}</a>
            </p>
            <p style="margin:0 0 10px;color:#596761;font-size:13px;line-height:1.6;">${expiry}</p>
            <p style="margin:0;color:#596761;font-size:13px;line-height:1.6;">Si el botón no funciona, copia este enlace en tu navegador:</p>
            <p style="margin:8px 0 0;overflow-wrap:anywhere;font-size:12px;line-height:1.6;"><a href="${link}" style="color:#235b49;">${link}</a></p>
          </td></tr>
          <tr><td style="padding:20px 8px 0;color:#596761;font-size:12px;line-height:1.6;">
            Si no solicitaste este acceso, puedes ignorar este correo.<br>Verifolia
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
  await createSmtpTransport(config).sendMail({ from: config.from, to: email, subject: invite ? 'Activa tu acceso a Verifolia' : 'Recupera tu acceso a Verifolia', text, html });
}

export async function sendConfiguredTestEmail(): Promise<string> {
  const config = await smtpConfig();
  const recipient = z.email().safeParse(config.user).success ? config.user : addressparser(config.from, { flatten: true })[0]?.address;
  if (!recipient) throw new Error('El remitente SMTP no es válido.');
  const text = 'Este mensaje confirma que el correo de Verifolia está configurado y pudo enviar desde Ajustes generales.';
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:36px 16px;background:#f4f1e8;color:#203632;font-family:Arial,Helvetica,sans-serif;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;"><tr><td style="padding:0 8px 20px;color:#203632;font-size:21px;font-weight:bold;">Verifolia</td></tr><tr><td style="padding:32px;background:#fffdf8;border:1px solid #dedbcf;border-radius:12px;"><h1 style="margin:0 0 14px;font-size:24px;">Prueba de correo</h1><p style="margin:0;color:#596761;font-size:15px;line-height:1.7;">${text}</p></td></tr><tr><td style="padding:18px 8px 0;color:#596761;font-size:12px;">Verifolia</td></tr></table></td></tr></table></body></html>`;
  await createSmtpTransport(config).sendMail({ from: config.from, to: recipient, subject: 'Prueba de correo de Verifolia', text, html });
  return recipient;
}
