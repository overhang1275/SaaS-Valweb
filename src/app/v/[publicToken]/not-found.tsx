import { CircleAlert } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { getPublicBrandSettings } from "@/features/system/public-brand";

export default async function ValidationUnavailable() {
  const brand = await getPublicBrandSettings();
  return <PublicShell eyebrow="Enlace compartido" title="Validación no disponible" description="No podemos abrir esta consulta en este momento." brand={brand}>
    <section className="public-state-panel" aria-labelledby="public-unavailable-title">
      <span className="public-state-icon unavailable"><CircleAlert size={26} strokeWidth={1.8} aria-hidden="true" /></span>
      <p className="public-state-label">Enlace no disponible</p>
      <h2 id="public-unavailable-title">Revisa el enlace</h2>
      <p>Puede que aún no esté activo o que ya no esté disponible. Si necesitas consultar el documento, pide ayuda a quien te lo compartió.</p>
    </section>
  </PublicShell>;
}
