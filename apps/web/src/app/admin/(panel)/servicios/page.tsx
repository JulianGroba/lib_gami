import { ServiceForm } from "@/components/admin/service-form";
import { getAdminServices } from "@/lib/data";

export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const [{ ok, error }, services] = await Promise.all([searchParams, getAdminServices()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <h2>Servicios</h2>
          <p>Los bloques que explican qué puede pedir la clientela.</p>
        </div>
      </div>

      {ok ? <p className="form-status form-status--ok" role="status">Servicio guardado.</p> : null}
      {error ? <p className="form-status form-status--error" role="alert">{decodeURIComponent(error)}</p> : null}

      <div className="stack">
        {services.map((service) => (
          <section className="admin-card" key={service.id}>
            <h3>{service.title}</h3>
            <ServiceForm service={service} />
          </section>
        ))}
      </div>

      <section className="admin-card">
        <h3>Nuevo servicio</h3>
        <ServiceForm />
      </section>
    </>
  );
}
