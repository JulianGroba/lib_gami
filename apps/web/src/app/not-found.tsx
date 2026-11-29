import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap" style={{ textAlign: "center", maxWidth: 620 }}>
          <p className="kicker">404</p>
          <h1>Esta página no está en la estantería.</h1>
          <p className="lead" style={{ marginInline: "auto" }}>
            Puede que el enlace haya cambiado o que el libro se haya agotado. Vuelve al inicio o
            pregúntanos por lo que buscas.
          </p>
          <div className="row" style={{ justifyContent: "center", marginTop: 24 }}>
            <Link className="btn btn-primary" href="/">Volver al inicio</Link>
            <Link className="btn btn-ghost" href="/visitanos#encargos">Hacer una consulta</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
