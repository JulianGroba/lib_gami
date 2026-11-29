import { SettingsForm } from "@/components/admin/settings-form";
import { getSiteSettings } from "@/lib/data";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, settings] = await Promise.all([searchParams, getSiteSettings()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Ajustes</h2>
          <p>Datos del negocio, contacto, horario y textos de la portada.</p>
        </div>
      </div>
      <SettingsForm
        settings={settings}
        ok={Boolean(ok)}
        error={error ? decodeURIComponent(error) : undefined}
      />
    </>
  );
}
