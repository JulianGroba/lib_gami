import { ReviewForm } from "@/components/admin/review-form";
import { getAdminReviews } from "@/lib/data";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, reviews] = await Promise.all([searchParams, getAdminReviews()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Reseñas</h2>
          <p>Las opiniones que se muestran en la portada. Cópialas de Google o escríbelas a mano.</p>
        </div>
      </div>

      {ok ? <p className="form-status form-status--ok" role="status">Reseña guardada.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{decodeURIComponent(error)}</p> : null}

      <div className="stack">
        {reviews.map((review) => (
          <section className="admin-card" key={review.id}>
            <h3>{review.author} · {review.rating} ★</h3>
            <ReviewForm review={review} />
          </section>
        ))}
      </div>

      <section className="admin-card">
        <h3>Nueva reseña</h3>
        <ReviewForm />
      </section>
    </>
  );
}
