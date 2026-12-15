import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { currentActor, type Actor } from "@/features/identity/service";

export const defaultPublicBrand = { name: "Verifolia", logoUrl: null, primaryColor: "#183D38", accentColor: "#D2E875" } as const;
export type PublicBrand = { name: string; logoUrl: string | null; primaryColor: string; accentColor: string };
function luminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g)!.map(value => parseInt(value, 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrastRatio(left: number, right: number) { return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05); }
export function contrastingText(hex: string) {
  const background = luminance(hex);
  return contrastRatio(background, luminance("#183D38")) >= contrastRatio(background, 0.99) ? "#183D38" : "#FFFEFA";
}
const color = z.string().regex(/^#[\da-fA-F]{6}$/, "Usa un color hexadecimal de seis dígitos.").transform(value => value.toUpperCase()).refine(value => {
  const background = luminance(value);
  return Math.max(contrastRatio(background, luminance("#183D38")), contrastRatio(background, 0.99)) >= 4.5;
}, "Elige un color que contraste con el texto para facilitar la lectura.");
const logoUrl = z.string().trim().max(2048).refine(value => !value || !/[\p{Cc}\\]/u.test(value) && (value.startsWith("/") && !value.startsWith("//")
  ? new URL(value, "https://same-origin.invalid").origin === "https://same-origin.invalid"
  : (() => {
    try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
  })()), "Usa una dirección HTTPS o una ruta de imagen dentro de esta plataforma.").transform(value => value || null);
const schema = z.object({ name: z.string().trim().min(1).max(60), logoUrl, primaryColor: color, accentColor: color });

export async function getPublicBrandSettings() {
  const settings = await prisma.publicBrandSettings.findUnique({ where: { id: 1 }, select: { name: true, logoUrl: true, primaryColor: true, accentColor: true } });
  return settings ?? defaultPublicBrand;
}

export async function savePublicBrandSettings(actor: Actor, input: unknown) {
  const data = schema.parse(input);
  await prisma.$transaction(async tx => {
    const user = await currentActor(tx, actor, true);
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended('valweb-public-brand', 0))`;
    await tx.publicBrandSettings.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
    await tx.auditLog.create({ data: { actorId: user.id, action: "PUBLIC_BRAND_SETTINGS_UPDATED" } });
  });
}
