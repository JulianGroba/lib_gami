import Link from "next/link";
import { NewsForm } from "@/components/admin/news-form";

export default async function NewNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <>
      <div className="admin-title">
        <div>
          <p className="breadcrumb"><Link href="/admin/novedades">Novedades</Link> / Nueva</p>
          <h2>Nueva novedad</h2>
          <p>Se publicará en la web con la fecha indicada.</p>
        </div>
      </div>
      <div className="admin-card">
        <NewsForm error={error ? decodeURIComponent(error) : undefined} />
      </div>
    </>
  );
}
