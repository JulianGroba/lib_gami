import Link from "next/link";
import type { NewsPost } from "@gami/core";
import { saveNews } from "@/lib/actions/news";

export function NewsForm({ post, error }: { post?: NewsPost; error?: string }) {
  const published = post?.publishedAt
    ? new Date(post.publishedAt).toISOString().slice(0, 16)
    : new Date().toISOString().slice(0, 16);

  return (
    <form className="admin-form" action={saveNews}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      {error ? <p className="form-status form-status--error" role="alert">{error}</p> : null}

      <div className="field-row">
        <div className="field">
          <label htmlFor="title">Título *</label>
          <input id="title" name="title" defaultValue={post?.title ?? ""} required maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="slug">Slug</label>
          <input id="slug" name="slug" defaultValue={post?.slug ?? ""} maxLength={120} placeholder="se genera si se deja vacío" />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="publishedAt">Fecha de publicación</label>
          <input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={published} />
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <label className="check">
            <input type="checkbox" name="isPublished" defaultChecked={post?.isPublished ?? true} />
            <span>Publicada</span>
          </label>
        </div>
      </div>

      <div className="field">
        <label htmlFor="excerpt">Extracto</label>
        <textarea id="excerpt" name="excerpt" defaultValue={post?.excerpt ?? ""} maxLength={300} />
      </div>

      <div className="field">
        <label htmlFor="imageUrl">URL de imagen</label>
        <input id="imageUrl" name="imageUrl" type="url" defaultValue={post?.imageUrl ?? ""} placeholder="https://…/imagen.jpg" />
      </div>

      <div className="field">
        <label htmlFor="body">Texto</label>
        <textarea id="body" name="body" defaultValue={post?.body ?? ""} style={{ minHeight: 240 }} />
      </div>

      <p className="small muted" style={{ margin: 0 }}>
        Separa los párrafos con una línea en blanco. La novedad aparecerá en la web en cuanto se
        guarde con la fecha de hoy o anterior.
      </p>

      <div className="actions">
        <button className="btn btn-primary" type="submit">Guardar novedad</button>
        <Link className="btn btn-ghost" href="/admin/novedades">Cancelar</Link>
      </div>
    </form>
  );
}
