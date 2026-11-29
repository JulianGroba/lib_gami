import type { Metadata } from "next";
import Link from "next/link";
import { telHref } from "@gami/core";
import { getSiteSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "La librería",
  description:
    "Conoce Papelería Librería Gami: una librería y papelería de barrio en el centro de Vigo, especializada en libros, material escolar y plumas estilográficas.",
  alternates: { canonical: "/libreria" },
};

export default async function LibreriaPage() {
  const settings = await getSiteSettings();

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="breadcrumb"><Link href="/">Inicio</Link> / La librería</p>
          <p className="kicker">La librería</p>
          <h1>Una librería de barrio, con nombre propio.</h1>
          <p className="lead">
            Gami es una papelería y librería en el centro de Vigo. Un sitio para entrar a por un
            cuaderno y salir con una novela, para preguntar por ese libro que no encuentras en
            ningún sitio y para descubrir una pluma que no sabías que necesitabas.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap cols-2" style={{ alignItems: "start" }}>
          <div>
            <p className="kicker">Cómo trabajamos</p>
            <h2>Escuchar, recomendar y buscar.</h2>
            <p style={{ marginTop: 18, color: "var(--ink-2)" }}>
              Nos gusta atender bien. Escuchar, recomendar y buscar. Por eso nuestros clientes
              vuelven: porque aquí hay alguien al otro lado del mostrador.
            </p>
            <p style={{ color: "var(--ink-2)" }}>
              No somos un almacén ni un buscador. Somos la librería donde te dicen “ese no es para
              ti, pero prueba este” y aciertan. Eso no se automatiza.
            </p>
            <p style={{ color: "var(--ink-2)" }}>
              En Gami encontrarás narrativa, clásicos, infantil y juvenil, libros en galego,
              material escolar, papelería creativa y una selección de plumas, tintas y recambios.
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link className="btn btn-primary" href="/libros">Ver la selección</Link>
              <a className="btn btn-ghost" href={telHref(settings.phone)}>Llámanos</a>
            </div>
          </div>
          <div className="quote-card" style={{ boxShadow: "none" }}>
            <blockquote>
              Librería y papelería con una amplia variedad de productos. Destaca la amabilidad de
              los propietarios. Recomendable.
            </blockquote>
            <div className="quote-meta">
              <span className="quote-avatar" aria-hidden="true">B</span>
              <span><b>Beatriz</b>Reseña en Google</span>
              <span className="stars" aria-label="5 estrellas">★★★★★</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="grid-4">
            <article className="card">
              <div className="ico"><span aria-hidden="true">01</span></div>
              <h3>Libros con criterio</h3>
              <p>Una selección pensada, no un catálogo infinito. Si no está, lo buscamos.</p>
            </article>
            <article className="card">
              <div className="ico"><span aria-hidden="true">02</span></div>
              <h3>Papelería de verdad</h3>
              <p>Lo de todos los días y lo que no se encuentra fácil: Bellas Artes, agendas, regalos.</p>
            </article>
            <article className="card">
              <div className="ico"><span aria-hidden="true">03</span></div>
              <h3>Plumas y escritura</h3>
              <p>Asesoramiento, tintas, recambios y puesta a punto. Sin prisa y sin postureo.</p>
            </article>
            <article className="card">
              <div className="ico"><span aria-hidden="true">04</span></div>
              <h3>Barrio y confianza</h3>
              <p>Clientes que vuelven, recomendaciones que aciertan y una puerta abierta en Vigo.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section ask">
        <div className="wrap" style={{ textAlign: "center", maxWidth: 720 }}>
          <p className="kicker">¿Nos conocemos?</p>
          <h2>Pásate por la librería.</h2>
          <p className="lead" style={{ marginInline: "auto" }}>
            {settings.addressLine} · {settings.postalCode} {settings.city}. Te esperamos de lunes a
            sábado.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 22 }}>
            <a className="btn btn-primary" href={settings.mapsUrl} target="_blank" rel="noopener">
              Cómo llegar
            </a>
            <Link className="btn btn-ghost" href="/visitanos">Horario y contacto</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
