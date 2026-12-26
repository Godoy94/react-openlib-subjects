import { useCallback, useEffect, useState } from "react";
import { ApiError, fetchSubject } from "../services/openLibraryApi";
import type { Book } from "../types/books";

interface Loaded {
  subject: string;
  books: Book[];
  workCount: number;
  error: string | null;
}

export function useSubject(subject: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchSubject(subject, controller.signal)
      .then((res) => setLoaded({ subject, books: res.books, workCount: res.workCount, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoaded({ subject, books: [], workCount: 0, error: err instanceof ApiError ? err.message : "Ocorreu um erro inesperado ao carregar os livros." });
      });
    return () => controller.abort();
  }, [subject, reloadKey]);

  const retry = useCallback(() => {
    setLoaded(null);
    setReloadKey((k) => k + 1);
  }, []);

  const current = loaded?.subject === subject;

  const loadMore = useCallback(async () => {
    if (!loaded || loaded.subject !== subject) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const res = await fetchSubject(subject, undefined, loaded.books.length);
      setLoaded((prev) => {
        if (!prev || prev.subject !== subject) return prev;
        const keys = new Set(prev.books.map((b) => b.key));
        return { ...prev, books: [...prev.books, ...res.books.filter((b) => !keys.has(b.key))] };
      });
    } catch (err) {
      setMoreError(err instanceof ApiError ? err.message : "Não foi possível carregar mais livros.");
    } finally {
      setLoadingMore(false);
    }
  }, [loaded, subject]);

  return {
    books: current ? loaded!.books : [],
    workCount: current ? loaded!.workCount : 0,
    loading: !current,
    error: current ? loaded!.error : null,
    retry,
    loadMore,
    loadingMore,
    moreError,
  };
}
