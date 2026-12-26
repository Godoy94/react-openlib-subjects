import { describe, expect, it, vi } from "vitest";
import { historyWorks, json, programmingWorks, subjectResponse } from "../test/fixtures";
import { buildSubjectUrl, fetchSubject } from "./openLibraryApi";

describe("openLibraryApi", () => {
  it("monta a URL do assunto com limite e offset", () => {
    expect(buildSubjectUrl("programming")).toBe("https://openlibrary.org/subjects/programming.json?limit=48");
    expect(buildSubjectUrl("science_fiction", 24, 48)).toBe("https://openlibrary.org/subjects/science_fiction.json?limit=24&offset=48");
  });

  it("busca e normaliza os livros do assunto", async () => {
    const fn = vi.fn().mockResolvedValue(json(subjectResponse(programmingWorks)));
    vi.stubGlobal("fetch", fn);
    const res = await fetchSubject("programming");
    expect(fn.mock.calls[0][0]).toContain("/subjects/programming.json");
    expect(res.books).toHaveLength(6);
    expect(res.workCount).toBe(120);
  });

  it("usa offset ao carregar mais livros", async () => {
    const fn = vi.fn().mockResolvedValue(json(subjectResponse(historyWorks, "history")));
    vi.stubGlobal("fetch", fn);
    await fetchSubject("history", undefined, 48);
    expect(String(fn.mock.calls[0][0])).toContain("offset=48");
  });

  it("trata assunto inexistente e erros HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({}, 404)));
    await expect(fetchSubject("x")).rejects.toThrow(/não encontrado/);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({}, 503)));
    await expect(fetchSubject("x")).rejects.toThrow(/503/);
  });

  it("trata falha de rede", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(fetchSubject("programming")).rejects.toThrow(/Sem conexão/);
  });
});
