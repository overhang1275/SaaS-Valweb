import type { Metadata, Viewport } from "next";
import { PublicInstall } from "@/components/public-install";
import { notFound } from "next/navigation";
import { getPublicValidation, isPublicValidationPending } from "@/features/public/service";
import { PublicValidation } from "@/components/public-validation";
import { PublicAccessForm } from "@/components/public-access-form";
import { cookies } from "next/headers";
import { PUBLIC_ACCESS_COOKIE, hasPublicValidationAccess } from "@/features/public/access";
import { PublicValidationPending } from "@/components/public-validation-pending";
import { PublicShell } from "@/components/public-shell";
import { getPublicBrandSettings } from "@/features/system/public-brand";

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await getPublicBrandSettings()).primaryColor, colorScheme: "light" };
}
export async function generateMetadata({ params }: { params: Promise<{ publicToken: string }> }): Promise<Metadata> {
  const { publicToken } = await params; const [validation, brand] = await Promise.all([getPublicValidation(publicToken), getPublicBrandSettings()]);
  if (!validation) return { title: await isPublicValidationPending(publicToken) ? `Consulta en preparación · ${brand.name}` : "Validación no disponible", applicationName: brand.name };
  const title = validation.requireClientAccess ? "Acceso a la consulta" : validation.title;
  return {
    title,
    applicationName: brand.name,
    manifest: `/v/${publicToken}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: Array.from(title).slice(0, 12).join(""), statusBarStyle: "default" },
    icons: { apple: [{ url: "/pwa/icon-180.png", sizes: "180x180", type: "image/png" }] },
  };
}

export default async function PublicValidationPage({ params }: { params: Promise<{ publicToken: string }> }) {
  const { publicToken } = await params;
  const [validation, brand] = await Promise.all([getPublicValidation(publicToken), getPublicBrandSettings()]);
  if (!validation) {
    if (await isPublicValidationPending(publicToken)) return <PublicValidationPending brand={brand} />;
    notFound();
  }
  const allowed = !validation.requireClientAccess || await hasPublicValidationAccess(validation.id, (await cookies()).get(PUBLIC_ACCESS_COOKIE)?.value);
  return <PublicShell
    eyebrow={allowed ? "Consulta compartida" : "Consulta protegida"}
    title={allowed ? validation.title : "Accede a la consulta"}
    description={allowed ? validation.instructions : "Para continuar, entra con el correo y la contraseña de tu cuenta de cliente."}
    brand={brand}
  >{allowed ? <><PublicValidation token={publicToken} /><PublicInstall /></> : <PublicAccessForm token={publicToken} />}</PublicShell>;
}
