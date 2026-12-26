import { useMemo, useState } from "react";
import { BookMarked, ExternalLink, Library, Search, X } from "lucide-react";
import { BookCard } from "./components/BookCard";
import { BookCover } from "./components/BookCover";
import { BookDetailModal } from "./components/BookDetailModal";
import { DecadeChart } from "./components/DecadeChart";
import { EmptyReadingList, EmptyState, ErrorState, LoadingGrid } from "./components/StatusViews";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useSubject } from "./hooks/useSubject";
import type { Book, ReadingItem, SortOption, YearFilter } from "./types/books";
import {
  SORT_LABELS,
  SUBJECTS,
  YEAR_LABELS,
  filterBooks,
  formatAuthors,
  formatNumber,
  isReadingList,
  sortBooks,
  subjectLabel,
  toggleReading,
} from "./utils/books";

type View = "explore" | "reading";

export const STORAGE_KEY = "biblioteca-tematica:lista-de-leitura";

export function App() {
  const [subject, setSubject] = useState(SUBJECTS[0].key);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState<YearFilter>("all");
  const [sort, setSort] = useState<SortOption>("relevance");
  const [onlyFulltext, setOnlyFulltext] = useState(false);
  const [view, setView] = useState<View>("explore");
  const [selected, setSelected] = useState<Book | null>(null);
  const [reading, setReading] = useLocalStorage<ReadingItem[]>(STORAGE_KEY, [], isReadingList);
  const { books, workCount, loading, error, retry, loadMore, loadingMore, moreError } = useSubject(subject);

  const visible = useMemo(() => sortBooks(filterBooks(books, { query, year, onlyFulltext }), sort), [books, query, year, onlyFulltext, sort]);
  const savedKeys = useMemo(() => new Set(reading.map((r) => r.key)), [reading]);
  const toggle = (b: Book) => setReading((list) => toggleReading(list, b));

  function resetFilters() {
    setQuery("");
    setYear("all");
    setOnlyFulltext(false);
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Library size={28} />
          </div>
          <div>
            <h1>Biblioteca Temática</h1>
            <p>Explore livros por assunto no Open Library e monte sua lista de leitura.</p>
          </div>
        </div>
        <nav className="tabs" aria-label="Seções">
          <button type="button" className={view === "explore" ? "active" : ""} aria-pressed={view === "explore"} onClick={() => setView("explore")}>
            <Library size={16} aria-hidden="true" /> Explorar
          </button>
          <button type="button" className={view === "reading" ? "active" : ""} aria-pressed={view === "reading"} onClick={() => setView("reading")}>
            <BookMarked size={16} aria-hidden="true" /> Lista de leitura ({reading.length})
          </button>
        </nav>
      </header>

      {view === "explore" && (
        <>
          <section className="subjects" aria-label="Assuntos">
            {SUBJECTS.map((s) => (
              <button
                key={s.key}
                type="button"
                className={"subject-chip" + (subject === s.key ? " active" : "")}
                aria-pressed={subject === s.key}
                onClick={() => setSubject(s.key)}
              >
                <span aria-hidden="true">{s.emoji}</span> {s.label}
              </button>
            ))}
          </section>

          <section className="card toolbar" aria-label="Busca e filtros">
            <div className="search-box">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar nos livros carregados"
                placeholder="Buscar por título ou autor…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" className="icon-btn" aria-label="Limpar busca" onClick={() => setQuery("")}>
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            <label className="field">
              Ano de publicação
              <select value={year} onChange={(e) => setYear(e.target.value as YearFilter)}>
                {(Object.keys(YEAR_LABELS) as YearFilter[]).map((y) => (
                  <option key={y} value={y}>
                    {YEAR_LABELS[y]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Ordenar por
              <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)}>
                {(Object.keys(SORT_LABELS) as SortOption[]).map((s) => (
                  <option key={s} value={s}>
                    {SORT_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={onlyFulltext} onChange={(e) => setOnlyFulltext(e.target.checked)} />
              Somente com texto completo
            </label>
          </section>

          {loading && <LoadingGrid />}
          {!loading && error && <ErrorState message={error} onRetry={retry} />}

          {!loading && !error && (
            <div className="layout">
              <div className="main-col">
                <div className="results-head" aria-live="polite">
                  <h2>{subjectLabel(subject)}</h2>
                  <span className="muted small">
                    {visible.length} de {books.length} livros carregados · {formatNumber(workCount)} obras no assunto
                  </span>
                </div>
                {visible.length === 0 ? (
                  <EmptyState query={query} onReset={resetFilters} />
                ) : (
                  <div className="book-grid">
                    {visible.map((b) => (
                      <BookCard key={b.key} book={b} saved={savedKeys.has(b.key)} onToggleReading={toggle} onOpen={setSelected} />
                    ))}
                  </div>
                )}
                {books.length < workCount && (
                  <div className="load-more">
                    {moreError && (
                      <p className="more-error" role="alert">
                        {moreError}
                      </p>
                    )}
                    <button type="button" className="btn btn-primary" disabled={loadingMore} onClick={() => void loadMore()}>
                      {loadingMore ? "Carregando…" : "Carregar mais livros"}
                    </button>
                  </div>
                )}
              </div>
              <aside className="side">
                <DecadeChart books={visible} />
                <section className="card side-card">
                  <h2>Sobre o assunto</h2>
                  <p className="muted small">
                    O Open Library cataloga {formatNumber(workCount)} obras em “{subjectLabel(subject)}”. Os filtros de ano e busca são aplicados sobre os{" "}
                    {books.length} livros já carregados.
                  </p>
                </section>
              </aside>
            </div>
          )}
        </>
      )}

      {view === "reading" &&
        (reading.length === 0 ? (
          <EmptyReadingList onBrowse={() => setView("explore")} />
        ) : (
          <section className="card" aria-labelledby="reading-title">
            <div className="card-head">
              <h2 id="reading-title">Minha lista de leitura</h2>
              <button type="button" className="btn btn-ghost" onClick={() => setReading([])}>
                Limpar lista
              </button>
            </div>
            <ul className="reading-list">
              {reading.map((item) => (
                <li key={item.key} className="reading-row">
                  <BookCover coverId={item.coverId} title={item.title} size="S" />
                  <div className="reading-main">
                    <a href={item.url} target="_blank" rel="noreferrer" className="reading-title">
                      {item.title} <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <span className="muted small">
                      {formatAuthors(item.authors)}
                      {item.year ? " · " + item.year : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="icon-btn saved"
                    aria-label={"Remover da lista de leitura: " + item.title}
                    onClick={() => setReading((list) => list.filter((r) => r.key !== item.key))}
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

      <footer className="footer">
        Dados e capas fornecidos pelo{" "}
        <a href="https://openlibrary.org/" target="_blank" rel="noreferrer">
          Open Library
        </a>
        . Projeto de portfólio de Gustavo Godoy.
      </footer>

      {selected && <BookDetailModal book={selected} saved={savedKeys.has(selected.key)} onToggleReading={toggle} onClose={() => setSelected(null)} />}
    </div>
  );
}
