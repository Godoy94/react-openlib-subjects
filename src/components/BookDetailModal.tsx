import { useEffect, useRef } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, X } from "lucide-react";
import type { Book } from "../types/books";
import { formatAuthors, formatNumber } from "../utils/books";
import { BookCover } from "./BookCover";

interface Props {
  book: Book;
  saved: boolean;
  onToggleReading: (book: Book) => void;
  onClose: () => void;
}

export function BookDetailModal({ book, saved, onToggleReading, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="book-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="icon-btn modal-close" aria-label="Fechar detalhes" onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </button>
        <div className="modal-body">
          <BookCover coverId={book.coverId} title={book.title} size="L" />
          <div className="modal-info">
            <h2 id="book-title">{book.title}</h2>
            <p className="authors">{formatAuthors(book.authors)}</p>
            <dl className="details">
              <div>
                <dt>Primeira publicação</dt>
                <dd>{book.year ?? "Desconhecida"}</dd>
              </div>
              <div>
                <dt>Edições</dt>
                <dd>{formatNumber(book.editions)}</dd>
              </div>
              <div>
                <dt>Texto completo</dt>
                <dd>{book.hasFulltext ? "Disponível para leitura" : "Não disponível"}</dd>
              </div>
            </dl>
            {book.subjects.length > 0 && (
              <div className="tags" aria-label="Assuntos">
                {book.subjects.map((s) => (
                  <span key={s} className="tag">
                    {s}
                  </span>
                ))}
              </div>
            )}
            <div className="modal-actions">
              <button type="button" className={"btn " + (saved ? "btn-saved" : "btn-primary")} aria-pressed={saved} onClick={() => onToggleReading(book)}>
                {saved ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
                {saved ? "Na lista de leitura" : "Salvar na lista de leitura"}
              </button>
              <a className="btn btn-ghost" href={book.url} target="_blank" rel="noreferrer">
                Ver no Open Library <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
