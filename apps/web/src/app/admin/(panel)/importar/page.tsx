import Link from "next/link";
import { formatDate } from "@gami/core";
import { getAdminImports } from "@/lib/data";

const statusLabel: Record<string, string> = {
  completed: "Completada",
  partial: "Parcial",
  failed: "Fallida",
};

export default async function AdminImportPage() {
  const imports = await getAdminImports();

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Importar datos</h2>
          <p>Alimentar la base de datos con los libros que ya tienes.</p>
        </div>
      </div>

      <div className="admin-card">
        <h3>Estado del estudio</h3>
        <p>
          Estamos definiendo con Kike qué datos existen, en qué formato y con qué frecuencia. La
          vía recomendada para libros es un CSV validado; los servicios, novedades y reseñas se
          editan a mano desde este panel.
        </p>
        <p className="small muted">
          Documento completo:{" "}
          <a
            href="https://github.com/JulianGroba/lib_gami/blob/main/docs/IMPORTACION.md"
            target="_blank"
            rel="noopener"
            style={{ textDecoration: "underline" }}
          >
            docs/IMPORTACION.md ↗
          </a>
        </p>
      </div>

      <div className="admin-card">
        <h3>Cómo importar un CSV de libros</h3>
        <ol style={{ margin: "0 0 0 18px", padding: 0, fontSize: ".88rem", color: "var(--ink-2)", lineHeight: 1.8 }}>
          <li>Descarga la plantilla y rellénala con los libros.</li>
          <li>Prueba en seco y revisa los errores.</li>
          <li>Importa de verdad. Cada fila se actualiza por ISBN o por título + autor.</li>
        </ol>
        <pre
          style={{
            background: "var(--green-dark)",
            color: "#f3ecdd",
            padding: "14px 16px",
            borderRadius: 10,
            fontSize: ".74rem",
            overflowX: "auto",
            marginTop: 14,
          }}
        >
{`npm run import:books -- --file supabase/imports/mis-libros.csv --dry-run
npm run import:books -- --file supabase/imports/mis-libros.csv`}
        </pre>
        <p className="small muted" style={{ marginTop: 10 }}>
          Requiere <code>SUPABASE_SERVICE_ROLE_KEY</code> en <code>.env.local</code>. La clave no
          se sube al repositorio.
        </p>
        <div className="row" style={{ marginTop: 14 }}>
          <a
            className="btn btn--sm btn--line"
            href="https://github.com/JulianGroba/lib_gami/blob/main/supabase/imports/books.example.csv"
            target="_blank"
            rel="noopener"
          >
            Ver plantilla CSV ↗
          </a>
          <Link className="btn btn--sm btn--line" href="/admin/libros">Revisar libros</Link>
        </div>
      </div>

      <div className="admin-card admin-card--flush">
        <div className="admin-toolbar" style={{ padding: "18px 20px 0" }}>
          <h3 style={{ margin: 0 }}>Historial de importaciones</h3>
        </div>
        {imports.length ? (
          <div className="table-wrap" style={{ border: 0, margin: 0 }}>
            <table className="admin-table">
              <thead>
                <tr><th>Fecha</th><th>Archivo</th><th>Entidad</th><th>Filas</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {imports.map((item) => (
                  <tr key={item.id}>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>{item.filename ?? "—"}</td>
                    <td>{item.entity}</td>
                    <td>{item.rowsOk} / {item.rowsTotal}{item.rowsError ? ` · ${item.rowsError} errores` : ""}</td>
                    <td><span className={`badge-status ${item.status === "failed" ? "badge-status--new" : ""}`}>{statusLabel[item.status] ?? item.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty" style={{ margin: 20 }}>
            Todavía no se ha ejecutado ninguna importación.
          </p>
        )}
      </div>
    </>
  );
}
