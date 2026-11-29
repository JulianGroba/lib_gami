import type { Review } from "@gami/core";
import { saveReview } from "@/lib/actions/reviews";

export function ReviewForm({ review }: { review?: Review }) {
  return (
    <form className="admin-form" action={saveReview}>
      {review ? <input type="hidden" name="id" value={review.id} /> : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor={`author-${review?.id ?? "new"}`}>Autor *</label>
          <input id={`author-${review?.id ?? "new"}`} name="author" defaultValue={review?.author ?? ""} required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor={`rating-${review?.id ?? "new"}`}>Estrellas</label>
          <select id={`rating-${review?.id ?? "new"}`} name="rating" defaultValue={review?.rating ?? 5}>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>{rating}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`quote-${review?.id ?? "new"}`}>Reseña *</label>
        <textarea id={`quote-${review?.id ?? "new"}`} name="quote" defaultValue={review?.quote ?? ""} required maxLength={800} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor={`source-${review?.id ?? "new"}`}>Fuente</label>
          <input id={`source-${review?.id ?? "new"}`} name="source" defaultValue={review?.source ?? "Google"} maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor={`order-${review?.id ?? "new"}`}>Orden</label>
          <input id={`order-${review?.id ?? "new"}`} name="sortOrder" type="number" min="0" max="999" defaultValue={review?.sortOrder ?? 0} />
        </div>
      </div>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={review?.published ?? true} />
        <span>Visible en la web</span>
      </label>
      <div className="actions">
        <button className="btn btn-primary btn--sm" type="submit">{review ? "Guardar cambios" : "Añadir reseña"}</button>
      </div>
    </form>
  );
}
