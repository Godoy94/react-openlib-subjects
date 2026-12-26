import { AlertTriangle, BookMarked, Library, RefreshCw, SearchX } from "lucide-react";

export function LoadingGrid() {
  return (
    <div className="book-grid" role="status" aria-live="polite" aria-label="Carregando livros">
      <span className="sr-only">Carregando livros…</span>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="book-card skeleton" aria-hidden="true">
          <div className="cover skeleton-cover" />
          <div className="book-body">
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="card state-box state-error" role="alert">
      <AlertTriangle size={40} aria-hidden="true" />
      <h2>Não foi possível carregar os livros</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ query, onReset }: { query: string; onReset: () => void }) {
  return (
    <div className="card state-box" role="status">
      {query ? <SearchX size={36} aria-hidden="true" /> : <Library size={36} aria-hidden="true" />}
      <h2>Nenhum livro encontrado</h2>
      <p>{query ? "Nenhum livro carregado corresponde a “" + query + "”." : "Nenhum livro corresponde aos filtros selecionados."}</p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Limpar busca e filtros
      </button>
    </div>
  );
}

export function EmptyReadingList({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="card state-box" role="status">
      <BookMarked size={36} aria-hidden="true" />
      <h2>Sua lista de leitura está vazia</h2>
      <p>Use o ícone de marcador em um livro para guardá-lo aqui. A lista fica salva neste navegador.</p>
      <button type="button" className="btn btn-ghost" onClick={onBrowse}>
        Explorar assuntos
      </button>
    </div>
  );
}
