# Auditoria — Fase 0 (Gate G0)

> **Data da auditoria:** 06/12/2026  
> **Branch / HEAD auditado:** `main` @ `0eb64a4` (working tree limpo; zero código de produção alterado)  
> **Documentos de referência:** [`PROMPT.md`](./PROMPT.md) + [`ADENDO-01.md`](./ADENDO-01.md)  
> **Arquivos de referência ausentes no repositório (Regra 2):** `docs/redesign/prototype.html` **não existe** e `docs/redesign/prototype-v2/` **não existe** no repositório; toda referência ao protótipo v2 segue exclusivamente a descrição da Seção 4 do `ADENDO-01.md`.

---

## 1. Stack, Versões e Arquitetura de Conteúdo

### 1.1 Dependências e versões reais (`package.json`)

| Item | Versão em `package.json` | Observação verificada no repositório |
|---|---|---|
| Framework | `next: ^15.2.4` (resolvido `15.5.29`) | App Router (`src/app/`), 36 rotas geradas no build |
| UI | `react: ^19.0.0`, `react-dom: ^19.0.0` | React 19 com Server Components + Client Components |
| Linguagem | `typescript: ^5.7.3` | `tsc --noEmit` com 0 erros |
| CSS | `tailwindcss: ^3.4.17` | **Tailwind v3** (`tailwind.config.ts` + CSS vars em `src/design-system/tokens.css`, **não** v4 `@theme`) |
| shadcn/ui | **Não instalado** | Não existe `components.json` nem `@radix-ui/*` ou `cmdk` |
| Tema | **Sem `next-themes`** | Script inline `THEME_SCRIPT` em `src/app/layout.tsx` + `ThemeToggle.tsx` usando `data-theme="light" \| "dark"` e `localStorage['aether-theme']` |
| Validação / Sanitização | `zod: ^3.24.2`, `sanitize-html: ^2.18.2` | Schema estrito em `src/lib/content.ts` + sanitização HTML em `src/lib/sanitize.ts` |
| Testes | `vitest: ^5.1.2`, `@playwright/test: ^1.49.1`, `@axe-core/playwright: ^4.14.1` | 54 testes unitários + suítes E2E/axe (`tests/unit/`, `tests/e2e/`) |
| Fontes legadas (mortas) | `@fontsource-variable/inter`, `@fontsource-variable/source-serif-4`, `@fontsource/jetbrains-mono`, `@fontsource/pixelify-sans`, `@fontsource/playfair-display` | Listadas em `dependencies`, mas **0 imports** em `src/` (substituídas por `next/font/google` no commit `0eb64a4`) |

### 1.2 Armazenamento de conteúdo, mídia e cache

- **Fonte de conteúdo:** arquivos JSON versionados em Git dentro de `content/posts/*.json` (**9 matérias publicadas**) + configuração de curadoria da capa em `content/home-layout.json`. Não há banco de dados nem ORM/CMS externo.
- **API de publicação (Muse / CLI):**
  - `GET/POST/PATCH /api/muse/posts` (`src/app/api/muse/posts/route.ts`) — lê/grava diretamente `content/posts/<slug>.json` validando via `PostSchema` (Zod) e exigindo header `x-muse-api-key`.
  - `POST /api/muse/media/upload` (`src/app/api/muse/media/upload/route.ts`) — recebe `multipart/form-data` (`file` + `slug`), aceita WebP/JPEG/PNG até 2 MB e grava em `public/images/posts/<slug><ext>`.
  - `POST /api/revalidate` (`src/app/api/revalidate/route.ts`) — limpa cache em memória (`clearPostsCache()`) e chama `revalidateTag()` e `revalidatePath()` do Next.js 15 (`x-muse-api-key` ou `x-revalidate-secret`).
  - CLI local: `scripts/muse-cli.mjs` (`npm run muse`).
- **Imagens:** arquivos locais `.webp` em `public/images/posts/<slug>.webp` (entre `12.8 kB` e `78.3 kB`), servidos via `next/image` com `formats: ['image/avif', 'image/webp']` e `remotePatterns: []` (`next.config.ts`). `next.config.ts` ainda não define `minimumCacheTTL` explícito.
- **Newsletter:** `POST /api/newsletter` (`src/app/api/newsletter/route.ts`) já existe com validação Zod, honeypot (`company`), consentimento LGPD obrigatório e rate limit em memória (`5 req/min`), com `TODO` para integrar provedor de disparo double opt-in.
- **Rotas existentes (todas funcionando):** `/`, `/materia/[slug]`, `/editoria/[slug]`, `/editoria/[slug]/rss.xml`, `/busca`, `/salvos`, `/sobre`, `/equipe`, `/correcoes`, `/contato`, `/privacidade`, `/cookies`, `/termos`, `/acessibilidade`, `/rss.xml`, `/sitemap.xml`, `/news-sitemap.xml`, `/robots.txt`, `/api/og`, `/ads.txt` (em `public/ads.txt`).

---

## 2. Extração do Design System REAL (Fonte de Verdade)

Extraído de `src/design-system/tokens.css`, `src/design-system/tokens.ts`, `tailwind.config.ts`, `src/app/globals.css` e `src/app/layout.tsx`.

### 2.1 Cores (Claro "Papel" / Escuro "CRT") e Contraste WCAG 2.2

