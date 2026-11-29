import Link from "next/link";
import type { Book, BookList } from "@gami/core";
import { saveBook } from "@/lib/actions/books";

export function BookForm({
  book,
  lists,
  error,
}: {
  book?: Book;
  lists: BookList[];
  error?: string;
}) {
  return (
    <form className="admin-form" action={saveBook}>
      {book ? <input type="hidden" name="id" value={book.id} /> : null}

      {error ? <p className="form-status form-status--error" role="alert">{error}</p> : null}

      <div className="field-row">
        <div className="field">
          <label htmlFor="title">Título *</label>
          <input id="title" name="title" defaultValue={book?.title ?? ""} required maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="author">Autor</label>
          <input id="author" name="author" defaultValue={book?.author ?? ""} maxLength={160} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="isbn">ISBN</label>
          <input id="isbn" name="isbn" defaultValue={book?.isbn ?? ""} placeholder="10 o 13 dígitos" />
        </div>
        <div className="field">
          <label htmlFor="publisher">Editorial</label>
          <input id="publisher" name="publisher" defaultValue={book?.publisher ?? ""} maxLength={160} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="price">Precio (€)</label>
          <input id="price" name="price" type="number" step="0.01" min="0" defaultValue={book?.price ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="stock">Stock interno</label>
          <input id="stock" name="stock" type="number" step="1" min="0" defaultValue={book?.stock ?? ""} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="listId">Estantería</label>
          <select id="listId" name="listId" defaultValue={book?.listId ?? ""}>
            <option value="">Sin estantería</option>
            {lists.map((list) => (
              <option key={list.id} value={list.id}>{list.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="availability">Disponibilidad</label>
          <select id="availability" name="availability" defaultValue={book?.availability ?? "consultar"}>
            <option value="consultar">Consultar</option>
            <option value="disponible">Disponible</option>
            <option value="agotado">Agotado</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="coverUrl">URL de portada</label>
        <input id="coverUrl" name="coverUrl" type="url" defaultValue={book?.coverUrl ?? ""} placeholder="https://…/portada.jpg" />
      </div>

      <div className="field">
        <label htmlFor="note">Comentario breve</label>
        <textarea id="note" name="note" defaultValue={book?.note ?? ""} maxLength={400} />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="sortOrder">Orden</label>
          <input id="sortOrder" name="sortOrder" type="number" min="0" max="999" defaultValue={book?.sortOrder ?? 0} />
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <label className="check" style={{ marginBottom: 8 }}>
            <input type="checkbox" name="featured" defaultChecked={book?.featured ?? false} />
            <span>Destacado en la portada</span>
          </label>
          <label className="check">
            <input type="checkbox" name="active" defaultChecked={book?.active ?? true} />
            <span>Visible en la web</span>
          </label>
        </div>
      </div>

      <p className="small muted" style={{ margin: 0 }}>
        El precio y el stock no se muestran en la web pública en esta fase. La disponibilidad sí.
      </p>

      <div className="actions">
        <button className="btn btn-primary" type="submit">Guardar libro</button>
        <Link className="btn btn-ghost" href="/admin/libros">Cancelar</Link>
      </div>
    </form>
  );
}
