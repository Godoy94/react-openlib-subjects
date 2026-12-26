import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App, STORAGE_KEY } from "./App";
import { historyWorks, json, programmingWorks, subjectResponse, work } from "./test/fixtures";

function mockFetch(impl?: (url: string) => Promise<Response>) {
  const fn = vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    if (impl) return impl(url);
    if (url.includes("/subjects/history.json")) return Promise.resolve(json(subjectResponse(historyWorks, "history", 5000)));
    return Promise.resolve(json(subjectResponse(programmingWorks)));
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

async function loaded() {
  await screen.findByRole("button", { name: "Clean Code" });
}

const cards = () => screen.getAllByRole("article");
const cardTitles = () => cards().map((c) => within(c).getByRole("heading").textContent);

beforeEach(() => {
  localStorage.clear();
});

describe("App Biblioteca Temática", () => {
  it("mostra o carregamento e depois os livros de programação", async () => {
    const fn = mockFetch();
    render(<App />);
    expect(screen.getByRole("status", { name: /Carregando livros/ })).toBeInTheDocument();
    await loaded();
    expect(String(fn.mock.calls[0][0])).toBe("https://openlibrary.org/subjects/programming.json?limit=48");
    expect(cards()).toHaveLength(6);
    expect(screen.getByText(/6 de 6 livros carregados · 120 obras no assunto/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Programação" })).toHaveAttribute("aria-pressed", "true");
  });

  it("troca de assunto", async () => {
    const fn = mockFetch();
    render(<App />);
    await loaded();
    await userEvent.click(screen.getByRole("button", { name: /História/ }));
    expect(await screen.findByRole("button", { name: "Sapiens" })).toBeInTheDocument();
    expect(cards()).toHaveLength(2);
    expect(fn.mock.calls.some((c) => String(c[0]).includes("/subjects/history.json"))).toBe(true);
  });

  it("filtra por ano de publicação", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.selectOptions(screen.getByLabelText("Ano de publicação"), "2000-plus");
    expect(cardTitles()).toEqual(["Clean Code", "Introdução à Programação"]);
    await userEvent.selectOptions(screen.getByLabelText("Ano de publicação"), "1950-1999");
    expect(cards()).toHaveLength(3);
  });

  it("busca por título ou autor ignorando acentos", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.type(screen.getByLabelText("Buscar nos livros carregados"), "introducao");
    expect(cardTitles()).toEqual(["Introdução à Programação"]);
    await userEvent.clear(screen.getByLabelText("Buscar nos livros carregados"));
    await userEvent.type(screen.getByLabelText("Buscar nos livros carregados"), "knuth");
    expect(cardTitles()).toEqual(["The Art of Computer Programming"]);
  });

  it("filtra somente livros com texto completo", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.click(screen.getByLabelText("Somente com texto completo"));
    expect(cards()).toHaveLength(2);
  });

  it("ordena por mais edições e por título", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.selectOptions(screen.getByLabelText("Ordenar por"), "editions");
    expect(cardTitles()[0]).toBe("The Art of Computer Programming");
    await userEvent.selectOptions(screen.getByLabelText("Ordenar por"), "title");
    expect(cardTitles()[0]).toBe("Clean Code");
  });

  it("mostra estado vazio e limpa busca e filtros", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.type(screen.getByLabelText("Buscar nos livros carregados"), "zzzz");
    expect(screen.getByRole("heading", { name: "Nenhum livro encontrado" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Limpar busca e filtros" }));
    expect(cards()).toHaveLength(6);
  });

  it("mostra erro e tenta novamente", async () => {
    let calls = 0;
    mockFetch(() => {
      calls += 1;
      return Promise.resolve(calls === 1 ? json({}, 500) : json(subjectResponse(programmingWorks)));
    });
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("erro (500)");
    await userEvent.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    await loaded();
  });

  it("abre detalhes do livro com assuntos e fecha com Escape", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.click(screen.getByRole("button", { name: "Ver detalhes de Clean Code" }));
    const dialog = screen.getByRole("dialog", { name: "Clean Code" });
    expect(within(dialog).getByText("Robert C. Martin")).toBeInTheDocument();
    expect(within(dialog).getByText("Programming")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /Ver no Open Library/ })).toHaveAttribute("href", "https://openlibrary.org/works/W1");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("salva livros na lista de leitura e persiste no localStorage", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    await userEvent.click(screen.getByRole("button", { name: "Salvar na lista de leitura: Clean Code" }));
    expect(screen.getByRole("button", { name: /Lista de leitura \(1\)/ })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: /Lista de leitura/ }));
    expect(screen.getByRole("heading", { name: "Minha lista de leitura" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remover da lista de leitura: Clean Code" }));
    expect(screen.getByRole("heading", { name: "Sua lista de leitura está vazia" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Explorar assuntos" }));
    await loaded();
  });

  it("carrega mais livros com offset e sem duplicar", async () => {
    const fn = mockFetch((url) =>
      Promise.resolve(url.includes("offset=") ? json(subjectResponse([programmingWorks[0], work("W7", "Refactoring")])) : json(subjectResponse(programmingWorks))),
    );
    render(<App />);
    await loaded();
    await userEvent.click(screen.getByRole("button", { name: "Carregar mais livros" }));
    expect(await screen.findByRole("button", { name: "Refactoring" })).toBeInTheDocument();
    expect(cards()).toHaveLength(7);
    expect(fn.mock.calls.some((c) => String(c[0]).includes("offset=6"))).toBe(true);
  });

  it("renderiza o gráfico de livros por década", async () => {
    mockFetch();
    render(<App />);
    await loaded();
    const chart = screen.getByRole("img", { name: /livros por década/ });
    expect(chart.querySelectorAll(".chart-bar")).toHaveLength(5);
    await waitFor(() => expect(screen.getByText("1960s")).toBeInTheDocument());
  });
});
