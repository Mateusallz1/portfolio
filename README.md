# Mateus Alves — Portfólio (`gonzatools.com.br`)

Site estático bilíngue (`pt` / `en`) construído com **Astro 7**, **TypeScript**, **Tailwind CSS 4**, **DaisyUI 5**, **MDX** e **React 19** (islands interativas sob demanda).

## Visão Geral

- **Árvore `pt`:** `/pt`, `/pt/projetos`, `/pt/servicos`, `/pt/blog`, `/pt/notas`, `/pt/musica` e `/pt/rss.xml`.
- **Árvore `en`:** `/en`, `/en/projects`, `/en/resume`, `/en/blog`, `/en/notes` e `/en/rss.xml`.
- **Busca client-side:** índice estático único gerado em `/search-index.json`, carregado sob demanda em modal `<dialog>` nativo (`Cmd+K` / `Ctrl+K`) com navegação por teclado e renderização DOM segura.
- **Conteúdo tipado:** Content Collections (`articles`, `notes`, `projects`, `music`) validadas por Zod em [src/content.config.ts](src/content.config.ts) e filtradas contra rascunhos via [src/lib/content.ts](src/lib/content.ts).
- **Documentação de arquitetura:** [docs/portfolio-architecture.md](docs/portfolio-architecture.md).

## Comandos

| Comando | Ação |
| :--- | :--- |
| `npm ci` | Instala dependências exatas do `package-lock.json` |
| `npm run dev` | Inicia o servidor local em `http://localhost:4321` |
| `npm run check` | Executa checagem estática do Astro e TypeScript |
| `npm run build` | Gera o site estático e `/search-index.json` em `./dist/` |
| `npm run preview` | Pré-visualiza o build de produção localmente |
