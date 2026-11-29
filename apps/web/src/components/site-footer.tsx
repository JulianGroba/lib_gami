import Link from "next/link";
import type { SiteSettings } from "@gami/core";
import { formatPhone, telHref } from "@gami/core";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-foot" id="legal">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link className="brand" href="/" aria-label="Librería Gami, inicio">
              <span className="brand-mark" aria-hidden="true">
                G
              </span>
              <span>
                <span className="brand-name">Gami</span>
                <span className="brand-sub">Papelería · Librería</span>
              </span>
            </Link>
            <p>{settings.description}</p>
          </div>
          <div className="foot-col">
            <h4>La librería</h4>
            <ul>
              <li><Link href="/libreria">Quiénes somos</Link></li>
              <li><Link href="/libros">Qué encontrarás</Link></li>
              <li><Link href="/servicios">Servicios</Link></li>
              <li><Link href="/novedades">Novedades</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Información</h4>
            <ul>
              <li><Link href="/visitanos">Horario y ubicación</Link></li>
              <li><Link href="/legal/aviso-legal">Aviso legal</Link></li>
              <li><Link href="/legal/privacidad">Privacidad</Link></li>
              <li><Link href="/legal/cookies">Cookies</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Contacto</h4>
            <address>
              {settings.addressLine}
              <br />
              {settings.postalCode} {settings.city}, {settings.province}
              <br />
              <a href={telHref(settings.phone)}>{formatPhone(settings.phone)}</a>
              <br />
              <a href={settings.mapsUrl} target="_blank" rel="noopener">
                Cómo llegar ↗
              </a>
            </address>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© {year} {settings.businessName} · Vigo</span>
          <span>
            <a href="https://github.com/JulianGroba/lib_gami" target="_blank" rel="noopener">
              Código en GitHub ↗
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
