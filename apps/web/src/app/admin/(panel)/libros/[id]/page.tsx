import Link from "next/link";
import { notFound } from "next/navigation";
import { BookForm } from "@/components/admin/book-form";
import { getAdminBook, getBookLists } from "@/lib/data";

export default async function EditBookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const [{ error }, book, lists] = await Promise.all([
    searchParams,
    getAdminBook(id),
    getBookLists(),
  ]);

  if (!book) notFound();

  return (
    <>
      <div className="admin-title">
        <div>
          <p className="breadcrumb"><Link href="/admin/libros">Libros</Link> / Editar</p>
          <h2>{book.title}</h2>
          <p>Actualiza los datos, la disponibilidad o la visibilidad.</p>
        </div>
      </div>
      <div className="admin-card">
        <BookForm
          book={book}
          lists={lists}
          error={error ? decodeURIComponent(error) : undefined}
        />
      </div>
      <p className="small muted">
        <Link href="/admin/libros">← Volver a libros</Link>
      </p>
    </>
  );
}
