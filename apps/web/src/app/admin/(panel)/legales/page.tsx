import { LegalForm } from "@/components/admin/legal-form";
import { getAdminLegalPages } from "@/lib/data";

export default async function AdminLegalPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, pages] = await Promise.all([searchParams, getAdminLegalPages()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Páginas legales</h2>
          <p>Aviso legal, privacidad y cookies. Son plantillas: revísalas antes de publicar.</p>
        </div>
      </div>

      {ok ? <p className="form-status form-status--ok" role="status">Página guardada.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{decodeURIComponent(error)}</p> : null}

      <div className="stack">
        {pages.map((page) => (
          <section className="admin-card" key={page.slug}>
            <h3>{page.title}</h3>
            <LegalForm page={page} />
          </section>
        ))}
      </div>
    </>
  );
}
