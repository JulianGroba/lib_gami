import type { SiteSettings } from "@gami/core";
import { saveSettings } from "@/lib/actions/settings";

export function SettingsForm({
  settings,
  error,
  ok,
}: {
  settings: SiteSettings;
  error?: string;
  ok?: boolean;
}) {
  return (
    <form className="admin-form" action={saveSettings}>
      {ok ? <p className="form-status form-status--ok" role="status">Ajustes guardados.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{error}</p> : null}

      <section className="admin-card">
        <h3>Negocio</h3>
        <div className="field-row">
          <div className="field">
            <label htmlFor="businessName">Nombre *</label>
            <input id="businessName" name="businessName" defaultValue={settings.businessName} required />
          </div>
          <div className="field">
            <label htmlFor="tagline">Tagline</label>
            <input id="tagline" name="tagline" defaultValue={settings.tagline} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="description">Descripción</label>
          <textarea id="description" name="description" defaultValue={settings.description} maxLength={600} />
        </div>
        <div className="field">
          <label htmlFor="heroEyebrow">Texto superior del hero</label>
          <input id="heroEyebrow" name="heroEyebrow" defaultValue={settings.heroEyebrow} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="heroTitle">Titular</label>
            <input id="heroTitle" name="heroTitle" defaultValue={settings.heroTitle} />
          </div>
          <div className="field">
            <label htmlFor="heroEmphasis">Parte destacada (cursiva)</label>
            <input id="heroEmphasis" name="heroEmphasis" defaultValue={settings.heroEmphasis} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="heroLead">Entradilla</label>
          <textarea id="heroLead" name="heroLead" defaultValue={settings.heroLead} maxLength={600} />
        </div>
      </section>

      <section className="admin-card">
        <h3>Contacto</h3>
        <div className="field-row">
          <div className="field">
            <label htmlFor="phone">Teléfono *</label>
            <input id="phone" name="phone" defaultValue={settings.phone} required />
          </div>
          <div className="field">
            <label htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" name="whatsapp" defaultValue={settings.whatsapp} placeholder="Solo si existe WhatsApp Business" />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" defaultValue={settings.email} />
          </div>
          <div className="field">
            <label htmlFor="instagramUrl">Instagram</label>
            <input id="instagramUrl" name="instagramUrl" type="url" defaultValue={settings.instagramUrl ?? ""} placeholder="https://instagram.com/…" />
          </div>
        </div>
      </section>

      <section className="admin-card">
        <h3>Dirección y mapa</h3>
        <div className="field">
          <label htmlFor="addressLine">Dirección *</label>
          <input id="addressLine" name="addressLine" defaultValue={settings.addressLine} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="postalCode">Código postal *</label>
            <input id="postalCode" name="postalCode" defaultValue={settings.postalCode} required />
          </div>
          <div className="field">
            <label htmlFor="city">Ciudad *</label>
            <input id="city" name="city" defaultValue={settings.city} required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="province">Provincia *</label>
          <input id="province" name="province" defaultValue={settings.province} required />
        </div>
        <div className="field">
          <label htmlFor="mapsUrl">URL de Google Maps *</label>
          <input id="mapsUrl" name="mapsUrl" type="url" defaultValue={settings.mapsUrl} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="latitude">Latitud</label>
            <input id="latitude" name="latitude" type="number" step="0.000001" defaultValue={settings.latitude ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="longitude">Longitud</label>
            <input id="longitude" name="longitude" type="number" step="0.000001" defaultValue={settings.longitude ?? ""} />
          </div>
        </div>
      </section>

      <section className="admin-card">
        <h3>Horario</h3>
        <div className="field">
          <label htmlFor="weekdays">Lunes a viernes</label>
          <input id="weekdays" name="weekdays" defaultValue={settings.openingHours.weekdays} />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="saturday">Sábado</label>
            <input id="saturday" name="saturday" defaultValue={settings.openingHours.saturday} />
          </div>
          <div className="field">
            <label htmlFor="sunday">Domingo</label>
            <input id="sunday" name="sunday" defaultValue={settings.openingHours.sunday} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="hoursNote">Nota de horario</label>
          <input id="hoursNote" name="hoursNote" defaultValue={settings.openingHours.note} />
        </div>
      </section>

      <section className="admin-card">
        <h3>Google</h3>
        <div className="field-row">
          <div className="field">
            <label htmlFor="googleRating">Valoración</label>
            <input id="googleRating" name="googleRating" type="number" step="0.1" min="0" max="5" defaultValue={settings.googleRating} />
          </div>
          <div className="field">
            <label htmlFor="googleReviewCount">Número de reseñas</label>
            <input id="googleReviewCount" name="googleReviewCount" type="number" min="0" defaultValue={settings.googleReviewCount} />
          </div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>
          Se muestra en la portada. Actualízalo cuando cambie la ficha de Google.
        </p>
      </section>

      <div className="actions">
        <button className="btn btn-primary" type="submit">Guardar ajustes</button>
      </div>
    </form>
  );
}
