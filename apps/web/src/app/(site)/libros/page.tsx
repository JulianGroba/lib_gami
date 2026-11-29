import type { Metadata } from "next";
import Link from "next/link";
import { BookCard } from "@/components/book-card";
import { getBookLists, getBooks } from "@/lib/data";

export const metadata: Metadata = {
  title: "Libros recomendados",
  description:
    "Selección de libros recomendados de Librería Gami: narrativa, infantil y juvenil, Galicia y escritura. Consulta disponibilidad en la librería.",
  alternates: { canonical: "/libros" },
};

export default async function LibrosPage({
  searchParams,
}: {
  searchParams: Promise<{ lista?: string }>;
}) {
  const [{ lista }, books, lists] = await Promise.all([
    searchParams,
    getBooks(),
    getBookLists(),
  ]);

  const selected = typeof lista === "string" ? lista : null;
  const selectedList = lists.find((list) => list.slug === selected) ?? null;
  const filtered = selectedList
    ? books.filter((book) => book.listId === selectedList.id)
    : books;

  const grouped = lists
    .map((list) => ({
      list,
      books: filtered.filter((book) => book.listId === list.id),
    }))
    .filter((group) => group.books.length > 0);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="breadcrumb"><Link href="/">Inicio</Link> / Libros</p>
          <p className="kicker">Selección de la casa</p>
          <h1>Libros que recomendamos de verdad.</h1>
          <p className="lead">
            No están todos los que son, pero son los que nos apetece poner en tus manos. Si buscas
            otro, pregúntanos: lo encontramos.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="row" style={{ marginBottom: 26 }}>
            <Link
              className={selectedList ? "btn btn-ghost btn--sm" : "btn btn-primary btn--sm"}
              href="/libros"
            >
              Todas
            </Link>
            {lists.map((list) => (
              <Link
                key={list.id}
                className={selectedList?.id === list.id ? "btn btn-primary btn--sm" : "btn btn-ghost btn--sm"}
                href={`/libros?lista=${list.slug}`}
              >
                {list.name}
              </Link>
            ))}
          </div>

          {grouped.length ? (
            <div className="stack" style={{ gap: 42 }}>
              {grouped.map((group) => (
                <section key={group.list.id} id={group.list.slug}>
                  <div className="row" style={{ justifyContent: "space-between", marginBottom: 16 }}>
                    <div>
                      <h2 style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)" }}>{group.list.name}</h2>
                      <p className="muted small">{group.list.description}</p>
                    </div>
                    <span className="pill">{group.books.length} libros</span>
                  </div>
                  <div className="book-grid">
                    {group.books.map((book) => <BookCard key={book.id} book={book} />)}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="empty">
              <p>No hay libros en esta estantería todavía.</p>
              <p className="small">Prueba con otra categoría o <Link href="/visitanos#encargos">pregúntanos por un título</Link>.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
