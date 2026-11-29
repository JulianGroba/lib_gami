import Link from "next/link";
import { formatDate } from "@gami/core";
import { getAdminNews } from "@/lib/data";

export default async function AdminNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, news] = await Promise.all([searchParams, getAdminNews()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Novedades</h2>
          <p>Firmas, club de lectura y recomendaciones de temporada.</p>
        </div>
        <Link className="btn btn-primary btn--sm" href="/admin/novedades/nuevo">Nueva novedad</Link>
      </div>

      {ok ? <p className="form-status form-status--ok" role="status">Novedad guardada.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{decodeURIComponent(error)}</p> : null}

      <div className="admin-card admin-card--flush">
        {news.length ? (
          <div className="table-wrap" style={{ border: 0, margin: 0 }}>
            <table className="admin-table">
              <thead>
                <tr><th>Título</th><th>Fecha</th><th>Estado</th><th></th></tr>
              </thead>
              <tbody>
                {news.map((post) => (
                  <tr key={post.id}>
                    <td><b>{post.title}</b><br /><span className="muted">/{post.slug}</span></td>
                    <td>{formatDate(post.publishedAt)}</td>
                    <td>
                      <span className={`badge-status ${post.isPublished ? "" : "badge-status--new"}`}>
                        {post.isPublished ? "Publicada" : "Borrador"}
                      </span>
                    </td>
                    <td><Link href={`/admin/novedades/${post.slug}`}>Editar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty" style={{ margin: 20 }}>
            <p>Todavía no hay novedades.</p>
            <p className="small"><Link href="/admin/novedades/nuevo">Publica la primera</Link>.</p>
          </div>
        )}
      </div>
    </>
  );
}
