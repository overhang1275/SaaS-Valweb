import { Files } from "lucide-react";

export function Brand({ name = "Verifolia", logoUrl }: { name?: string; logoUrl?: string | null }) {
  // eslint-disable-next-line @next/next/no-img-element -- Customer logos may use any trusted HTTPS host.
  const logo = logoUrl ? <img className="brand-logo" src={logoUrl} alt="" /> : null;
  return <span className="brand">{logo || <span className="brand-mark"><Files size={20} strokeWidth={2.2} aria-hidden="true" /></span>}<span className="brand-wordmark">{name}</span></span>;
}
