import type { OpeningHours } from "@gami/core";

export function HoursTable({ hours }: { hours: OpeningHours }) {
  return (
    <>
      <table className="hours" aria-label="Horario de la librería">
        <tbody>
          <tr>
            <td>Lunes a viernes</td>
            <td>{hours.weekdays || "Consultar"}</td>
          </tr>
          <tr>
            <td>Sábado</td>
            <td>{hours.saturday || "Consultar"}</td>
          </tr>
          <tr>
            <td>Domingo</td>
            <td>{hours.sunday || "Cerrado"}</td>
          </tr>
        </tbody>
      </table>
      {hours.note ? <p className="small muted" style={{ marginTop: 8 }}>{hours.note}</p> : null}
    </>
  );
}
