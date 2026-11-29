import Link from "next/link";
import { BookForm } from "@/components/admin/book-form";
import { getBookLists } from "@/lib/data";

export default async function NewBookPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ error }, lists] = await Promise.all([searchParams, getBookLists()]);

  return (
    <>
      <div className="admin-title">
        <div>
          <p className="breadcrumb"><Link href="/admin/libros">Libros</Link> / Nuevo</p>
          <h2>Nuevo libro</h2>
          <p>Añade un recomendado. Se publicará en la web si está activo.</p>
        </div>
      </div>
      <div className="admin-card">
        <BookForm lists={lists} error={error ? decodeURIComponent(error) : undefined} />
      </div>
    </>
  );
}
