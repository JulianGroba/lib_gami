/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { Book } from "@gami/core";

const availabilityLabel: Record<Book["availability"], string> = {
  consultar: "Consultar",
  disponible: "Disponible",
  agotado: "Agotado",
};

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="book-card">
      <div className="book-cover">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt={`Portada de ${book.title}`} loading="lazy" />
        ) : (
          <div className="book-cover__fallback">
            <span>{book.listName ?? "Selección"}</span>
            <strong>{book.title}</strong>
            <small>{book.author ?? "Gami"}</small>
          </div>
        )}
      </div>
      <h3>{book.title}</h3>
      {book.author ? <p className="author">{book.author}</p> : null}
      {book.note ? <p>{book.note}</p> : null}
      <div className="book-foot">
        <span className={book.availability === "agotado" ? "pill pill--terra" : "pill"}>
          {availabilityLabel[book.availability]}
        </span>
        <Link href={`/visitanos?libro=${encodeURIComponent(book.title)}#encargos`}>
          Consultar →
        </Link>
      </div>
    </article>
  );
}
