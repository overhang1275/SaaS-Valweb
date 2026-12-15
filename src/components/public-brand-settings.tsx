import { ActionForm } from "@/components/action-form";
import { savePublicBrandSettingsAction } from "@/features/system/actions";
import { contrastingText, type PublicBrand } from "@/features/system/public-brand";
import { Brand } from "@/components/brand";
import type { CSSProperties } from "react";

export function PublicBrandSettings({ settings }: { settings: PublicBrand }) {
  return <section className="form-section public-brand-settings" aria-labelledby="public-brand-title">
    <div><h2 id="public-brand-title">Marca de los enlaces públicos</h2><p>Personaliza la consulta que verán las personas al abrir los enlaces compartidos.</p></div>
    <ActionForm action={savePublicBrandSettingsAction} label="Guardar marca">
      <div className="field"><label htmlFor="public-brand-name">Nombre de la marca</label><input id="public-brand-name" name="name" defaultValue={settings.name} required maxLength={60} autoComplete="organization" /></div>
      <div className="field"><label htmlFor="public-brand-logo">Logo (dirección de imagen)</label><input id="public-brand-logo" name="logoUrl" type="text" inputMode="url" autoComplete="url" defaultValue={settings.logoUrl ?? ""} maxLength={2048} placeholder="https://empresa.com/logo.png" aria-describedby="public-brand-logo-help" /><p className="help" id="public-brand-logo-help">Usa una dirección HTTPS pública o una ruta interna de imagen. Déjalo vacío para mostrar el símbolo predeterminado.</p></div>
      <div className="public-brand-colors">
        <div className="field"><label htmlFor="public-brand-primary">Color principal</label><input id="public-brand-primary" name="primaryColor" type="color" defaultValue={settings.primaryColor} /><span className="help">Panel destacado y botones</span></div>
        <div className="field"><label htmlFor="public-brand-accent">Color de acento</label><input id="public-brand-accent" name="accentColor" type="color" defaultValue={settings.accentColor} /><span className="help">Detalles e indicadores</span></div>
      </div>
      <div className="public-brand-preview" style={{ backgroundColor: settings.primaryColor, color: contrastingText(settings.primaryColor), "--public-accent": settings.accentColor, "--public-on-accent": contrastingText(settings.accentColor) } as CSSProperties}>
        <Brand name={settings.name} logoUrl={settings.logoUrl} /><span>Así aparecerá la marca en una consulta.</span>
      </div>
    </ActionForm>
  </section>;
}
