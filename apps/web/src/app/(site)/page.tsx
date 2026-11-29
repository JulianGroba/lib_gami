import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, formatPhone, telHref } from "@gami/core";
import { BookCard } from "@/components/book-card";
import { ContactForm } from "@/components/contact-form";
import { HoursTable } from "@/components/hours-table";
import { ReviewStars } from "@/components/review-stars";
import { ServiceIcon } from "@/components/service-icon";
import {
  getBookLists,
  getBooks,
  getNews,
  getReviews,
  getServices,
  getSiteSettings,
} from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Libros, papelería y plumas en Vigo",
  description:
    "Papelería y librería en el centro de Vigo. Libros, material escolar, plumas estilográficas y encargos. Rúa do Canceleiro, 9.",
  alternates: { canonical: "/" },
};

const values = [
  {
    title: "Libros con criterio",
    text: "Narrativa, clásicos, infantil y juvenil, libros en galego y novedades. Te ayudamos a elegir, no solo a comprar.",
    icon: "book",
  },
  {
    title: "Papelería completa",
    text: "Cuadernos, agendas, material escolar, Bellas Artes y detalles para regalar. Lo de todos los días y lo que no se encuentra fácil.",
    icon: "gift",
  },
  {
    title: "Plumas y escritura",
    text: "Estilográficas, tintas y recambios. Asesoramiento de verdad para dar con la pluma que se adapta a tu forma de escribir.",
    icon: "pen",
  },
  {
    title: "Encargos sin prisa",
    text: "Si no lo tenemos, lo buscamos. Dinos el título y te avisamos en cuanto llegue a la librería.",
    icon: "search",
  },
];

