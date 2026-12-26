import type { RawSubjectResponse, RawWork } from "../types/books";

export function work(key: string, title: string, over: Partial<RawWork> = {}): RawWork {
  return {
    key: "/works/" + key,
    title,
    edition_count: 10,
    cover_id: 1000,
    authors: [{ key: "/authors/A1", name: "Autor Padrão" }],
    first_publish_year: 2000,
    subject: ["Programming", "Computers"],
    has_fulltext: false,
    ...over,
  };
}

export const programmingWorks: RawWork[] = [
  work("W1", "Clean Code", { authors: [{ key: "/a", name: "Robert C. Martin" }], first_publish_year: 2008, edition_count: 40, has_fulltext: true }),
  work("W2", "The Pragmatic Programmer", { authors: [{ key: "/b", name: "Andrew Hunt" }, { key: "/c", name: "David Thomas" }], first_publish_year: 1999, edition_count: 25 }),
  work("W3", "Structure and Interpretation of Computer Programs", { authors: [{ key: "/d", name: "Harold Abelson" }], first_publish_year: 1985, edition_count: 60, cover_id: null }),
  work("W4", "Introdução à Programação", { authors: [{ key: "/e", name: "José Silva" }], first_publish_year: 2015, edition_count: 3 }),
  work("W5", "Código Limpo Clássico", { authors: [], first_publish_year: null, edition_count: 1, has_fulltext: true }),
  work("W6", "The Art of Computer Programming", { authors: [{ key: "/f", name: "Donald Knuth" }], first_publish_year: 1968, edition_count: 80 }),
];

export const historyWorks: RawWork[] = [
  work("H1", "Sapiens", { authors: [{ key: "/g", name: "Yuval Noah Harari" }], first_publish_year: 2011, subject: ["History"] }),
  work("H2", "Guns, Germs, and Steel", { authors: [{ key: "/h", name: "Jared Diamond" }], first_publish_year: 1997, subject: ["History"] }),
];

export function subjectResponse(works: RawWork[], name = "programming", workCount = 120): RawSubjectResponse {
  return { key: "/subjects/" + name, name, work_count: workCount, works };
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
