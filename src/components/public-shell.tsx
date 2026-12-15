import type { CSSProperties, ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { contrastingText, defaultPublicBrand, type PublicBrand } from "@/features/system/public-brand";

export function PublicShell({ title, description, eyebrow = "Consulta documental", children, brand = defaultPublicBrand }: { title: string; description: string; eyebrow?: string; children: ReactNode; brand?: PublicBrand }) {
  const style = { "--public-primary": brand.primaryColor, "--public-on-primary": contrastingText(brand.primaryColor), "--public-accent": brand.accentColor, "--public-on-accent": contrastingText(brand.accentColor) } as CSSProperties;
  return <div className="public-shell" style={style}>
    <main id="main-content" className="public-page">
      <div className="public-frame">
        <aside className="public-story" aria-labelledby="public-story-title">
          <Brand name={brand.name} logoUrl={brand.logoUrl} />
          <div className="public-story-copy">
            <p className="public-eyebrow"><span aria-hidden="true" />{eyebrow}</p>
            <h1 id="public-story-title">{title}</h1>
            <p>{description}</p>
          </div>
          <div className="public-document-art" aria-hidden="true">
            <svg viewBox="0 0 300 230" fill="none">
              <path d="M80 28h103l42 42v125a18 18 0 0 1-18 18H80a18 18 0 0 1-18-18V46a18 18 0 0 1 18-18Z" fill="#F7F4E9" />
              <path d="M183 28v30a12 12 0 0 0 12 12h30" stroke="#A9C7B5" strokeWidth="4" />
              <path d="M94 91h73M94 113h86M94 135h55" stroke="#BCD0C2" strokeWidth="8" strokeLinecap="round" />
              <path d="M94 169h40" stroke="var(--public-accent)" strokeWidth="8" strokeLinecap="round" />
              <circle cx="192" cy="162" r="39" fill="var(--public-accent)" />
              <path d="m175 162 12 12 23-25" stroke="var(--public-on-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="60" cy="60" r="5" fill="var(--public-accent)" />
              <circle cx="245" cy="114" r="4" fill="#A9C7B5" />
              <path d="M36 178c14 0 22 8 22 22" stroke="#6D9581" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="public-story-note"><ShieldCheck size={18} aria-hidden="true" /><span>Puedes volver desde este mismo enlace.</span></div>
        </aside>
        <section className="public-workspace" aria-label="Consulta">
          {children}
        </section>
      </div>
      <footer className="public-footer"><span>{brand.name}</span><span>Consulta compartida por tu organización</span></footer>
    </main>
  </div>;
}
