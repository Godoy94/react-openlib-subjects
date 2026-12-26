# Biblioteca Temática

**Explorador temático de livros no Open Library** em português, desenvolvido em **React 19.3.1** e **TypeScript**, consumindo a **API pública de assuntos do Open Library** — sem necessidade de chave de API ou credenciais.

![Captura de tela da Biblioteca Temática](docs/screenshot.png)

## Funcionalidades

- **Assuntos em destaque**: Programação, Ficção científica, História, Design, Negócios e Psicologia.
- **Cards de livros** com capa (ou capa alternativa quando não há imagem), título, autoria, ano da primeira publicação, número de edições e indicação de texto completo.
- **Filtro por ano de publicação** (antes de 1900, 1900–1949, 1950–1999, a partir de 2000) e opção **Somente com texto completo**.
- **Busca** por título ou autor, ignorando acentos e maiúsculas.
- **Ordenação** por relevância, mais recentes, mais antigos, mais edições e título (A–Z).
- **Painel lateral** com gráfico SVG de livros por década e resumo do assunto.
- **Detalhes em modal** com capa grande, autoria, ano, edições, disponibilidade de texto completo, assuntos e link para o Open Library.
- **Carregar mais livros** com paginação por `offset`, sem duplicar obras.
- **Lista de leitura** salva no `localStorage`, com aba dedicada.
- **Estados completos**: carregamento com skeletons, erro com botão de nova tentativa e estados vazios.

## API Pública Consumida

- **Open Library Subjects API (sem chave)**: `https://openlibrary.org/subjects/{subject}.json?limit=24` — o app pede 48 livros por página e usa `offset` para carregar mais.
- Capas: `https://covers.openlibrary.org/b/id/{cover_id}-M.jpg` · Obra: `https://openlibrary.org/works/{id}`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest** + **Testing Library** + **jsdom** (28 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # BookCard, BookCover, BookDetailModal, DecadeChart (gráfico SVG) e estados
├── hooks/           # useSubject (carga e paginação) e useLocalStorage
├── services/        # Cliente HTTP da API de assuntos do Open Library
├── types/           # Tipagens de livros, assuntos, filtros e lista de leitura
├── utils/           # Assuntos, filtros por ano, ordenação, décadas e formatação pt-BR
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados e capas fornecidos pelo [Open Library](https://openlibrary.org/).
