import { Brand } from "@/components/brand";
import { Navigation } from "@/components/navigation";
import { LogoutButton } from "@/components/logout-button";
import { MobileNavigation } from "@/components/mobile-navigation";
import { requireActor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShieldCheck } from "lucide-react";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const actor = await requireActor();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: actor.id }, select: { name: true, email: true, tenant: { select: { name: true } } } });
  const workspace = actor.role === "ADMIN" ? "Administración" : user.tenant?.name ?? "Tu cuenta";
  return <div className="app-shell">
    <aside className="sidebar" aria-label="Navegación del espacio">
      <Brand />
      <div className="workspace-identity"><span className="workspace-monogram">{workspace.slice(0, 1).toUpperCase()}</span><div><span>Espacio de trabajo</span><strong>{workspace}</strong></div></div>
      <span className="nav-caption">Menú principal</span>
      <Navigation admin={actor.role === "ADMIN"} />
      <div className="sidebar-footer">
        <span className="sidebar-caption">Sesión iniciada</span>
        <div className="app-session"><span className="avatar" aria-hidden="true">{user.name.slice(0, 2).toUpperCase()}</span><div className="identity"><div><strong>{user.name}</strong><span>{user.email}</span></div></div></div>
        <div className="sidebar-session-meta"><span>{actor.role === "ADMIN" ? "Administrador" : "Cliente"}</span><LogoutButton /></div>
      </div>
    </aside>
    <div className="app-main">
      <header className="topbar"><div className="topbar-context"><MobileNavigation admin={actor.role === "ADMIN"} workspace={workspace} name={user.name} /><span className="mobile-brand">Verifolia</span><span>{workspace}</span></div><div className="topbar-account"><ShieldCheck size={16} aria-hidden="true" /><span className="role-label">{actor.role === "ADMIN" ? "Administrador" : "Cliente"}</span><span className="topbar-avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span></div></header>
      <main id="main-content" className="page-content">{children}</main>
      <footer className="panel-footer">Verifolia <span>·</span> Validación documental</footer>
    </div>
  </div>;
}
