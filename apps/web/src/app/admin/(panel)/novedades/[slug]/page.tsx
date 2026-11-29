import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsForm } from "@/components/admin/news-form";
import { getAdminNewsBySlug } from "@/lib/data";

export default async function EditNewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { slug } = await params;
  const [{ error }, post] = await Promise.all([searchParams, getAdminNewsBySlug(slug)]);

  if (!post) notFound();

  return (
    <>
      <div className="admin-title">
        <div>
          <p className="breadcrumb"><Link href="/admin/novedades">Novedades</Link> / Editar</p>
          <h2>{post.title}</h2>
          <p>Cambia el texto, la fecha o la visibilidad.</p>
        </div>
      </div>
      <div className="admin-card">
        <NewsForm post={post} error={error ? decodeURIComponent(error) : undefined} />
      </div>
      <p className="small muted"><Link href="/admin/novedades">← Volver a novedades</Link></p>
    </>
  );
}
