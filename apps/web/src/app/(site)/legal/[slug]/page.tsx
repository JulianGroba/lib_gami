import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@gami/core";
import { getLegalPage } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getLegalPage(slug);
  if (!page) return { title: "Página no encontrada" };
  return {
    title: page.title,
    description: `${page.title} de Papelería Librería Gami.`,
    alternates: { canonical: `/legal/${page.slug}` },
    robots: { index: true, follow: true },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getLegalPage(slug);
  if (!page) notFound();

  const paragraphs = page.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap article">
          <p className="breadcrumb"><Link href="/">Inicio</Link> / {page.title}</p>
          <p className="kicker">Información legal</p>
          <h1>{page.title}</h1>
          <p className="article-meta">Actualizado el {formatDate(page.updatedAt)}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap article">
          <div className="article-body">
            {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>
          <div className="callout" style={{ marginTop: 28 }}>
            <p>
              ¿Tienes dudas sobre tus datos? Escríbenos a{" "}
              <a href="mailto:hola@libreriagami.es" style={{ textDecoration: "underline" }}>
                hola@libreriagami.es
              </a>{" "}
              o pásate por la librería.
            </p>
          </div>
          <div className="row" style={{ marginTop: 24 }}>
            <Link className="btn btn-ghost" href="/">← Volver al inicio</Link>
            <Link className="btn btn-ghost" href="/legal/privacidad">Privacidad</Link>
            <Link className="btn btn-ghost" href="/legal/cookies">Cookies</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
