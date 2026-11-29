import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@gami/core";
import { getNewsBySlug } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) return { title: "Novedad no encontrada" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/novedades/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.publishedAt,
    },
  };
}

export default async function NovedadPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) notFound();

  const paragraphs = post.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap article">
          <p className="breadcrumb">
            <Link href="/">Inicio</Link> / <Link href="/novedades">Novedades</Link> / {post.title}
          </p>
          <p className="kicker">Novedad</p>
          <h1>{post.title}</h1>
          <div className="article-meta">
            <span className="news-date">{formatDate(post.publishedAt)}</span>
            <span>·</span>
            <span>Librería Gami</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap article">
          {post.imageUrl ? (
            <div className="design-hero" style={{ marginBottom: 28 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.imageUrl} alt="" />
            </div>
          ) : null}
          <div className="article-body">
            {paragraphs.length ? (
              paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p>{post.excerpt}</p>
            )}
          </div>
          <div className="row" style={{ marginTop: 28 }}>
            <Link className="btn btn-ghost" href="/novedades">← Volver a novedades</Link>
            <Link className="btn btn-primary" href="/visitanos#encargos">Hacer una consulta</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
