import { Bookmark, BookmarkCheck, FileText, Layers } from "lucide-react";
import type { Book } from "../types/books";
import { formatAuthors, formatNumber } from "../utils/books";
import { BookCover } from "./BookCover";

interface Props {
  book: Book;
  saved: boolean;
  onToggleReading: (book: Book) => void;
  onOpen: (book: Book) => void;
}

export function BookCard({ book, saved, onToggleReading, onOpen }: Props) {
  return (
    <article className="book-card">
      <button type="button" className="cover-btn" onClick={() => onOpen(book)} aria-label={"Ver detalhes de " + book.title}>
        <BookCover coverId={book.coverId} title={book.title} />
      </button>
      <div className="book-body">
        <h3>
          <button type="button" className="link-btn" onClick={() => onOpen(book)}>
            {book.title}
          </button>
        </h3>
        <p className="authors">{formatAuthors(book.authors)}</p>
        <div className="meta">
          <span>{book.year ?? "Ano desconhecido"}</span>
          <span className="muted">
            <Layers size={12} aria-hidden="true" /> {formatNumber(book.editions)} ed.
          </span>
          {book.hasFulltext && (
            <span className="fulltext">
              <FileText size={12} aria-hidden="true" /> Texto completo
            </span>
          )}
        </div>
      </div>
      <button
        type="button"
        className={"icon-btn save-btn" + (saved ? " saved" : "")}
        aria-pressed={saved}
        aria-label={(saved ? "Remover da lista de leitura: " : "Salvar na lista de leitura: ") + book.title}
        onClick={() => onToggleReading(book)}
      >
        {saved ? <BookmarkCheck size={17} aria-hidden="true" /> : <Bookmark size={17} aria-hidden="true" />}
      </button>
    </article>
  );
}
