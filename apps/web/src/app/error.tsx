"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap" style={{ textAlign: "center", maxWidth: 620 }}>
          <p className="kicker">Algo no ha ido bien</p>
          <h1>No hemos podido cargar esta página.</h1>
          <p className="lead" style={{ marginInline: "auto" }}>
            Inténtalo de nuevo en unos segundos. Si el problema sigue, llámanos o escríbenos.
          </p>
          {error.digest ? <p className="small muted">Referencia: {error.digest}</p> : null}
          <div className="row" style={{ justifyContent: "center", marginTop: 24 }}>
            <button className="btn btn-primary" type="button" onClick={reset}>Reintentar</button>
            <Link className="btn btn-ghost" href="/">Volver al inicio</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
