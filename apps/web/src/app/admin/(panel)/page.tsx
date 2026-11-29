import Link from "next/link";
import { formatDate } from "@gami/core";
import { getAdminInquiries, getAdminStats } from "@/lib/data";

const statusLabel: Record<string, string> = {
  new: "Nueva",
  read: "Leída",
  answered: "Respondida",
  archived: "Archivada",
};

export default async function AdminDashboard() {
  const [stats, inquiries] = await Promise.all([getAdminStats(), getAdminInquiries()]);
  const recent = inquiries.slice(0, 5);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Resumen</h2>
          <p>El estado de la web y las últimas consultas recibidas.</p>
        </div>
        <div className="row">
          <Link className="btn btn--sm btn--line" href="/" target="_blank" rel="noopener">Ver web ↗</Link>
          <Link className="btn btn--sm btn-primary" href="/admin/libros/nuevo">Añadir libro</Link>
        </div>
      </div>

      <div className="admin-grid">
        <article className="admin-stat"><span>Libros</span><b>{stats.books}</b></article>
        <article className="admin-stat"><span>Servicios</span><b>{stats.services}</b></article>
        <article className="admin-stat"><span>Novedades</span><b>{stats.news}</b></article>
        <article className="admin-stat"><span>Consultas nuevas</span><b>{stats.newInquiries}</b></article>
      </div>

      <div className="admin-card admin-card--flush">
        <div className="admin-toolbar" style={{ padding: "18px 20px 0" }}>
          <h3 style={{ margin: 0 }}>Últimas consultas</h3>
          <Link className="btn btn--sm btn--line" href="/admin/consultas">Ver todas</Link>
        </div>
        {recent.length ? (
          <div className="table-wrap" style={{ border: 0, margin: 0 }}>
            <table className="admin-table">
              <thead>
                <tr><th>Fecha</th><th>Cliente</th><th>Busca</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {recent.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td>{formatDate(inquiry.createdAt)}</td>
                    <td><b>{inquiry.name}</b><br /><span className="muted">{inquiry.contact}</span></td>
                    <td>{inquiry.query}</td>
                    <td><span className={`badge-status badge-status--${inquiry.status}`}>{statusLabel[inquiry.status] ?? inquiry.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty" style={{ margin: 20 }}>Todavía no hay consultas.</p>
        )}
      </div>

      <div className="admin-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <Link className="admin-card" href="/admin/libros">
          <h3>Libros →</h3>
          <p>Añade recomendados, cambia la disponibilidad y ordena las estanterías.</p>
        </Link>
        <Link className="admin-card" href="/admin/novedades">
          <h3>Novedades →</h3>
          <p>Publica firmas, club de lectura y recomendaciones de temporada.</p>
        </Link>
        <Link className="admin-card" href="/admin/importar">
          <h3>Importar →</h3>
          <p>Sube un CSV de libros y revisa el historial de importaciones.</p>
        </Link>
      </div>
    </>
  );
}
