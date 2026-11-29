import type { LegalPage } from "@gami/core";
import { saveLegalPage } from "@/lib/actions/legal";

export function LegalForm({ page }: { page: LegalPage }) {
  return (
    <form className="admin-form" action={saveLegalPage}>
      <input type="hidden" name="slug" value={page.slug} />
      <div className="field">
        <label htmlFor={`title-${page.slug}`}>Título</label>
        <input id={`title-${page.slug}`} name="title" defaultValue={page.title} required maxLength={160} />
      </div>
      <div className="field">
        <label htmlFor={`body-${page.slug}`}>Texto</label>
        <textarea
          id={`body-${page.slug}`}
          name="body"
          defaultValue={page.body}
          style={{ minHeight: 260 }}
          required
        />
      </div>
      <p className="small muted" style={{ margin: 0 }}>
        Separa los párrafos con una línea en blanco. Es una plantilla: revísala con asesoría legal
        antes de publicar.
      </p>
      <div className="actions">
        <button className="btn btn-primary btn--sm" type="submit">Guardar</button>
        <a className="btn btn-ghost btn--sm" href={`/legal/${page.slug}`} target="_blank" rel="noopener">
          Ver página ↗
        </a>
      </div>
    </form>
  );
}
