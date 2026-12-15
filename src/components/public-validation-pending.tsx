import { Clock3 } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import type { PublicBrand } from "@/features/system/public-brand";

export function PublicValidationPending({ brand }: { brand: PublicBrand }) {
  return <PublicShell eyebrow="Consulta en preparación" title="Tu consulta todavía no está lista" description="La organización que te compartió este enlace aún está preparando el acceso." brand={brand}>
    <section className="public-state-panel" aria-labelledby="public-pending-title">
      <span className="public-state-icon"><Clock3 size={26} strokeWidth={1.8} aria-hidden="true" /></span>
      <p className="public-state-label">En preparación</p>
      <h2 id="public-pending-title">Vuelve a intentarlo más tarde</h2>
      <p>La consulta aparecerá en este mismo enlace cuando esté lista.</p>
      <div className="public-state-note"><strong>¿Esperabas que ya funcionara?</strong><span>Pregunta a quien te compartió el enlace.</span></div>
    </section>
  </PublicShell>;
}
