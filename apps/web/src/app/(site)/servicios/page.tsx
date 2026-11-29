import type { Metadata } from "next";
import Link from "next/link";
import { getServices, getSiteSettings } from "@/lib/data";
import { ServiceIcon } from "@/components/service-icon";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Encargos de libros, libros de texto, material escolar, plumas estilográficas y envoltorio para regalo en Librería Gami, Vigo.",
  alternates: { canonical: "/servicios" },
};

const steps = [
  { title: "Nos cuentas qué buscas", text: "Un título, un autor, una materia o una ocasión. No hace falta que sepas el título exacto." },
  { title: "Lo buscamos", text: "Consultamos disponibilidad y precio con nuestros proveedores." },
  { title: "Te avisamos", text: "Te decimos plazo y precio antes de pedirlo. Sin compromiso." },
  { title: "Lo recoges", text: "Te lo guardamos en la librería y lo recoges cuando te venga bien." },
];

export default async function ServiciosPage() {
  const [settings, services] = await Promise.all([getSiteSettings(), getServices()]);

  return (
    <main>
      <section className="page-hero page-hero--dark">
        <div className="wrap">
          <p className="breadcrumb" style={{ color: "rgba(243,236,221,.6)" }}>
            <Link href="/">Inicio</Link> / Servicios
          </p>
          <p className="kicker">Servicios</p>
          <h1>Te ayudamos a encontrar lo que buscas.</h1>
          <p className="lead">
            Libros, material escolar, plumas y regalos. Si no lo tenemos, lo pedimos. Y si no
            sabemos algo, lo decimos.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="grid-4">
            {services.map((service, index) => (
              <article className="card" key={service.id}>
                <div className="ico"><ServiceIcon name={service.icon} /></div>
                <span className="num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">Cómo funciona un encargo</p>
            <h2>Cuatro pasos, ninguna sorpresa.</h2>
          </div>
          <ol className="service-list">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="s-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section ask">
        <div className="wrap" style={{ textAlign: "center", maxWidth: 720 }}>
          <p className="kicker">Encarga tu libro</p>
          <h2>Dinos qué buscas. Nosotros lo encontramos.</h2>
          <p className="lead" style={{ marginInline: "auto" }}>
            Rellena el formulario y te contestamos con disponibilidad y precio. También puedes
            llamarnos al {settings.phone}.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 22 }}>
            <Link className="btn btn-primary" href="/visitanos#encargos">Hacer una consulta</Link>
            <Link className="btn btn-ghost" href="/libros">Ver recomendados</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
