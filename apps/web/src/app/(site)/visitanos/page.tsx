import type { Metadata } from "next";
import Link from "next/link";
import { formatPhone, telHref } from "@gami/core";
import { ContactForm } from "@/components/contact-form";
import { HoursTable } from "@/components/hours-table";
import { getSiteSettings } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Visítanos",
  description:
    "Horario, dirección, teléfono y formulario de contacto de Papelería Librería Gami, Rúa do Canceleiro 9, Vigo.",
  alternates: { canonical: "/visitanos" },
};

export default async function VisitanosPage({
  searchParams,
}: {
  searchParams: Promise<{ libro?: string }>;
}) {
  const [{ libro }, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const address = `${settings.addressLine}, ${settings.postalCode} ${settings.city}`;

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="breadcrumb"><Link href="/">Inicio</Link> / Visítanos</p>
          <p className="kicker">Visítanos</p>
          <h1>En el centro de Vigo, con la puerta abierta.</h1>
          <p className="lead">
            Estamos en la Rúa do Canceleiro, a un paso del centro. Ven a curiosear, a preguntar por
            un libro o simplemente a que te recomendemos una lectura.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap visit">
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
              <p className="info-value">
                <a href={telHref(settings.phone)}>{formatPhone(settings.phone)}</a>
              </p>
            </div>
            {settings.email ? (
              <div className="info-block">
                <p className="info-label">Email</p>
                <p className="info-value">
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </p>
              </div>
            ) : null}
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
            <p className="small muted" style={{ marginTop: 18 }}>
              Usamos tus datos solo para responder a tu consulta. Puedes leer la{" "}
              <Link href="/legal/privacidad" style={{ textDecoration: "underline" }}>política de privacidad</Link>.
            </p>
          </div>
          <ContactForm
            defaultQuery={typeof libro === "string" ? libro : ""}
            configured={isSupabaseConfigured}
            phone={settings.phone}
          />
        </div>
      </section>
    </main>
  );
}