| Token CSS | Claro (`:root`) | Escuro (`data-theme="dark"` / `prefers-color-scheme: dark`) | Contraste sobre `--surface-paper` (Claro / Escuro) | Contraste sobre `--surface-elevated` (Claro / Escuro) | Uso real no repo |
|---|---|---|---|---|---|
| `--surface-paper` (`--paper`) | `#f9f7f2` | `#101014` | — | — | Fundo principal |
| `--surface-elevated` (`--paper-alt`) | `#efece4` | `#18181f` | — | — | Painéis, review box, newsletter, boxes |
| `--surface-glass` | `rgba(249, 247, 242, 0.82)` | `rgba(16, 16, 20, 0.82)` | — | — | Sticky header, modais, cookie banner (`backdrop-filter: blur(16px) saturate(140%)`; fallback opaco em `prefers-reduced-transparency: reduce`) |
| `--ink-primary` (`--ink`) | `#14141a` | `#ede8dc` | **17.13:1** / **15.53:1** (AAA) | **15.54:1** / **14.44:1** (AAA) | Títulos, corpo, bordas fortes |
| `--ink-muted` (`--ink-2`) | `#3a3a40` | `#c9c4b8` | **10.55:1** / **10.91:1** (AAA) | **9.57:1** / **10.14:1** (AAA) | Subtítulos, textos secundários, nav |
| `--ink-subtle` (`--ink-3`) | `#595962` | `#9c978d` | **6.47:1** / **6.53:1** (AA+) | **5.87:1** / **6.07:1** (AA+) | Metadados, datas, créditos, contadores |
| `--accent-editorial` (`--ember`) | `#b3361a` | `#e8683f` | **5.67:1** / **5.86:1** (AA) | **5.14:1** / **5.45:1** (AA) | Acento editorial único (kickers, links, foco, medidor) |
| `--brand-accent` | `#d94e1f` | `#d94e1f` | **3.88:1** (somente gráfico/UI ≥3:1) | **3.52:1** | Exclusivo do acento agudo no monograma `É` |
| `--moss` | `#1f6b4b` | `#5cc999` | **6.01:1** / **9.28:1** (AA/AAA) | **5.45:1** / **8.63:1** | Confirmações/prós (raro) |
| `--rule` | `#b9b3a2` | `#3a3a42` | 1.96:1 / 1.68:1 (decorativo) | — | Filetes finos de 1px entre blocos/colunas |
| `--rule-hairline` | `rgba(0, 0, 0, 0.08)` | `rgba(255, 255, 255, 0.12)` | decorativo | — | Borda sutil de superfícies glass |
| `--rule-strong` | `var(--ink-primary)` | `var(--ink-primary)` | 17.13:1 / 15.53:1 | — | Régua dupla / topo de seção |
| `--on-ember` / `--on-ink` | `#f9f7f2` | `#101014` | **5.67:1** / **5.86:1** (sobre ember) | — | Texto sobre botões escuros/brasa |

> **Observação sobre contraste:** todos os pares de texto passam WCAG 2.2 AA (≥ 4.5:1) em ambos os temas. `--brand-accent` (`#d94e1f`, 3.88:1) não deve ser usado para texto pequeno (apenas no elemento gráfico do monograma). Há ainda 13 aliases legados (`--bg-void`, `--accent-ether`, `--accent-gilt`, `--accent-sky`, etc.) apontando para os mesmos valores.

### 2.2 Tipografia Real (`src/app/layout.tsx` + `tailwind.config.ts`)

Carregada via `next/font/google` com `subsets: ['latin']` e `display: 'swap'`:

| Papel Tailwind | CSS Variable | Família real | Pesos / Eixos | Observação |
|---|---|---|---|---|
| `font-display` | `--font-newsreader` | **Newsreader** | `weight: 'variable'`, `normal` + `italic`, `axes: ['opsz']` | Manchetes H1–H4, Masthead, blockquotes |
| `font-serif` | `--font-source-serif` | **Source Serif 4** | `weight: 'variable'`, `normal` + `italic`, `axes: ['opsz']` | Corpo de leitura, leads/deks |
| `font-sans` | `--font-geist` | **Geist** | `400`, `500`, `600` | UI, navegação, botões, legendas |
| `font-mono` | `--font-geist-mono` | **Geist Mono** | `400`, `500`, `600` | Metadados, datas, notas (`tabular-nums`) |
| `font-pixel` | `--font-geist-mono` *(alias)* | **Geist Mono** *(sem fonte pixel)* | `400`, `500`, `600` | **Atenção:** `Pixelify Sans` foi removida no commit `0eb64a4`; `font-pixel` hoje renderiza Geist Mono |

Escala tipográfica fluida (`src/design-system/tokens.css`):
- `--text-xs`: `0.75rem` (12px) · `--text-sm`: `0.875rem` (14px)
- `--text-body`: `clamp(1.125rem, 1.09rem + 0.14vw, 1.1875rem)` (18–19px, `line-height: 1.72`, `max-width: 65ch`)
- `--text-lead`: `clamp(1.2rem, 1.12rem + 0.35vw, 1.375rem)` (19–22px)
- `--text-h4`: `clamp(1.25rem, 1.1rem + 0.5vw, 1.4rem)` (20–22px)
- `--text-h3`: `clamp(1.45rem, 1.25rem + 0.8vw, 1.85rem)` (23–30px)
- `--text-h2`: `clamp(1.75rem, 1.35rem + 1.4vw, 2.35rem)` (28–38px, `lh: 1.15`, `ls: -0.02em`)
- `--text-h1`: `clamp(2.25rem, 4.5vw, 3.75rem)` (36–60px, `lh: 1.05`, `ls: -0.025em`)
- `--text-masthead`: `clamp(2.15rem, 1.4rem + 3.2vw, 3.75rem)` (34–60px)

### 2.3 Espaçamento, Grade, Raios, Bordas, Sombras, Breakpoints, Z-Index e Movimento

