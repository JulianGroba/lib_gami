"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/libros", label: "Libros" },
  { href: "/admin/servicios", label: "Servicios" },
  { href: "/admin/novedades", label: "Novedades" },
  { href: "/admin/consultas", label: "Consultas" },
  { href: "/admin/resenas", label: "Reseñas" },
  { href: "/admin/ajustes", label: "Ajustes" },
  { href: "/admin/legales", label: "Legales" },
  { href: "/admin/importar", label: "Importar" },
];

export function AdminSidebar({ displayName, email }: { displayName: string; email: string }) {
  const pathname = usePathname();

  return (
    <aside className="admin-side">
      <Link className="admin-brand" href="/admin">
        <span className="brand-mark" aria-hidden="true">G</span>
        <span>
          <b>Gami</b>
          <small>Panel de gestión</small>
        </span>
      </Link>

      <nav className="admin-nav" aria-label="Secciones del panel">
        <span className="admin-nav__title">Contenido</span>
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="admin-side__foot">
        <span>{displayName || email}</span>
        <Link href="/" target="_blank" rel="noopener">Ver la web ↗</Link>
        <a href="https://github.com/JulianGroba/lib_gami" target="_blank" rel="noopener">Código en GitHub ↗</a>
      </div>
    </aside>
  );
}
