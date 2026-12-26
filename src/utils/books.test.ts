import { describe, expect, it } from "vitest";
import { programmingWorks } from "../test/fixtures";
import type { ReadingItem } from "../types/books";
import {
  countByDecade,
  coverUrl,
  filterBooks,
  formatAuthors,
  formatNumber,
  isReadingList,
  matchesYear,
  normalizeWork,
  sortBooks,
  subjectLabel,
  toggleReading,
} from "./books";

const books = programmingWorks.map(normalizeWork);

describe("normalização", () => {
  it("normaliza autores, capa, ano e URL", () => {
    expect(books[1]).toMatchObject({ title: "The Pragmatic Programmer", authors: ["Andrew Hunt", "David Thomas"], year: 1999, url: "https://openlibrary.org/works/W2" });
    expect(books[2].coverId).toBeNull();
    expect(books[4].year).toBeNull();
  });

  it("monta a URL da capa", () => {
    expect(coverUrl(1000)).toBe("https://covers.openlibrary.org/b/id/1000-M.jpg");
    expect(coverUrl(null)).toBeNull();
  });

  it("traduz os assuntos e formata autores", () => {
    expect(subjectLabel("science_fiction")).toBe("Ficção científica");
    expect(formatAuthors([])).toBe("Autoria desconhecida");
    expect(formatAuthors(["A", "B"])).toBe("A e B");
    expect(formatAuthors(["A", "B", "C"])).toBe("A e mais 2");
    expect(formatNumber(21364)).toBe("21.364");
  });
});

describe("filtros", () => {
  it("filtra por faixa de ano", () => {
    expect(matchesYear(1890, "before-1900")).toBe(true);
    expect(matchesYear(1999, "1950-1999")).toBe(true);
    expect(matchesYear(null, "2000-plus")).toBe(false);
    expect(matchesYear(null, "all")).toBe(true);
    expect(filterBooks(books, { query: "", year: "2000-plus", onlyFulltext: false }).map((b) => b.title)).toEqual(["Clean Code", "Introdução à Programação"]);
    expect(filterBooks(books, { query: "", year: "1950-1999", onlyFulltext: false })).toHaveLength(3);
  });

  it("busca por título ou autor ignorando acentos", () => {
    expect(filterBooks(books, { query: "introducao", year: "all", onlyFulltext: false })).toHaveLength(1);
    expect(filterBooks(books, { query: "knuth", year: "all", onlyFulltext: false })[0].title).toBe("The Art of Computer Programming");
  });

  it("filtra somente livros com texto completo", () => {
    expect(filterBooks(books, { query: "", year: "all", onlyFulltext: true })).toHaveLength(2);
  });
});

describe("ordenação e décadas", () => {
  it("ordena por ano, edições e título", () => {
    expect(sortBooks(books, "year-desc")[0].title).toBe("Introdução à Programação");
    expect(sortBooks(books, "year-desc").at(-1)?.year).toBeNull();
    expect(sortBooks(books, "year-asc")[0].year).toBe(1968);
    expect(sortBooks(books, "editions")[0].editions).toBe(80);
    expect(sortBooks(books, "title")[0].title).toBe("Clean Code");
    expect(sortBooks(books, "relevance").map((b) => b.key)).toEqual(books.map((b) => b.key));
  });

  it("não altera a lista original ao ordenar", () => {
    const copy = [...books];
    sortBooks(books, "title");
    expect(books).toEqual(copy);
  });

  it("conta livros por década", () => {
    expect(countByDecade(books)).toEqual([
      { decade: 1960, count: 1 },
      { decade: 1980, count: 1 },
      { decade: 1990, count: 1 },
      { decade: 2000, count: 1 },
      { decade: 2010, count: 1 },
    ]);
  });
});

describe("lista de leitura", () => {
  it("adiciona no topo e remove", () => {
    const a = toggleReading([], books[0]);
    const b = toggleReading(a, books[1]);
    expect(b.map((i) => i.title)).toEqual(["The Pragmatic Programmer", "Clean Code"]);
    expect(toggleReading(b, books[0]).map((i) => i.title)).toEqual(["The Pragmatic Programmer"]);
  });

  it("valida a lista do localStorage", () => {
    const ok: ReadingItem[] = [{ key: "k", title: "t", authors: [], year: null, coverId: null, url: "u", savedAt: "" }];
    expect(isReadingList(ok)).toBe(true);
    expect(isReadingList([{ key: 2 }])).toBe(false);
    expect(isReadingList("x")).toBe(false);
  });
});