- **Espaçamento e grade:** unidade base `--u: 4px` (`--space-1` = 4px até `--space-16` = 64px), container `--container-max: 1248px` (`.wrap`), gutter `24px` (mobile `16px`), medida de leitura `--measure: 65ch`, grade de 12 colunas.
- **Raios:** `border-radius: 0` global (`* { border-radius: 0 }` e `tailwind.config.ts` sobrescrevendo `borderRadius` para `0px`).
- **Bordas e sombras:** **zero `box-shadow`** em todo o codebase; hierarquia feita por filetes (`1px solid var(--rule)`, `2px solid var(--ink)`, `<Rule variant="double" />` com `2px` + `1px`). Exceção de superfície: `.surface-glass` usa `backdrop-filter: blur(16px) saturate(140%)`.
- **Breakpoints (`tailwind.config.ts`):** `sm: 600px`, `md: 900px`, `lg: 1200px`, `xl: 1280px` + uso direto de `min-[768px]:` no header e filtros.
- **Camadas `z-index` reais:**
  - `1` / `3`: camadas internas de `TopographicFlow` e badge de vídeo em `StoryCard` (`z-[3]`)
  - `10`: `EmPautaTicker` (`z-10`), conteúdo da Newsletter sobre bg (`z-10`)
  - `20`: `PixelBurst` overlay (`z-20`)
  - `70`: dropdown "Mais" do header (`z-[70]`)
  - `75`: barra sticky compacta do header (`z-[75]`)
  - `80`: `CookieBanner` (`z-[80]`)
  - `85`: `MobileDrawer` (`z-[85]`)
  - `90`: `.reading-progress-bar` (`z-index: 90`), `CommandSearch` (`z-[90]`), `PreferencesModal` (`z-[90]`)
  - `92`: `CookiePreferencesModal` (`z-[92]`)
  - `95`: `ToastProvider` (`z-[95]`)
  - `100`: `SkipToContent` (`z-[100]`)
- **Movimento:** `--dur-fast: 120ms`, `--dur-base: 200ms`, `--dur-micro: 220ms`, `--dur-slow: 320ms`, `--dur-xslow: 560ms`; `--ease-out` / `--ease-organic: cubic-bezier(0.22, 1, 0.36, 1)`; `--ease-step: steps(8, end)`. Em `prefers-reduced-motion: reduce`, todas as durações caem para `1ms` e animações CSS/View Transitions são desligadas. Ainda **não existe** toggle manual `data-motion="reduced"` no rodapé.

---

## 3. Inventário de Componentes e Dívida Técnica

O repositório possui **68 módulos** em `src/components/` e `src/design-system/` + **2 subsistemas FX** (`src/components/reactdrops/`: 22 arquivos / `433.6 kB` fonte; `src/lib/pixelfx/`: 16 arquivos / `103.8 kB` fonte).

