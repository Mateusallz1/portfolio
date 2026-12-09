# Arquitetura e Especificação do Portfólio (`gonzatools.com.br`)

## 1. Declaração do Problema

Este repositório implementa o portfólio técnico, blog, digital garden (notas rápidas) e caderno de estudos musicais de Mateus Alves, publicado em `gonzatools.com.br`.

O sistema precisa atender dois públicos distintos no mesmo domínio estático:

- **Mercado brasileiro (`pt`):** clientes freelance e consultoria em Python/Django/TypeScript, com destaque para página de serviços (`/pt/servicos`), contato direto via WhatsApp e uma seção separada para estudos musicais (`/pt/musica`).
- **Mercado internacional (`en`):** recrutadores e contratos remotos globais, com destaque para currículo imprimível (`/en/resume`), estudos de caso técnicos e artigos em inglês.

Além do conteúdo textual, o site precisa oferecer busca client-side sem servidor de busca, artigos técnicos e lições musicais com simuladores interativos (incluindo síntese de áudio via Web Audio API) e validação de integridade automatizada em CI.

## 2. Objetivos e Não-Objetivos

### Objetivos

- Entregar um site 100% estático (SSG) com baixo custo de hospedagem e zero backend em runtime.
- Separar conteúdo editorial por idioma (`pt` e `en`) e por domínio (projetos, artigos longos, notas curtas e trilhas de música) com validação de schema em tempo de build.
- Fornecer busca rápida com `Cmd+K` / `Ctrl+K` funcionando tanto em produção quanto em ambiente de desenvolvimento local.
- Suportar alternância entre tema escuro (`dark`, padrão) e claro (`light`) preservada entre navegações via Astro View Transitions (`ClientRouter`).
- Disponibilizar componentes interativos sob demanda em MDX usando ilhas React hidratadas apenas quando visíveis ou carregadas.
- Expor metadados completos de SEO (OpenGraph, Twitter Cards, canonical URLs), `sitemap-index.xml`, `robots.txt` e feeds RSS (`/rss.xml`, `/pt/rss.xml`, `/en/rss.xml`).

### Não-Objetivos

- Não há autenticação de usuários, painel CMS web ou banco de dados em produção.
- Não há renderização server-side (SSR) nem funções serverless no Astro.
- Não há tradução automática entre idiomas; conteúdos em `pt` e `en` são independentes (incluindo seções exclusivas de `pt`, como `/pt/servicos` e `/pt/musica`).
- Não há backend de analytics ou coleta de formulários; o contato ocorre por links externos (`mailto:`, WhatsApp e GitHub).

## 3. Arquitetura Atual do Sistema

O projeto é uma aplicação estática construída com **Astro 7.4**, **TypeScript 5.9** (preset `astro/tsconfigs/strict`), **Tailwind CSS 4.3** (via plugin Vite `@tailwindcss/vite`), **DaisyUI 5.7**, **MDX 8.1**, **Expressive Code 0.44** e **React 19.3** (via `@astrojs/react`). A configuração principal está em [package.json](../package.json) e [astro.config.mjs](../astro.config.mjs).

### 3.1 Camada de Conteúdo e Dados

O repositório divide os dados em duas fontes estáticas:

1. **Dados estruturados em TypeScript (`src/data/`):**
   - [src/data/profile.ts](../src/data/profile.ts): dados pessoais, disponibilidade, biografias bilíngues, matriz de habilidades, serviços (`pt`) e histórico profissional (`en`/`pt`).
   - [src/data/musicTracks.ts](../src/data/musicTracks.ts): metadados das duas trilhas musicais (`contrabaixo` e `teoria-musical`) e função utilitária `toCleanMusicSlug`.

2. **Content Collections com Content Layer API ([src/content.config.ts](../src/content.config.ts)):**
   Quatro coleções carregadas via `glob()` com validação Zod em build:
   - `articles` (`src/content/articles/**/*.md|mdx`): título (5–120 chars), descrição (20–250 chars), `pubDate`, `updatedDate` (validado `>= pubDate`), `lang`, `tags`, `readingTime` (regex `^\d+\s+min$`), `featured`, `draft`, `coverImage` (otimizada via `astro:assets` + `sharp`) e `coverAlt`.
   - `notes` (`src/content/notes/**/*.md|mdx`): notas atômicas com `title`, `pubDate`, `lang`, `category`, `tags`, `draft`.
   - `projects` (`src/content/projects/**/*.md|mdx`): estudos de caso em formato STAR no corpo Markdown, com `title`, `description`, `lang`, `role`, `order`, `featured`, `techs`, `metrics`, `githubUrl`, `liveUrl`, `coverImage`.
   - `music` (`src/content/music/**/*.md|mdx`): aulas progressivas com `track` (`teoria-musical` | `contrabaixo`), `lessonNumber`, `level`, `instrument`, `tuning`, `practiceTime`, `readingTime`, `tags`, `draft`.

### 3.2 Roteamento, Internacionalização e Redirecionamentos

