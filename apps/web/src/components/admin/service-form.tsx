import type { Service } from "@gami/core";
import { saveService } from "@/lib/actions/services";

export function ServiceForm({ service }: { service?: Service }) {
  return (
    <form className="admin-form" action={saveService}>
      {service ? <input type="hidden" name="id" value={service.id} /> : null}
      <div className="field-row">
        <div className="field">
          <label htmlFor={`title-${service?.id ?? "new"}`}>Título *</label>
          <input id={`title-${service?.id ?? "new"}`} name="title" defaultValue={service?.title ?? ""} required maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor={`icon-${service?.id ?? "new"}`}>Icono</label>
          <select id={`icon-${service?.id ?? "new"}`} name="icon" defaultValue={service?.icon ?? "book"}>
            <option value="book">Libro</option>
            <option value="search">Lupa</option>
            <option value="school">Escuela</option>
            <option value="pen">Pluma</option>
            <option value="gift">Regalo</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`desc-${service?.id ?? "new"}`}>Descripción *</label>
        <textarea id={`desc-${service?.id ?? "new"}`} name="description" defaultValue={service?.description ?? ""} required maxLength={600} />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor={`order-${service?.id ?? "new"}`}>Orden</label>
          <input id={`order-${service?.id ?? "new"}`} name="sortOrder" type="number" min="0" max="999" defaultValue={service?.sortOrder ?? 0} />
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <label className="check">
            <input type="checkbox" name="active" defaultChecked={service?.active ?? true} />
            <span>Visible en la web</span>
          </label>
        </div>
      </div>
      <div className="actions">
        <button className="btn btn-primary btn--sm" type="submit">{service ? "Guardar cambios" : "Añadir servicio"}</button>
      </div>
    </form>
  );
}
