import type { Book, RawSubjectResponse, RawWork, ReadingItem, SortOption, YearFilter } from "../types/books";

export const SUBJECTS: { key: string; label: string; emoji: string }[] = [
  { key: "programming", label: "Programação", emoji: "💻" },
  { key: "science_fiction", label: "Ficção científica", emoji: "🚀" },
  { key: "history", label: "História", emoji: "🏛️" },
  { key: "design", label: "Design", emoji: "🎨" },
  { key: "business", label: "Negócios", emoji: "📈" },
  { key: "psychology", label: "Psicologia", emoji: "🧠" },
];

export const YEAR_LABELS: Record<YearFilter, string> = {
  all: "Todos os anos",
  "before-1900": "Antes de 1900",
  "1900-1949": "1900–1949",
  "1950-1999": "1950–1999",
  "2000-plus": "A partir de 2000",
};

export const SORT_LABELS: Record<SortOption, string> = {
  relevance: "Relevância",
  "year-desc": "Mais recentes",
  "year-asc": "Mais antigos",
  editions: "Mais edições",
  title: "Título (A–Z)",
};

export function subjectLabel(key: string): string {
  return SUBJECTS.find((s) => s.key === key)?.label ?? key;
}

export function coverUrl(coverId: number | null, size: "S" | "M" | "L" = "M"): string | null {
  return coverId ? "https://covers.openlibrary.org/b/id/" + coverId + "-" + size + ".jpg" : null;
}

export function normalizeWork(raw: RawWork): Book {
  return {
    key: raw.key,
    title: raw.title,
    authors: (raw.authors ?? []).map((a) => a.name).filter(Boolean),
    year: typeof raw.first_publish_year === "number" ? raw.first_publish_year : null,
    editions: raw.edition_count ?? 0,
    coverId: typeof raw.cover_id === "number" && raw.cover_id > 0 ? raw.cover_id : null,
    subjects: (raw.subject ?? []).slice(0, 12),
    hasFulltext: Boolean(raw.has_fulltext),
    url: "https://openlibrary.org" + raw.key,
  };
}

export function normalizeSubject(raw: RawSubjectResponse, subject: string): { name: string; workCount: number; books: Book[] } {
  return {
    name: raw.name ?? subject,
    workCount: raw.work_count ?? 0,
    books: (raw.works ?? []).map(normalizeWork),
  };
}

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function matchesYear(year: number | null, filter: YearFilter): boolean {
  if (filter === "all") return true;
  if (year === null) return false;
  switch (filter) {
    case "before-1900":
      return year < 1900;
    case "1900-1949":
      return year >= 1900 && year <= 1949;
    case "1950-1999":
      return year >= 1950 && year <= 1999;
    case "2000-plus":
      return year >= 2000;
  }
}

export function filterBooks(books: Book[], { query, year, onlyFulltext }: { query: string; year: YearFilter; onlyFulltext: boolean }): Book[] {
  const q = normalizeText(query);
  return books.filter(
    (b) =>
      matchesYear(b.year, year) &&
      (!onlyFulltext || b.hasFulltext) &&
      (!q || normalizeText(b.title).includes(q) || b.authors.some((a) => normalizeText(a).includes(q))),
  );
}

export function sortBooks(books: Book[], sort: SortOption): Book[] {
  const list = [...books];
  const yearOr = (y: number | null, fallback: number) => (y === null ? fallback : y);
  switch (sort) {
    case "year-desc":
      return list.sort((a, b) => yearOr(b.year, -Infinity) - yearOr(a.year, -Infinity));
    case "year-asc":
      return list.sort((a, b) => yearOr(a.year, Infinity) - yearOr(b.year, Infinity));
    case "editions":
      return list.sort((a, b) => b.editions - a.editions);
    case "title":
      return list.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    default:
      return list;
  }
}

export function formatAuthors(authors: string[]): string {
  if (authors.length === 0) return "Autoria desconhecida";
  if (authors.length <= 2) return authors.join(" e ");
  return authors[0] + " e mais " + (authors.length - 1);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("pt-BR").format(n);
}

export function decadeOf(year: number): number {
  return Math.floor(year / 10) * 10;
}

/** Conta livros por década de primeira publicação, em ordem cronológica. */
export function countByDecade(books: Book[], limit = 8): { decade: number; count: number }[] {
  const map = new Map<number, number>();
  for (const b of books) if (b.year !== null) map.set(decadeOf(b.year), (map.get(decadeOf(b.year)) ?? 0) + 1);
  const all = [...map.entries()].map(([decade, count]) => ({ decade, count })).sort((a, b) => a.decade - b.decade);
  return all.slice(-limit);
}

export function isReadingList(value: unknown): value is ReadingItem[] {
  return (
    Array.isArray(value) &&
    value.every((v) => typeof v === "object" && v !== null && typeof (v as ReadingItem).key === "string" && typeof (v as ReadingItem).title === "string")
  );
}

export function toggleReading(list: ReadingItem[], book: Book, now: Date = new Date()): ReadingItem[] {
  if (list.some((i) => i.key === book.key)) return list.filter((i) => i.key !== book.key);
  return [{ key: book.key, title: book.title, authors: book.authors, year: book.year, coverId: book.coverId, url: book.url, savedAt: now.toISOString() }, ...list];
}