A configuração de i18n em [astro.config.mjs](../astro.config.mjs) define `defaultLocale: 'pt'`, `locales: ['pt', 'en']` e `prefixDefaultLocale: true`.

- **Raiz e redirecionamentos:** [src/pages/index.astro](../src/pages/index.astro) redireciona `/` para `/pt` via meta refresh + `window.location.replace('/pt')`, enquanto [public/_redirects](../public/_redirects) declara redirecionamentos de borda para Cloudflare Pages (`/` → `/pt` `302` e `/pt/blog/geometria-da-harmonia-musical` → `/pt/musica/teoria-musical/geometria-da-harmonia-musical` `301`).
- **Árvore `pt` (`src/pages/pt/`):** `/pt`, `/pt/projetos`, `/pt/servicos`, `/pt/blog`, `/pt/blog/[...slug]`, `/pt/notas`, `/pt/notas/[...slug]`, `/pt/musica`, `/pt/musica/[...slug]` e `/pt/rss.xml`. A página standalone de contagem regressiva foi desativada com prefixo `_` em `src/pages/pt/_partiu-parnaiba.astro`.
- **Árvore `en` (`src/pages/en/`):** `/en`, `/en/projects`, `/en/resume`, `/en/blog`, `/en/blog/[...slug]`, `/en/notes`, `/en/notes/[...slug]` e `/en/rss.xml`.
- **Feed agregado:** [src/pages/rss.xml.ts](../src/pages/rss.xml.ts) publica artigos de ambos os idiomas sob `<language>pt-BR</language>`.

### 3.3 Layout, Navegação, Tema e Busca

- **Layout base ([src/layouts/BaseLayout.astro](../src/layouts/BaseLayout.astro)):** resolve equivalências bilíngues via [src/lib/i18n-routes.ts](../src/lib/i18n-routes.ts), renderiza `<SEO />` (com `hreflang`), links alternativos de RSS, `<ClientRouter />` (View Transitions), Google Fonts (`Inter` e `JetBrains Mono`), script inline de persistência de tema com guarda contra duplicação de listener, `<Header />`, `<main>` e `<Footer />`.
- **Cabeçalho ([src/components/Header.astro](../src/components/Header.astro)):** barra fixa com links específicos por idioma, seletor `PT / EN` alimentado por `i18n-routes.ts`, botão de tema claro/escuro, menu móvel em `<dialog>` nativo (`closedby="any"` + `modal-backdrop`) e `<SearchModal />`, inicializados em `astro:page-load` com guarda por elemento.
- **Busca estática ([src/components/SearchModal.astro](../src/components/SearchModal.astro) + [src/pages/search-index.json.ts](../src/pages/search-index.json.ts)):** motor único baseado em `/search-index.json` (gerado em build a partir de [src/lib/content.ts](../src/lib/content.ts), excluindo rascunhos), carregado sob demanda com cache em escopo de módulo dentro de um `<dialog>` nativo (`Cmd+K`/`Ctrl+K`), com navegação por teclado (`↑↓`, `Enter`, `Esc`), priorização pelo idioma ativo e renderização DOM segura sem `innerHTML`.
- **Estilização ([src/styles/global.css](../src/styles/global.css)):** Tailwind v4 + `@tailwindcss/typography` + DaisyUI (`themes: dark --default, light`), regras globais contra overflow horizontal em mobile para blocos `expressive-code`, tabelas e código inline, e scroll-driven mask fade para `.fretboard-scroller`.

### 3.4 Ilhas Interativas React e Componentes MDX

Os arquivos MDX importam componentes estáticos em `src/components/mdx/` (`BenchmarkChart.astro`, `Callout.astro`, `Figure.astro`) e três ilhas React em `src/components/islands/`:

- [src/components/islands/OrmVsSqlSimulator.tsx](../src/components/islands/OrmVsSqlSimulator.tsx): simulador didático de latência e memória comparando Django ORM ingênuo (N+1), `prefetch_related` e SQL bruto com toggle de Redis.
- [src/components/islands/ScaleFormulaInteractive.tsx](../src/components/islands/ScaleFormulaInteractive.tsx): explorador da fórmula da escala maior e ciclo de quintas com síntese de áudio via Web Audio API.
- [src/components/islands/BassFretboardInteractive.tsx](../src/components/islands/BassFretboardInteractive.tsx): braço interativo de contrabaixo de 4 cordas (13 casas, 4 modos de estudo, metrônomo/BPM e áudio sintético via Web Audio API).

### 3.5 Página Standalone e Scripts de Geração de Imagens

- **Contagem regressiva costeira desativada (`src/pages/pt/_partiu-parnaiba.astro`):** página HTML standalone mantida fora do roteamento público (prefixo `_` ignorado pelo Astro), com viewport acessível e áudio restrito ao botão explícito. O componente duplicado `BeachCountdown.astro` e o redirect `/partiu-parnaiba` foram removidos.
- **Scripts auxiliares (`scripts/`):** [scripts/generate-og.mjs](../scripts/generate-og.mjs) gera `public/og-image.png` (1200x630) via `sharp` a partir de SVG; [scripts/generate-article-cover.mjs](../scripts/generate-article-cover.mjs) gera `src/assets/articles/uv-architecture.png` (1200x675). Ambos são executados manualmente fora do `npm run build`.