| Grupo | Componentes | Tipo | Onde usados | Dívida técnica / Observações |
|---|---|---|---|---|
| **Casca & Layout (12)** | `MastheadHeader`, `MastheadBrand`, `GlassSlabMastheadLogo`, `EmPautaTicker`, `HomeLayout`, `Footer`, `CommandSearch`, `MobileDrawer`, `PreferencesModal`, `OpenPreferencesButton`, `ReadingProgress`, `SkipToContent` | Client (12) | `app/layout.tsx`, `app/page.tsx`, `app/materia/[slug]`, páginas legais | `GlassSlabMastheadLogo` carrega WebGL no masthead desktop (11 hex hardcoded; causa travamento no Lighthouse desktop); `ReadingProgress` é barra contínua de 2px (não 20 blocos); `CommandSearch` é custom (não `cmdk`), sem ações de alternar tema/assinar; `HomeLayout` tem bloco `TrendingRail` ("Em alta") separado e `ServiceModules` fora do protótipo v2. |
| **Editorial (16)** | `StoryCard`, `LatestGrid`, `ReviewSpotlight`, `ReviewScore`, `ProsCons`, `AffiliateLinksRow`, `SourcesBox`, `CorrectionNotice`, `Byline`, `ArticleToc`, `ArticleUiText`, `ArticleEndNewsletter`, `BodyBlocks`, `TrendingRail`, `ServiceModules`, `SectionPageView`, `RevealBelowFold` | Client (17) | `HomeLayout`, `materia/[slug]`, `editoria/[slug]` | Quase todos marcados `'use client'` por causa do `useI18n()` (aumenta JS inicial). `ReviewScore` usa 10 segmentos (não 20) + `PixelBurst` canvas. `LatestGrid` não sincroniza filtro na URL (`?editoria=`) nem tem "Carregar mais". `Byline` tem copiar link/share, mas sem WhatsApp/Bluesky. |
| **Mídia (6)** | `PostCover`, `EditorialCoverArt`, `VideoPlayer`, `LoopClip`, `Gallery`, `EmbedFacade` | 5 Client, 1 Server | `StoryCard`, `materia/[slug]`, `BodyBlocks` | `Gallery` tem setas, mas sem lightbox modal/Esc/focus trap. `VideoPlayer` não tem facade YouTube nem modal (`HeroVideo`). `LoopClip` não pausa via `IntersectionObserver` ao sair da viewport. |
| **Privacidade & Ads (5)** | `ConsentProvider`, `CookieBanner`, `CookiePreferencesModal`, `AdSenseScript`, `AdSlot` | Client (5) | `app/layout.tsx`, `HomeLayout`, `materia/[slug]` | `CookieBanner` é faixa larga na base (cobre a manchete no desktop 1280px, ver screenshot); `AdSlot` usa `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (não `NEXT_PUBLIC_ADS=on`), 2 estilos inline para `minHeight`. |
| **Salvos & Tema & Newsletter (6)** | `SaveButton`, `SavedHeaderLink`, `SavedListClient`, `useSavedArticles`, `ThemeToggle`, `NewsletterForm` | Client (6) | Header, cards, `/salvos`, `HomeLayout` | `/salvos` já implementado e testado (conflita com D9 = P3); `SaveButton` dispara `PixelBurst` canvas (proibido por D2); `NewsletterForm` usa `EditorialChromaticCta` WebGL + `PixelBurst` + `NewsletterCoinSprite`. |
| **Efeitos WebGL / Canvas (3 + 38 internos)** | `EditorialChromaticCta`, `NewsletterTopographicBg`, `PixelBurst` (+ `reactdrops/*` e `pixelfx/*`) | Client (dynamic `ssr: false`) | Masthead, `ReviewSpotlight`, `NewsletterForm`, `HomeLayout`, `SaveButton`, `ReviewScore` | **Dívida crítica:** violam diretamente `PROMPT.md` (Seções 4, 6, 10) e `ADENDO-01` (D2). Causam `PAGE_HUNG` no Lighthouse Desktop e `17,600 ms` de TBT em artigo desktop. 9 hex hardcoded em `EditorialChromaticCta` e `PixelBurst`. |
| **Design System UI (12)** | `Button`, `Input`, `Kicker`, `Rule`, `Monogram`/`BrandLogo`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast`, `useDialogAccessibility`, `skeletons/index.tsx`, `tokens.ts` | 4 Client, 8 Shared | Toda a aplicação | `Kicker` não renderiza colchetes `[ GAMES ]` nem cursor `█` no hover; `Monogram` contém 2 hex hardcoded (`#D94E1F`) e desenha `É` (Éter Geek). `Toast` é custom (não `sonner`). |
| **Ícones & Sprites (3)** | `design-system/icons/index.tsx` (29 ícones + `SectionIcon`), `PixelIcon.tsx`, `PixelSprites.tsx` (4 sprites) | Shared | Toda a aplicação | Ícones de editorias já são pixel SVG com `shape-rendering="crispEdges"` e `currentColor`, mas em grade `24×24` (não `16×16`). `PixelSprites` usa 4 `style={{}}` inline. |
| **Wrappers legados órfãos (4)** | `AttributionBadge.tsx`, `Logo.tsx`, `PostCard.tsx`, `ScoreBar.tsx` | Shared | **0 importadores** em `src/` | Código morto de compatibilidade v1; seguros para remoção na limpeza. |

---

## 4. Baseline de Performance (Número a Não Regredir — e Gargalos Críticos)

Medido sobre o build de produção real (`next start` do commit `0eb64a4`, sem alterações) em `127.0.0.1`.

### 4.1 Lighthouse 12 (Mobile Slow 4G + CPU 4x / Desktop)

| Página / Perfil | Perf | A11y | Boas Práticas | SEO | FCP | LCP | TBT | CLS | Speed Index | Reqs | Transfer Total | Fontes | JS | Imagens |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Home — Mobile** | **35** | **100** | **100** | **100** | 1,9 s | **9,4 s** | **6.350 ms** | 0,011 | 8,9 s | 37 | 811,4 kB | **437,0 kB** (6 woff2) | 185,2 kB | 48,1 kB |
| **Home — Desktop** | **ERR** (`PAGE_HUNG`) | — | — | — | — | — | — | — | — | — | — | — | — | — |
| **Matéria (`/materia/review-elden-ring-...`) — Mobile** | **65** | **100** | **100** | **100** | 4,8 s | **6,0 s** | 110 ms | **0** | 4,8 s | 38 | 926,7 kB | **581,5 kB** (7 woff2) | 190,0 kB | 22,2 kB |
| **Matéria — Desktop** | **54** | **100** | **100** | **100** | 1,1 s | 1,5 s | **17.600 ms** | 0,012 | 4,5 s | 50 | 1.103,6 kB | **581,5 kB** | 233,6 kB | 39,1 kB |

### 4.2 Playwright CDP local (sem throttling de rede, medição complementar incluindo Home Desktop)

| Página / Perfil | FCP | LCP | TBT | CLS | Reqs | Transfer Total | JS | CSS | Fontes | Imagens |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Home — Mobile** | 816 ms | 1.228 ms | 373 ms | 0,0021 | 35 | 817,3 kB | 172,7 kB | 11,0 kB | 433,6 kB | 93,5 kB |
| **Home — Desktop** | 212 ms | 212 ms | 70 ms | 0,0025 | 46 | 909,8 kB | 226,1 kB | 20,0 kB | 433,6 kB | 53,5 kB |
| **Matéria — Mobile** | 484 ms | 484 ms | 1 ms | 0 | 37 | 924,2 kB | 176,3 kB | 11,0 kB | 577,5 kB | 44,2 kB |
| **Matéria — Desktop** | 520 ms | 520 ms | 5 ms | 0,0092 | 47 | 1.053,6 kB | 218,5 kB | 17,2 kB | 577,5 kB | 37,6 kB |

### 4.3 Peso exato do bundle (`.next/` gzip)

- **Root Main JS (Next + React + polyfills):** `454.4 kB raw` / **`140.0 kB gz`** (5 chunks)
- **Home First-Load JS deduplicado (`/`):** `627.4 kB raw` / **`190.4 kB gz`** (15 chunks) · CSS: `58.1 kB raw` / **`10.7 kB gz`**
- **Matéria First-Load JS deduplicado (`/materia/[slug]`):** `630.2 kB raw` / **`191.1 kB gz`** (15 chunks)
- **Chunks lazy (ReactDrops WebGL + PixelFX):** `207.4 kB raw` / **`76.6 kB gz`** adicionais baixados após hidratação no desktop (`8902` = `33.4 kB gz`, `3778` = `16.5 kB gz`, `3590` = `9.1 kB gz`, `2741` = `8.2 kB gz`, `9811` = `7.2 kB gz`, `1646` = `2.2 kB gz`).
- **Fontes estáticas geradas (`.next/static/media/`):** 29 arquivos `.woff2` somando `1.527,4 kB` (437 kB baixados na Home mobile e 581,5 kB na Matéria).
- **Orçamento de JS da Home (Seção 10):** teto absoluto = `190.4 + 60 = 250.4 kB gz`, porém removendo WebGL/PixelFX + otimizando fontes e Server Components a meta real é **ficar abaixo do baseline atual** e elevar Lighthouse Mobile Performance de **35 → ≥ 90**.

### 4.4 Diagnóstico dos dois gargalos dominantes atuais
1. **WebGL no conteúdo (commit `0eb64a4`):** `GlassSlabMastheadLogo` + `EditorialChromaticCta` + `NewsletterTopographicBg` provocam `PAGE_HUNG` no Lighthouse Desktop e `17.600 ms` de TBT na matéria desktop (comparar com `110 ms` no mobile da mesma matéria, onde o logo WebGL não monta).
2. **Peso de fontes (`437–581,5 kB`):** carregar 4 famílias completas (incluindo duas variáveis com eixo `opsz` + itálico: `Newsreader` + `Source Serif 4`, além de `Geist` + `Geist Mono`) bloqueia o LCP mobile em rede 4G lenta (`6,0–9,4 s`).

---

## 5. Baseline de Acessibilidade (WCAG 2.2 AA)

- **Axe (`@axe-core/playwright`, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`):**
  - Home Claro: **30 regras aprovadas, 0 violações**
  - Home Escuro: **31 regras aprovadas, 0 violações**
  - Matéria Claro: **31 regras aprovadas, 0 violações**
  - Matéria Escuro: **31 regras aprovadas, 0 violações**
- **Lighthouse Accessibility:** **100 / 100** em todos os relatórios concluídos.
- **Navegação por teclado e foco visível:**
  - `Tab 1` foca `<a href="#conteudo">Ir para o conteúdo</a>` (`SkipToContent`) com `outline: 2px solid rgb(179, 54, 26)` (`--ember`).
  - `Tab 2` foca botão `Buscar Ctrl+K` com o mesmo contorno visível de 2px.
  - Modais (`CommandSearch`, `MobileDrawer`, `PreferencesModal`, `CookiePreferencesModal`) usam `useDialogAccessibility` com focus trap, `Esc` e restauração de foco.
- **Gaps de acessibilidade em relação ao `PROMPT.md`:**
  - Falta o controle manual **"Movimento: Normal / Reduzido"** no rodapé (`data-motion="reduced"` no `<html>`, Seção 7.4).
  - `CookieBanner` cobre parcialmente o H1 da capa em desktop `1280×900` antes do aceite (ver `docs/redesign/shots/fase-0/home-1280-light-motion-normal.png`).

---

## 6. Achados Editoriais (Seção 3.6) e Impacto das Decisões (ADENDO-01)

### 6.1 Verificação dos 3 achados editoriais

1. **Duplicação de matérias na home:** **Refutado no `<main>` atual, confirmado apenas no teletipo (esperado).**  
   No código atual (`src/lib/cms/home-layout.ts`, testado em `tests/unit/aether.test.ts` e confirmado no DOM renderizado), `buildHomeEdition()` deduplica rigorosamente por `post.id` (`usedIds`). Com 9 matérias, o `<main>` renderiza exatamente 9 itens distintos (1 Lead + 2 Na edição + 2 Em alta + 1 Review + 3 Últimas = 9). Apenas `EmPautaTicker` repete manchetes, conforme exceção explícita da regra D6. *(Nota: com a nova estrutura do protótipo v2 + D12 — 1 Capa + 3 Na edição + 3 Destaques + 1 Review = 8 matérias acima — restará exatamente **1 matéria** em "Últimas matérias" até novas publicações.)*
2. **Taxonomia inconsistente (`CINEMA & SÉRIES` e `TECH`):** **Confirmado no schema, nos dados e no ticker renderizado.**  
   `PostSchema.category` exige `'Games' | 'Cinema & Séries' | 'Tech' | 'Reviews'`, enquanto `editorias` aceita `['games', 'cinema', 'series', 'tecnologia', 'reviews']`. Nenhum dos 9 JSONs define `kicker`, então `post.kicker ?? post.category` exibe `CINEMA & SÉRIES` no ticker/cards (visível no screenshot `home-1280-light-motion-normal.png`). Para `Tech`, `localizeCategory()` já traduz para `Tecnologia` em PT-BR, mas o dado bruto ainda é `'Tech'`.
3. **Nome da marca (`Aether Geek` × `Éter Geek`):** **Atenção — contradição com a premissa do ADENDO-01!**  
   O repositório **já foi renomeado para `Éter Geek`** nos commits `cb2880d`, `7b17866` e `0eb64a4` (antes deste prompt): `SITE_URL` default é `https://eter-geek.vercel.app`, e-mail de contato é `redacao@etergeek.com.br`, `package.json` usa `eter-geek`, monograma é `É`, e todo o HTML, OG, RSS, Sitemap e textos legais exibem `Éter Geek`. Apenas o diretório/repo Git (`aether-geek`), chaves de `localStorage` (`aether-*`) e 4 comentários/testes mantêm `Aether Geek`. **(Ver Pergunta Pendente #1 no Gate G0.)**

### 6.2 Impacto completo das decisões do ADENDO-01 (mapa de arquivos afetados)

#### A) Ocorrências de `CINEMA & SÉRIES` (9 arquivos)
- Schema / Domínio: `src/lib/content.ts` (L83), `src/lib/domain.ts` (L83)
- i18n / Localização: `src/lib/i18n/dictionaries.ts` (L43, 302, 576, 850), `src/lib/i18n/localize.ts` (L5–9, 17)
- Conteúdo JSON: `content/posts/andor-star-wars-para-adultos.json` (L6), `content/posts/duna-parte-dois-epico-ficcao-cientifica.json` (L6), `content/posts/free-fire-daybreak-estreia-mundial-ccxp26.json` (L6)
- Testes: `tests/e2e/evolution.spec.ts` (L104), `tests/unit/phase2-audit-fixes.test.ts` (L42–48)

#### B) Ocorrências de `'Tech'` / `TECH` (7 arquivos)
- Schema / Domínio: `src/lib/content.ts` (L83), `src/lib/domain.ts` (L83)
- i18n / Localização: `src/lib/i18n/dictionaries.ts` (L561, 577), `src/lib/i18n/localize.ts` (L10–11)
- Conteúdo JSON: `content/posts/apple-vision-pro-computacao-espacial.json` (L6), `content/posts/intel-arc-pro-b65-super-gpu-workstation.json` (L6)
- Testes: `tests/unit/phase2-audit-fixes.test.ts` (L42, 50–51)

#### C) Ocorrências de `Em Alta` / `TrendingRail` (6 arquivos)
- UI / Layout: `src/components/editorial/TrendingRail.tsx` (bloco completo a ser absorvido em "Na edição" por D12), `src/components/layout/HomeLayout.tsx` (L106–121), `src/components/skeletons/index.tsx` (`SkeletonRail`)
- Lógica / i18n: `src/lib/cms/home-layout.ts` (`trending` / `trendingSlugs`), `src/lib/i18n/dictionaries.ts` (L316 `trendingHeading: 'Em alta'`), `content/home-layout.json` (`trendingSlugs`)

#### D) Ocorrências de `Éter Geek` / `eter-geek` / `etergeek` (32 arquivos)
- **Metadados, feeds e SEO (exigem atualização ao centralizar `brand.*` se D1 for `Aether Geek`):**
  - `src/app/layout.tsx` (L58–72 `metadata.title/openGraph`, L100 JSON-LD `NewsMediaOrganization`)
  - `src/app/materia/[slug]/page.tsx` (L111 JSON-LD `publisher.name`)
  - `src/app/editoria/[slug]/page.tsx` (L30 `generateMetadata`)
  - `src/app/rss.xml/route.ts` (L31 `<title>`) e `src/app/editoria/[slug]/rss.xml/route.ts` (L41 `<title>`)
  - `src/app/news-sitemap.xml/route.ts` (L22 `<news:name>`)
  - `src/app/api/og/route.tsx` (L15 kicker padrão, L60 wordmark, L126 domínio, L51–56 SVG `É`)
  - `src/lib/content.ts` (L163 bio autor, L299 fallback `SITE_URL = 'https://eter-geek.vercel.app'`)
  - `src/app/sitemap.ts` (usa `SITE_URL` dinamicamente — herda `brand.url` automaticamente)
- **Páginas institucionais / legais / busca:** `sobre`, `equipe`, `correcoes`, `contato` (`redacao@etergeek.com.br`), `privacidade`, `cookies`, `termos`, `acessibilidade`, `busca`
- **Componentes & marca:** `MastheadHeader`, `MastheadBrand`, `GlassSlabMastheadLogo`, `Footer`, `Monogram`/`BrandLogo`, `SourcesBox`, `ReviewScore`, `src/lib/brand-logo.ts`, `public/favicon.svg`, `public/ads.txt`
- **i18n, scripts, pacote e testes:** `src/lib/i18n/dictionaries.ts` (21 linhas), `src/lib/i18n/config.ts`, `package.json`, `scripts/muse-cli.mjs`, `tests/e2e/evolution.spec.ts`, `tests/unit/pixelfx-runner.test.ts`

### 6.3 Como o mapa único `slug → label` substitui rótulos soltos (D5)

Hoje o campo editorial existe em duplicidade nos JSONs (`category` com 4 valores antigos + `editorias: string[]` com 1 ou 2 slugs). Na Fase 1, introduziremos um único mapa tipado `EDITORIA_MAP` (`src/lib/editorias.ts`):

```ts
export const EDITORIA_MAP = {
  games:      { slug: 'games',      label: 'Games',      kicker: 'GAMES' },
  cinema:     { slug: 'cinema',     label: 'Cinema',     kicker: 'CINEMA' },
  series:     { slug: 'series',     label: 'Séries',     kicker: 'SÉRIES' },
  tecnologia: { slug: 'tecnologia', label: 'Tecnologia', kicker: 'TECNOLOGIA' },
  reviews:    { slug: 'reviews',    label: 'Reviews',    kicker: 'REVIEWS' },
} as const;
```

- Cada matéria passa a ter **1 editoria primária única** (`editoria: EditoriaSlug`, mantendo `editorias: [slug]` ou `category` derivado apenas se necessário para retrocompatibilidade temporária de APIs/RSS).
- Navegação, rotas `/editoria/[slug]`, filtros de "Últimas matérias", ticker, kickers `[ EDITORIA ]`, RSS e JSON-LD consomem exclusivamente `EDITORIA_MAP[slug]`.

---

## 7. Reclassificação Proposta das Matérias (ADENDO-01 Item 3 — Não Aplicada Ainda)

Todos os 9 arquivos em `content/posts/*.json` foram inspecionados. **Nenhum arquivo foi alterado nesta fase.** O texto editorial (`title`, `subtitle`, `contentHtml`, `sources`) **não será tocado**; o diff proposto altera somente os campos de taxonomia (`category` / `editorias` → editoria única).

| # | Slug (`content/posts/*.json`) | Atual (`category` / `editorias`) | Proposto (`editoria` única / kicker UI) | Justificativa |
|---|---|---|---|---|
| 1 | `free-fire-daybreak-estreia-mundial-ccxp26` | `"Cinema & Séries"` / `["series"]` | `series` → `[ SÉRIES ]` | Definido no ADENDO-01 (anime seriado da Garena/KADOKAWA) |
| 2 | `duna-parte-dois-epico-ficcao-cientifica` | `"Cinema & Séries"` / `["cinema", "series"]` | `cinema` → `[ CINEMA ]` | Definido no ADENDO-01 (longa-metragem de Denis Villeneuve; remove `series` duplicado) |
| 3 | `andor-star-wars-para-adultos` | `"Cinema & Séries"` / `["cinema", "series"]` | `series` → `[ SÉRIES ]` | Definido no ADENDO-01 (série Disney+; remove `cinema` duplicado) |
| 4 | `apple-vision-pro-computacao-espacial` | `"Tech"` / `["tecnologia"]` | `tecnologia` → `[ TECNOLOGIA ]` | Elimina rótulo abreviado `Tech` conforme D5 |
| 5 | `intel-arc-pro-b65-super-gpu-workstation` | `"Tech"` / `["tecnologia"]` | `tecnologia` → `[ TECNOLOGIA ]` | Elimina rótulo abreviado `Tech` conforme D5 |
| 6 | `gta-vi-vice-city-nova-era` | `"Games"` / `["games"]` | `games` → `[ GAMES ]` | Já alinhado (sem mudança) |
| 7 | `nintendo-switch-2-analise-hardware` | `"Games"` / `["games"]` | `games` → `[ GAMES ]` | Já alinhado (sem mudança) |
| 8 | `path-of-exile-2-versao-1-0-lancamento` | `"Games"` / `["games"]` | `games` → `[ GAMES ]` | Já alinhado (sem mudança) |
| 9 | `review-elden-ring-shadow-of-the-erdtree` | `"Reviews"` / `["reviews"]` | `reviews` → `[ REVIEWS ]` | Já alinhado (sem mudança) |

### Diff previsto para aplicar somente após `G0 aprovado`

```diff
# content/posts/free-fire-daybreak-estreia-mundial-ccxp26.json
-  "category": "Cinema & Séries",
+  "category": "Séries",
   "editorias": ["series"],

# content/posts/duna-parte-dois-epico-ficcao-cientifica.json
-  "category": "Cinema & Séries",
-  "editorias": ["cinema", "series"],
+  "category": "Cinema",
+  "editorias": ["cinema"],

# content/posts/andor-star-wars-para-adultos.json
-  "category": "Cinema & Séries",
-  "editorias": ["cinema", "series"],
+  "category": "Séries",
+  "editorias": ["series"],

# content/posts/apple-vision-pro-computacao-espacial.json
-  "category": "Tech",
+  "category": "Tecnologia",
   "editorias": ["tecnologia"],

# content/posts/intel-arc-pro-b65-super-gpu-workstation.json
-  "category": "Tech",
+  "category": "Tecnologia",
   "editorias": ["tecnologia"],
```

---

## 8. Auditoria das Bibliotecas (Seção 6)

| Biblioteca | Estado atual | Ação recomendada para Fase 1 (após G0) |
|---|---|---|
| `gsap` + `@gsap/react` | **Não instalado** | Instalar na Fase 1 (`~35 kB gz` core + ScrollTrigger; SplitText/Flip carregados sob demanda) e validar peso/INP em `/design-system` |
| `lenis` | **Não instalado** | Instalar na Fase 1 (`~4.5 kB gz`), integrado em provedor único no relógio do GSAP (`SmoothScroll`), testado em `/design-system` |
| `motion` / `framer-motion` | **Não instalado** | **Não instalar** — evitar duas engines de animação; componentes Magic UI que dependerem de `motion` serão reimplementados em CSS/GSAP |
| `shadcn` (`components.json`) / `cmdk` / `lucide-react` / `sonner` | **Não instalado** | Inicializar `components.json` com registry `@magicui` (e `@react-bits` se validado); usar `cmdk` para C04, `sonner` para C14 e `lucide-react` para ícones de UI geral (mantendo ícones pixel 16×16 custom para as 5 editorias) |
| `next-themes` | **Não instalado** | Avaliar na Fase 1: o repo já tem `THEME_SCRIPT` sem FOUC (`0 kB` extra), ou migrar para `next-themes` (`~1.5 kB gz`, `attribute="data-theme"`) conforme C05 |
| `@fontsource/*` (5 pacotes) | **Instalados, 0 usos** | **Remover** em Fase 1 (dependências mortas no `package.json`) |
| `src/components/reactdrops/*` (WebGL) + `src/lib/pixelfx/*` (Canvas) | **Presentes localmente** (`537.4 kB` fonte; `76.6 kB gz` chunks) | **Remover** em Fase 1/2 conforme D2 e Seção 10 ("Sem WebGL em páginas de conteúdo" + elimina `PAGE_HUNG` no desktop) — confirmar na Pergunta Pendente #3 |

---

## 9. Mapa de Conteúdo → Blocos de Mídia e Credibilidade (Seção 9)

Hoje todas as 9 matérias armazenam o texto principal em `contentHtml` (HTML sanitizado) e nenhuma usa ainda o campo opcional `blocks?: BodyBlock[]` já declarado em `PostSchema` (`src/lib/content.ts`).

### 9.1 Componentes de credibilidade (Seção 9.2)

| Componente alvo | Estado no repo | Lacuna a implementar (Fase 4) |
|---|---|---|
| `<Fonte n={1} />` (citação inline + popover) | **Não existe** | Criar componente inline com popover acessível (foco/hover: título, veículo, data, link) |
| Bloco "Fontes" + `citation` no JSON-LD | **Parcial** (`SourcesBox.tsx` existe com selo Primária/Secundária) | Adicionar campo `accessedAt` (data de acesso) em `SourceSchema` e alimentar `citation` no JSON-LD `NewsArticle` |
| `<Contexto title="…">` ("Entenda o contexto") | **Não existe** | Criar bloco expansível sem CLS (`<details>` ou `grid-template-rows: 0fr → 1fr`) |
| `<Correcao data="…">` + Histórico de atualizações | **Parcial** (`CorrectionNotice.tsx` existe) | Evoluir para histórico colapsável no fim da matéria (`o que mudou e quando`) + badge "atualizado em" no byline |
| `<Ficha>` (ficha técnica de game/filme/hardware) | **Não existe** | Criar schema Zod + componente `<Ficha>` (plataforma, desenvolvedora/estúdio, lançamento, preço, classificação) |
| `<Placar>` (medidor da review) | **Parcial** (`ReviewScore.tsx` existe com 10 blocos) | Alinhar para **20 blocos** (`role="meter"`, `steps()`, sem `PixelBurst` canvas) e nota em destaque conforme C09/protótipo v2 |

### 9.2 Blocos de mídia rica (Seção 9.3)

| Bloco alvo | Estado atual (`BodyBlockSchema` / `BodyBlocks.tsx`) | Lacuna a implementar (Fase 4) |
|---|---|---|
| `Figure` | **Parcial** (`type: 'image'`, já exige `alt`, `caption`, `credit`) | Adicionar proporção explícita, `blurDataURL`/dither e quebra opcional para 8/12 colunas |
| `Gallery` | **Parcial** (`Gallery.tsx` com prev/next) | Adicionar grade de miniaturas + lightbox modal acessível (focus trap, `Esc`, setas) |
| `Video` | **Parcial** (`VideoPlayer.tsx` HTML5 `<video>`, `preload="metadata"`, legendas VTT, transcrição) | Unificar suporte a YouTube facade (`youtube-nocookie.com` só no clique) |
| `HeroVideo` | **Não existe** | Criar modal de vídeo (base Magic UI `Hero Video Dialog` sem `motion`) |
| `GifLoop` | **Parcial** (`LoopClip.tsx` MP4/WebM mudo com `poster` e reduced-motion) | Adicionar pausa automática fora da viewport (`IntersectionObserver`) + script `scripts/gif-to-video.sh` (ffmpeg) |
| `Embed` | **Parcial** (`EmbedFacade.tsx` com consentimento e allowlist YouTube/Vimeo) | Expandir placeholder de consentimento para posts de terceiros (X/Bluesky/iframe) com proporção reservada |
| `PullQuote` | **Parcial** (`type: 'quote'` simples) | Refinar estilo editorial com régua e aspas tipográficas |
| `Comparador` | **Não existe** | Criar slider antes/depois acessível por teclado (`role="slider"`, setas) |
| `Spoiler` | **Parcial** (`type: 'spoiler'` via `<details>`) | Evoluir para texto borrado revelável no clique/Enter com `aria-expanded` |
| `Timeline` | **Não existe** | Criar schema Zod + linha do tempo vertical com marcos |

---

## 10. Evidências Visuais (Baseline Fase 0) e Decisões / Contradições para o Gate G0

- **Screenshots capturados (32 arquivos):** `docs/redesign/shots/fase-0/` cobrindo `home` e `materia` × `375 / 768 / 1280 / 1536 px` × `light / dark` × `motion-normal / motion-reduced`.
- **Decisões já consolidadas pelo `ADENDO-01.md`:** D2 (DNA jornal + pixel; sem botânica), D3 (manter acento `#B3361A`/`#E8683F` do repo), D5 (5 editorias únicas; sem `CINEMA & SÉRIES`/`TECH`), D6 (dedup global na home), D7 (sem "Edição nº N"), D8 (easter egg 8-bit por último, P3), D11 (curadoria manual), D12 ("Em Alta" fundido em "Na edição" com numerais `01–03`), D13 (efeitos validados em `/design-system`).
- **Contradições entre o ADENDO-01 e o estado real do repositório (exigem confirmação antes de `G0 aprovado`):**
  1. **D1 (Marca):** o repositório atual já foi renomeado para **`Éter Geek`** (`eter-geek.vercel.app`, `redacao@etergeek.com.br`, monograma `É`, 32 arquivos). Confirmar se devemos **reverter tudo para `Aether Geek`** (`aether-geek.vercel.app` / `@aethergeek.com.br`) conforme D1 do Adendo ou manter `Éter Geek` em `brand.*`.
  2. **D9 ("Salvar matéria"):** `/salvos` + `SaveButton` já estão implementados e testados em produção. Preservar (Regra 3) ou ocultar/remover até P3?
  3. **Efeitos WebGL/Canvas do commit `0eb64a4`:** remover `GlassSlabMastheadLogo`, `EditorialChromaticCta`, `NewsletterTopographicBg` (`reactdrops`) e `PixelBurst` (`pixelfx`) na Fase 1/2 para cumprir D2, Seção 10 ("Sem WebGL") e eliminar o `PAGE_HUNG` do Lighthouse?
  4. **D4 (Fontes):** o repo hoje carrega 4 famílias (`Newsreader`, `Source Serif 4`, `Geist`, `Geist Mono`) somando `437–581 kB` no mobile e **não tem fonte pixel** carregada. Confirmar se reduzimos o peso tipográfico (ex.: `Newsreader` para display + corpo ou manter `Source Serif 4`) e se adicionamos `Pixelify Sans` (`preload: false`) para os numerais `01–03` e nota `9,5 /10` do protótipo v2.
  5. **D10 (View Transitions):** `@view-transition { navigation: auto; }` já existe em `src/app/globals.css`. Remover agora (seguindo D10) ou manter?
  6. **Recursos existentes fora do protótipo v2 (i18n EN/ES + `/cookies` + `AdSlot`):** manter o seletor PT/EN/ES e a env var `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (além da rota `/cookies` e `public/ads.txt`), ou simplificar para PT-BR exclusivo e flag `NEXT_PUBLIC_ADS=on`?
  7. **Skeletons permanentes em "Últimas matérias" (protótipo v2):** com 9 matérias e dedup (8 usadas acima), resta 1 card real. Devemos exibir apenas o card real (sem skeletons falsos/permanentes para não prejudicar a11y/UX) em vez de 2 skeletons estáticos?
