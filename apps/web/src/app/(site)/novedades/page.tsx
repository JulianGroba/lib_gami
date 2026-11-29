import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@gami/core";
import { getNews } from "@/lib/data";

export const metadata: Metadata = {
  title: "Novedades",
  description:
    "Novedades, firmas, club de lectura y recomendaciones de Librería Gami en Vigo.",
  alternates: { canonical: "/novedades" },
};

export default async function NovedadesPage() {
  const news = await getNews();

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="breadcrumb"><Link href="/">Inicio</Link> / Novedades</p>
          <p className="kicker">Novedades</p>
          <h1>Lo que se cuece en la librería.</h1>
          <p className="lead">
            Firmas, club de lectura, recomendaciones de temporada y todo lo que merece una visita.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {news.length ? (
            <div className="news-grid">
              {news.map((post) => (
                <article className="news-card" key={post.id}>
                  {post.imageUrl ? (
                    <div className="news-card__image">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={post.imageUrl} alt="" loading="lazy" />
                    </div>
                  ) : null}
                  <div className="news-card__body">
                    <span className="news-date">{formatDate(post.publishedAt)}</span>
                    <h3><Link href={`/novedades/${post.slug}`}>{post.title}</Link></h3>
                    <p>{post.excerpt}</p>
                    <Link className="cover-link" href={`/novedades/${post.slug}`}>
                      Leer más <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <p>Todavía no hay novedades publicadas.</p>
              <p className="small">Vuelve pronto o <Link href="/visitanos#encargos">escríbenos</Link>.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
