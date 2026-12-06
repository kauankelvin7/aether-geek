# Aether Geek — Portal Editorial (Direção A v1.0)

Jornal digital de cultura pop e tecnologia — **contexto, fontes primárias e zero clickbait**. Implementado em **Next.js 15 (App Router) + React 19 + TypeScript estrito + Aether DS + Tailwind CSS**, pronto para deploy na Vercel.

Produção: https://aether-geek.vercel.app

## Comandos principais

```bash
npm install
npm run dev          # servidor local (http://localhost:3000)
npm run typecheck    # verificação estrita TypeScript (tsc --noEmit)
npm run test:unit    # Vitest: contraste WCAG AA, densidade/dedupe, i18n, XSS, rate limit e cache
npm run muse -- review  # auditoria editorial de schema, fontes HTTPS e capas WebP
npm run build        # build de produção (SSG/ISR)
npm run test:e2e     # Playwright + axe-core WCAG 2.2 AA (1440px, 768px, 390px, 320px)
```

## Identidade e Arquitetura (Direção A: Jornal Puro, Pixel só nos Acentos)

- **Design System (`src/design-system/`):** tokens em 3 camadas (`tokens.css`, `tokens.ts`, `design-tokens.json`), paleta Papel (`#F6F2E8`) e CRT (`#101014`), monograma 7×7 (`Monogram.tsx`, `public/favicon.svg`), 27 ícones pixelados `24×24` (`icons/` + `public/icons-sprite.svg`), sprites `16×16`/`32×32` (`sprites/PixelSprites.tsx`) e primitivos acessíveis (`Button`, `Input`, `Kicker`, `Rule`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast`).
- **Header em 3 camadas e Navegação (`src/components/layout/`):** barra utilitária com data localizada e nº da edição, masthead com filete duplo, barra de editorias + disclosure "Mais", barra compacta sticky de 56 px via `transform`/`opacity`, `MobileDrawer` com focus trap e `inert`, `EmPautaTicker` com pausa persistente e `CommandSearch` (`Ctrl/⌘+K`) agrupado por editoria com WAI-ARIA `combobox`/`listbox`.
- **Capa de densidade variável (`src/lib/cms/home-layout.ts` + `content/home-layout.json`):** alterna automaticamente entre **Rica** (>= 12 matérias), **Média** (6–11) e **Enxuta** (< 6), com deduplicação estrita por ID no servidor e módulos de serviço no meio da capa.
- **Domínio, Mídia e Editorial (`src/components/editorial/`, `src/components/media/`):** `StoryCard` (6 variantes), `ReviewScore` com `role="meter"` de 10 segmentos, `SourcesBox` (fontes primárias e complementares), `CorrectionNotice`, `Byline` com regra de data (`published`/`updated`/`revisited`) e `ShareMenu`, `ReadingProgress`, `VideoPlayer`, `LoopClip` (GIF-como-vídeo respeitando `reduced-motion`), `Gallery`, `EmbedFacade` (`youtube-nocookie.com` / Vimeo `dnt=1` sob clique) e `BodyBlocks` (13 tipos de bloco).
- **Seleção inteligente de idioma (`src/lib/i18n/`):** detecta automaticamente o idioma do sistema (`pt-BR`, `en`, `es`) e permite alternação persistente nas Preferências do site (`PreferencesModal`), sem uso de cookies de rastreamento.
- **SEO, Cache e Segurança:**
  - `/sitemap.xml`, `/news-sitemap.xml`, `/robots.txt`, `/rss.xml`, `/editoria/[slug]/rss.xml` e imagem OG dinâmica em `/api/og`.
  - Revalidação ISR por tags e paths em `POST /api/revalidate` (com limpeza do cache em memória e autenticação em tempo constante via SHA-256).
  - Sanitização por allowlist (`sanitize-html`), escape seguro de JSON-LD, CSP restritiva em `next.config.ts`, honeypot + rate limit em `/api/newsletter`.
- **Conformidade legal Brasil:** páginas completas e atualizadas para **LGPD** (Lei nº 13.709/2018 — `/privacidade` + painel de preferências), **Marco Civil da Internet** (Lei nº 12.965/2014), **CDC / CONAR** e transparência fiscal (`/termos`), **Direitos Autorais** (Lei nº 9.610/1998), **LBI / WCAG 2.2 AA** (`/acessibilidade`), **Equipe e Autoria** (`/equipe`) e **Registro de Correções** (`/correcoes`).

## Estrutura de pastas

- `src/design-system/` — tokens, monograma, ícones pixelados, sprites 2D e primitivos de UI.
- `src/components/layout/` — MastheadHeader, MobileDrawer, CommandSearch, EmPautaTicker, HomeLayout, PreferencesModal, ReadingProgress, Footer.
- `src/components/editorial/` — StoryCard, ReviewScore, ProsCons, SourcesBox, CorrectionNotice, Byline, TrendingRail, ServiceModules, BodyBlocks.
- `src/components/media/` — VideoPlayer, LoopClip, Gallery, EmbedFacade.
- `src/components/skeletons/` — SkeletonStoryCard, SkeletonRail, SkeletonArticle, SkeletonVideo, SkeletonReviewScore, SkeletonSearchResults.
- `src/lib/` — domínio (`domain.ts`), adaptador CMS/capa (`cms/home-layout.ts`, `content.ts`), `i18n/`, `sanitize.ts`, `rate-limit.ts`, `cache.ts`, `muse-auth.ts`.
- `content/posts/*.json` e `content/home-layout.json` — fonte única de conteúdo e curadoria da capa.
- `docs/RELATORIO_IMPLEMENTACAO_DIRECAO_A.md` — relatório detalhado de implementação e evidências.
- `.github/workflows/ci.yml` — pipeline CI completo (typecheck, Vitest, muse review, build, Playwright + axe WCAG 2.2 AA).

## Documentação complementar

- [`DESIGN.md`](DESIGN.md) e [`design-tokens.json`](design-tokens.json) — governança do Aether DS (Direção A v1.0).
- [`MUSE_RULES.md`](MUSE_RULES.md) e [`MUSE_SPEC.md`](MUSE_SPEC.md) — operação editorial do Atlas (Muse).
- [`docs/RELATORIO_IMPLEMENTACAO_DIRECAO_A.md`](docs/RELATORIO_IMPLEMENTACAO_DIRECAO_A.md) — relatório completo da implementação.
