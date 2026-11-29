import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { logoutAction } from "@/lib/actions/auth";
import { requireAdminPage } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage();
  const displayName = session.profile.display_name || session.user.email || "Administración";
  const email = session.profile.email || session.user.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="admin-shell">
      <AdminSidebar displayName={displayName} email={email} />
      <div className="admin-main">
        <header className="admin-top">
          <div>
            <span className="app-kicker" style={{ fontSize: ".58rem", letterSpacing: ".16em", textTransform: "uppercase", color: "var(--terra)", fontWeight: 700 }}>
              Papelería Librería Gami
            </span>
            <h1>Panel de gestión</h1>
          </div>
          <div className="admin-top__user">
            <span className="admin-avatar" aria-hidden="true">{initial}</span>
            <span>{displayName}</span>
            <form action={logoutAction}>
              <button className="btn btn--sm btn--line" type="submit">Salir</button>
            </form>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
