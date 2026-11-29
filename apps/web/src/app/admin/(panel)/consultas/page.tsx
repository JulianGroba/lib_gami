import { formatDate } from "@gami/core";
import { updateInquiryStatus } from "@/lib/actions/inquiries";
import { getAdminInquiries } from "@/lib/data";

const statusLabel: Record<string, string> = {
  new: "Nueva",
  read: "Leída",
  answered: "Respondida",
  archived: "Archivada",
};

export default async function AdminInquiriesPage() {
  const inquiries = await getAdminInquiries();

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Consultas</h2>
          <p>Peticiones de clientes. Solo se ven desde este panel.</p>
        </div>
        <span className="pill">{inquiries.filter((item) => item.status === "new").length} nuevas</span>
      </div>

      <div className="admin-card admin-card--flush">
        {inquiries.length ? (
          <div className="table-wrap" style={{ border: 0, margin: 0 }}>
            <table className="admin-table">
              <thead>
                <tr><th>Fecha</th><th>Cliente</th><th>Busca</th><th>Mensaje</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td>{formatDate(inquiry.createdAt)}</td>
                    <td>
                      <b>{inquiry.name}</b>
                      <br />
                      <span className="muted">{inquiry.contact}</span>
                    </td>
                    <td>{inquiry.query}</td>
                    <td style={{ maxWidth: 320 }}>
                      {inquiry.message ? (
                        <details>
                          <summary>Ver mensaje</summary>
                          <p style={{ margin: "8px 0 0", whiteSpace: "pre-wrap" }}>{inquiry.message}</p>
                        </details>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <form action={updateInquiryStatus} className="admin-form" style={{ gap: 8 }}>
                        <input type="hidden" name="id" value={inquiry.id} />
                        <select name="status" defaultValue={inquiry.status} aria-label={`Estado de la consulta de ${inquiry.name}`}>
                          <option value="new">Nueva</option>
                          <option value="read">Leída</option>
                          <option value="answered">Respondida</option>
                          <option value="archived">Archivada</option>
                        </select>
                        <button className="btn btn--sm btn--line" type="submit">Guardar</button>
                      </form>
                      <span className={`badge-status badge-status--${inquiry.status}`} style={{ marginTop: 6 }}>
                        {statusLabel[inquiry.status] ?? inquiry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty" style={{ margin: 20 }}>
            <p>Todavía no hay consultas.</p>
            <p className="small">Cuando alguien use el formulario de la web, aparecerá aquí.</p>
          </div>
        )}
      </div>
    </>
  );
}