### 3.6 Pipeline de CI e Publicação

O workflow [ci.yml](../.github/workflows/ci.yml) executa em `push` e `pull_request` para `main` usando Node definido em `.nvmrc` (`22`):
1. `npm ci`
2. `npm run check` (`astro check`)
3. `npm run build` (`astro build` gerando páginas estáticas, sitemap filtrado e `/search-index.json`)
4. Verificação de smoke dos artefatos críticos em `dist/` (`pt/index.html`, `en/index.html`, `search-index.json`, `rss.xml`, `sitemap-index.xml` e ausência de `pt/partiu-parnaiba`)

O arquivo [public/_redirects](../public/_redirects) e [public/robots.txt](../public/robots.txt) indicam publicação estática direcionada ao Cloudflare Pages.

## 4. Alternativas Consideradas

| Decisão | Opção Adotada | Alternativa Rejeitada | Motivo Técnico da Rejeição |
| :--- | :--- | :--- | :--- |
| Framework principal | Astro 7 (SSG + Islands) | Next.js App Router ou Django SSR | Conteúdo predominantemente editorial com poucos widgets interativos; Astro evita enviar runtime React nas páginas estáticas e elimina servidor backend. |
| Motor de busca | Pagefind estático + fallback JSON inline | Algolia / Meilisearch / endpoint SSR | Evita custo operacional, chaves externas, limites de cota e dependência de servidor para um catálogo pequeno de artigos e notas. |
| Modelagem de conteúdo | Astro Content Collections (`glob` + Zod) | CMS headless (Sanity/Contentful/Strapi) | Versionamento em Git junto ao código, revisão em PR e validação estática em build sem latência ou dependência de API externa. |
| Estratégia de i18n | Árvores explícitas `src/pages/pt/` e `src/pages/en/` | Roteamento dinâmico `[lang]/...` único | As experiências `pt` e `en` divergem estruturalmente (`/pt/servicos` e `/pt/musica` não existem em `en`; `/en/resume` não existe em `pt`). |
| Simuladores interativos | Ilhas React (`client:visible` / `client:load`) | Vanilla JS imperativo em `<script>` | Componentes com estado rico (`BassFretboardInteractive` tem ~900 linhas e múltiplos modos/BPM) seriam difíceis de manter sem composição declarativa. |

## 5. Limitações Conhecidas e Próximos Passos

As lacunas críticas de runtime, segurança, rascunhos, SEO e código morto levantadas na revisão inicial (Stage 5) foram corrigidas na branch `fix/portfolio-hardening`:

- **Corrigido:** eliminação do vazamento de listeners em `window` sob View Transitions (`Header.astro`, `SearchModal.astro`), migração de busca e menu mobile para `<dialog>` nativo, unificação do motor de busca em `/search-index.json` (sem `pagefind` e sem `innerHTML`), centralização da filtragem de `draft: true` em [src/lib/content.ts](../src/lib/content.ts), fonte única de rotas bilíngues em [src/lib/i18n-routes.ts](../src/lib/i18n-routes.ts) alimentando `Header` e `SEO` (`hreflang`), filtros clicáveis em `/pt/notas` e `/en/notes`, substituição de classes órfãs por DaisyUI `card`, correção de links WhatsApp via `buildWhatsappUrl`, filtro de sitemap e desativação de `/pt/partiu-parnaiba` (`src/pages/pt/_partiu-parnaiba.astro`).

Pontos ainda em aberto para iterações futuras:

1. **Corpo STAR não renderizado em `projects`:** os arquivos em `src/content/projects/` possuem corpo Markdown completo (Situação, Tarefa, Ação, Resultado), mas apenas o frontmatter é exibido no `ProjectCard`; decidir futuramente se serão criadas rotas `/pt/projetos/[...slug]` e `/en/projects/[...slug]`.
2. **Cobertura de testes automatizados:** o CI ([ci.yml](../.github/workflows/ci.yml)) valida `astro check`, `astro build` e smoke checks dos artefatos gerados em `dist/`, mas ainda não executa suíte E2E (ex.: Playwright) ou checagem automatizada de links quebrados.
3. **Alinhamento de redirect da raiz `/` no Cloudflare Pages:** [src/pages/index.astro](../src/pages/index.astro) gera `dist/index.html` (meta refresh + JS) para conveniência local em `astro dev`/`preview`, o que no Cloudflare Pages prevalece sobre a regra `/ /pt 302` em [public/_redirects](../public/_redirects).
4. **Crescimento do `/search-index.json`:** adequado para o volume atual de portfólio pessoal; se o acervo escalar para centenas de artigos longos com necessidade de busca full-text no corpo, migrar para índice particionado por idioma ou busca full-text estática.

