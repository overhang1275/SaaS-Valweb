import { Brand } from "@/components/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="auth-shell"><header className="auth-header"><Brand /><span className="auth-context">Acceso privado</span></header><main id="main-content" className="auth-main">{children}</main><footer className="auth-footer"><span>Verifolia · Gestión documental</span><span>¿Necesitas acceso? Contacta a tu administrador.</span></footer></div>;
}