function isLight(hex: string): boolean {
  const value = hex.replace("#", "");
  if (value.length !== 6) return false;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

export default async function HomePage() {
  const [settings, services, lists, books, reviews, news] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getBookLists(),
    getBooks(),
    getReviews(),
    getNews(),
  ]);

  const featured = books.filter((book) => book.featured);
  const selection = (featured.length ? featured : books).slice(0, 4);
  const quote = reviews[2] ?? reviews[0];
  const latestNews = news.slice(0, 3);
  const address = `${settings.addressLine}, ${settings.postalCode} ${settings.city}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BookStore",
    name: settings.businessName,
    description: settings.description,
    telephone: `+34${settings.phone.replace(/\D/g, "")}`,
    priceRange: "€",
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.addressLine,
      addressLocality: settings.city,
      addressRegion: settings.province,
      postalCode: settings.postalCode,
      addressCountry: "ES",
    },
    geo:
      settings.latitude != null && settings.longitude != null
        ? {
            "@type": "GeoCoordinates",
            latitude: settings.latitude,
            longitude: settings.longitude,
          }
        : undefined,
    sameAs: [settings.mapsUrl],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{settings.heroEyebrow || address}</p>
            <h1>
              {settings.heroTitle} <em>{settings.heroEmphasis}</em>
            </h1>
            <p className="lead">{settings.heroLead}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={settings.mapsUrl} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Cómo llegar
              </a>
              <a className="btn btn-ghost" href={telHref(settings.phone)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
                </svg>
                Llámanos
              </a>
            </div>
            <div className="trust">
              <span>
                <span className="stars" aria-hidden="true">★★★★★</span>{" "}
                <b>{settings.googleRating.toLocaleString("es-ES", { minimumFractionDigits: 1 })}</b> en Google ·{" "}
                {settings.googleReviewCount} reseñas
              </span>
              <span className="dot-sep" aria-hidden="true" />
              <span>Abierto de lunes a sábado</span>
              <span className="dot-sep" aria-hidden="true" />
              <span>Encargos sin compromiso</span>
            </div>
          </div>

          <div className="still" aria-hidden="true">
            <div className="still-frame">
              <p className="still-cap">Gami · Vigo</p>
              <div className="books">
                <div className="book b1"><span>Galicia</span></div>
                <div className="book b2"><span>Narrativa</span></div>
                <div className="book b3"><span>Poesía</span></div>
                <div className="book b4"><span>Papelería</span></div>
                <div className="book b5"><span>Infantil</span></div>
                <div className="book b6"><span>Vigo</span></div>
              </div>
              <div className="still-note">Lun–Vie · {settings.openingHours.weekdays}</div>
            </div>
            <div className="stamp">
              <b>{settings.googleRating.toLocaleString("es-ES", { minimumFractionDigits: 1 })}</b>
              <small>Google · {settings.googleReviewCount}</small>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="libreria">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">La librería</p>
            <h2>De barrio, de confianza, de las de siempre.</h2>
            <p>{settings.description}</p>
          </div>
          <div className="grid-4">
            {values.map((value) => (
              <article className="card" key={value.title}>
                <div className="ico"><ServiceIcon name={value.icon} /></div>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {lists.length ? (
        <section className="section band" id="encontraras">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Para empezar a mirar</p>
              <h2>Cuatro estanterías para perderte.</h2>
              <p>
                Una pequeña muestra de lo que puedes encontrar en la tienda. ¿Buscas algo concreto?
                Escríbenos y lo comprobamos por ti.
              </p>
            </div>
            <div className="covers">
              {lists.map((list, index) => (
                <article className="cover" key={list.id}>
                  <div
                    className={`cover-art c${(index % 4) + 1}`}
                    style={{
                      background: list.color,
                      color: isLight(list.color) ? "#1d2b25" : "#fbf1df",
                    }}
                  >
                    <span className="c-kicker">Estantería {String(index + 1).padStart(2, "0")}</span>
                    <h3>{list.name}</h3>
                    <span className="c-foot">{list.description}</span>
                  </div>
                  <Link className="cover-link" href={`/libros?lista=${list.slug}`}>
                    Ver selección <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
            <p className="band-note">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v.01M11 12h1v4h1" />
              </svg>
              <span>
                No vendemos online: te guardamos el libro y lo recoges en la librería. Así seguimos
                haciendo lo que mejor sabemos hacer, atender bien.
              </span>
            </p>
          </div>
        </section>
      ) : null}

      {selection.length ? (
        <section className="section" id="seleccion">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Selección de la casa</p>
              <h2>Libros que recomendamos de verdad.</h2>
              <p>
                No están todos los que son, pero son los que nos apetece poner en tus manos. Si
                buscas otro, pregúntanos: lo encontramos.
              </p>
            </div>
            <div className="book-grid">
              {selection.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
            <div className="row" style={{ marginTop: 24 }}>
              <Link className="btn btn-ghost" href="/libros">Ver toda la selección →</Link>
            </div>
          </div>
        </section>
      ) : null}

      {services.length ? (
        <section className="section" id="servicios">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Cómo te ayudamos</p>
              <h2>Más que una tienda: una librería que te busca los libros.</h2>
              <p>
                Estos son los servicios que más nos piden. Si tienes una duda, llámanos o pásate:
                siempre es más fácil hablando.
              </p>
            </div>
            <div className="services">
              <ol className="service-list">
                {services.map((service, index) => (
                  <li key={service.id}>
                    <span className="s-num">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{service.title}</h3>
                      <p>{service.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <aside>
                {quote ? (
                  <div className="quote-card">
                    <blockquote>{quote.quote}</blockquote>
                    <div className="quote-meta">
                      <span className="quote-avatar" aria-hidden="true">
                        {quote.author.charAt(0)}
                      </span>
                      <span>
                        <b>{quote.author}</b>
                        Reseña en {quote.source}
                      </span>
                      <ReviewStars rating={quote.rating} />
                    </div>
                  </div>
                ) : null}
                <div className="helper">
                  <p>
                    <strong>¿No encuentras un libro?</strong> Escríbenos con el título y te
                    contestamos con disponibilidad y precio. Sin compromiso.
                  </p>
                  <a className="btn btn-primary" href="#encargos">Hacer una consulta</a>
                </div>
              </aside>
            </div>
          </div>
        </section>
      ) : null}

      {latestNews.length ? (
        <section className="section" id="novedades">
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Novedades</p>
              <h2>Lo que se cuece en la librería.</h2>
            </div>
            <div className="news-grid">
              {latestNews.map((post) => (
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
            <div className="row" style={{ marginTop: 24 }}>
              <Link className="btn btn-ghost" href="/novedades">Ver todas las novedades →</Link>
            </div>
          </div>
        </section>
      ) : null}

      {reviews.length ? (
        <section className="section" id="opiniones" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="section-head">
              <p className="kicker">Lo que dicen los lectores</p>
              <h2>La mejor crítica es que vuelvan.</h2>
            </div>
            <div className="reviews">
              {reviews.slice(0, 3).map((review) => (
                <article className="review" key={review.id}>
                  <ReviewStars rating={review.rating} />
                  <p>«{review.quote}»</p>
                  <footer>
                    <b>{review.author}</b> · Reseña en {review.source}
                  </footer>
                </article>
              ))}
            </div>
            <div className="row" style={{ marginTop: 18 }}>
              <a className="btn btn-ghost" href={settings.mapsUrl} target="_blank" rel="noopener">
                Leer todas las reseñas en Google ↗
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" id="visitanos" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Visítanos</p>
            <h2>En el centro de Vigo, con la puerta abierta.</h2>
            <p>
              Estamos en la Rúa do Canceleiro, a un paso del centro. Ven a curiosear, a preguntar
              por un libro o simplemente a que te recomendemos una lectura.
            </p>
          </div>
          <div className="visit">
            <div className="info-card">
              <div className="info-block">
                <p className="info-label">Dirección</p>
                <p className="info-value">
                  {settings.addressLine}
                  <br />
                  {settings.postalCode} {settings.city}, {settings.province}
                </p>
              </div>
              <div className="info-block">
                <p className="info-label">Teléfono</p>
                <p className="info-value"><a href={telHref(settings.phone)}>{formatPhone(settings.phone)}</a></p>
              </div>
              <div className="info-block">
                <p className="info-label">Horario</p>
                <HoursTable hours={settings.openingHours} />
              </div>
              <div className="visit-actions">
                <a className="btn btn-primary" href={settings.mapsUrl} target="_blank" rel="noopener">
                  Abrir en Google Maps
                </a>
                <a className="btn btn-ghost" href={telHref(settings.phone)}>Llamar</a>
              </div>
            </div>

            <div
              className="map-card"
              role="group"
              aria-label={`Mapa orientativo de la ubicación de ${settings.businessName} en ${address}`}
            >
              <div className="map-art" aria-hidden="true">
                <span className="map-block mb1" />
                <span className="map-block mb2" />
                <span className="map-block mb3" />
                <span className="map-block mb4" />
              </div>
              <div className="pin" aria-hidden="true">
                <span className="pin-ring" />
                <span className="pin-dot" />
                <span className="pin-label"><b>Gami</b><span>Canceleiro, 9</span></span>
              </div>
              <div className="map-cta">
                <span>{address}</span>
                <a href={settings.mapsUrl} target="_blank" rel="noopener">Ver mapa <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section ask" id="encargos">
        <div className="wrap ask-grid">
          <div className="ask-copy">
            <p className="kicker">Encarga tu libro</p>
            <h2>Dinos qué buscas. Nosotros lo encontramos.</h2>
            <p>
              Rellena el formulario y te contestamos con disponibilidad y precio. También puedes
              llamarnos: a veces una conversación resuelve más que diez búsquedas.
            </p>
            <p className="small">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 8v.01M11 12h1v4h1" /></svg>
              <span>No hace falta que sepas el título exacto. Cuéntanos qué tema, autor o materia buscas y nosotros ponemos el resto.</span>
            </p>
            <p className="small">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
              <span>Sin compromiso. Si no lo encontramos, te lo decimos claro.</span>
            </p>
          </div>
          <ContactForm
            configured={isSupabaseConfigured}
            phone={settings.phone}
          />
        </div>
      </section>
    </main>
  );
}
