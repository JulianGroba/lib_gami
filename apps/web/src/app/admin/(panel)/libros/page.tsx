import Link from "next/link";
import { getAdminBooks } from "@/lib/data";

export default async function AdminBooksPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, books] = await Promise.all([searchParams, getAdminBooks()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Libros</h2>
          <p>Recomendados, novedades y disponibilidad. La web solo muestra los activos.</p>
        </div>
        <Link className="btn btn-primary btn--sm" href="/admin/libros/nuevo">Nuevo libro</Link>
      </div>

      {ok ? <p className="form-status form-status--ok" role="status">Libro guardado.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{decodeURIComponent(error)}</p> : null}

      <div className="admin-card admin-card--flush">
        {books.length ? (
          <div className="table-wrap" style={{ border: 0, margin: 0 }}>
            <table className="admin-table">
              <thead>
                <tr><th>Título</th><th>Estantería</th><th>Disponibilidad</th><th>Web</th><th></th></tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <td>
                      <b>{book.title}</b>
                      <br />
                      <span className="muted">{book.author || "Sin autor"}{book.isbn ? ` · ${book.isbn}` : ""}</span>
                    </td>
                    <td>{book.listName ?? "—"}</td>
                    <td>{book.availability}</td>
                    <td>
                      <span className={`badge-status ${book.active ? "" : "badge-status--new"}`}>
                        {book.active ? "Visible" : "Oculto"}
                      </span>
                      {book.featured ? <><br /><span className="pill pill--gold">Destacado</span></> : null}
                    </td>
                    <td><Link href={`/admin/libros/${book.id}`}>Editar</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty" style={{ margin: 20 }}>
            <p>Todavía no hay libros.</p>
            <p className="small"><Link href="/admin/libros/nuevo">Añade el primero</Link> o importa un CSV.</p>
          </div>
        )}
      </div>
    </>
  );
}
