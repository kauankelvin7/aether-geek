# Relatório de Implementação — Aether Geek · Nova Identidade (Direção A v1.0)

**Data:** 5 de dezembro de 2026  
**Direção:** Direção A — Jornal puro, pixel só nos acentos  
**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Aether DS · Vitest · Playwright + `axe-core`

---

## 1. Resumo Executivo

O Aether Geek foi reconstruído como um jornal digital de cultura pop e tecnologia, com hierarquia tipográfica serifada, filetes finos de 1 px (sem sombras e sem `border-radius`), paleta **Papel** (claro) e **CRT** (noite), e elementos 2D/pixel restritos a acentos precisos: monograma 7×7, kickers curtos, medidor de nota de review, iconografia `24×24`, sprites `16×16`/`32×32` em estados vazios/erro/newsletter e microinterações em passos.

Todas as integrações do fluxo editorial **Muse (Atlas)** (`content/posts/*.json`, `/api/muse/*`, `scripts/muse-cli.mjs`) foram mantidas 100% compatíveis e estendidas com curadoria de capa (`content/home-layout.json`), suporte a correções, tipos de fonte (`primary`/`secondary`), regra de datação (`published`/`updated`/`revisited`) e blocos estruturados de mídia.

---

## 2. O que foi entregue por fase

### Fase 0 — Fundamentos, Auditoria e CI
- Auditoria do repositório, preservação dos 9 posts publicados e do contrato do Muse.
- Configuração de testes unitários com **Vitest** (`vitest.config.mts`) e pipeline CI em `.github/workflows/ci.yml` (`typecheck`, `test:unit`, `muse review`, `build`, `test:e2e` com `axe-core`).
- Segurança endurecida em `next.config.ts` (CSP restritiva, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, formatos AVIF + WebP).

### Fase 1 — Design System "Aether DS" e Identidade Visual
- **Tokens em 3 camadas:** `src/design-system/tokens.css`, `src/design-system/tokens.ts` e `design-tokens.json`.
  - Paleta **Papel**: `#F6F2E8`, tinta `#14141A`, secundários `#3A3A40` / `#595962`, filete `#B9B3A2`, brasa `#B3361A`.
  - Paleta **CRT (Noite)**: `#101014`, tinta `#EDE8DC`, secundários `#C9C4B8` / `#9C978D`, filete `#3A3A42`, brasa clara `#E8683F`.
  - Todos os pares de texto e bordas de input foram calibrados e validados em CI para WCAG 2.2 AA (`>= 4.5:1` texto, `>= 3:1` bordas de campo) sobre `--paper` e `--paper-alt`.
- **Logo e Monograma 7×7:** `src/design-system/ui/Monogram.tsx` (exato do Apêndice A, `shape-rendering="crispEdges"`, múltiplos inteiros `16/24/32/48/56 px`, variantes `horizontal`, `stacked`, `monogram`, `mono` e `inverted`) + novo `public/favicon.svg`.
- **Tipografia self-hosted (zero Google Fonts em runtime):** Playfair Display (700/900), Source Serif 4 Variable, Inter Variable, Pixelify Sans (600/700, com `latin-ext` validado para `ç, ã, é, õ, Á, É, Ç`) e JetBrains Mono.
- **Iconografia 24×24:** 27 componentes React tipados (`src/design-system/icons/index.tsx`) + sprite SVG (`public/icons-sprite.svg`).
- **Sprites 2D pixelados:** `src/design-system/sprites/PixelSprites.tsx` (`NotFoundSprite`, `EmptySearchSprite`, `ErrorSprite` em 32×32 e `NewsletterCoinSprite` de 8 quadros em CSS `steps(7, end)`).
- **Primitivos de UI e Skeletons:** `Button`, `Input`, `Kicker`, `Rule`, `Skeleton` (brilho em `steps(8)` 1,4s + `useDelayedLoading`), `EmptyState`, `ErrorState`, `SectionErrorBoundary`, `Toast` e `src/components/skeletons/index.tsx`.

### Fase 2 — Seleção Inteligente de Idioma (i18n), Preferências e Conformidade Legal BR
- **Idioma inteligente (`src/lib/i18n/`):** detecta automaticamente o idioma do sistema operacional/navegador (`pt-BR`, `en`, `es`) antes da pintura inicial e permite alternação manual persistida em `localStorage` no painel **Preferências** (`src/components/layout/PreferencesModal.tsx`), sem gravar cookies de rastreamento.
- **Preferências unificadas:** idioma (`Automático` / `PT` / `EN` / `ES`), aparência (`Automático` / `Papel` / `CRT`), pausa persistente do ticker e consentimento de embeds externos sob demanda.
- **Adequação à legislação brasileira:**
  - `/privacidade`: LGPD (Lei nº 13.709/2018 — minimização, consentimento Art. 7º I, direitos do titular Art. 18, prazo Art. 19, identificação do Encarregado/DPO Art. 41, zero rastreadores de terceiros) + acesso direto às preferências.
  - `/termos`: Marco Civil da Internet (Lei nº 12.965/2014), Lei de Direitos Autorais (Lei nº 9.610/1998, Art. 46), CDC (Lei nº 8.078/1990, Art. 36) / CONAR e transparência tributária/fiscal para futuras parcerias comerciais (CNPJ/NFS-e).
  - `/acessibilidade`: Declaração de conformidade WCAG 2.2 AA e LBI (Lei nº 13.146/2015, Art. 63).
  - `/equipe`: Transparência explícita de autoria (edição humana + apoio do Atlas/Muse).
  - `/correcoes`: Registro público e datado de correções editoriais.

### Fase 3 — Header em 3 Camadas, Navegação, Busca e Rodapé
- `MastheadHeader`: barra utilitária com data localizada e nº da edição, masthead centralizado com filete duplo, barra de editorias + disclosure "Mais", e barra compacta sticky de 56 px animando apenas `transform` e `opacity`.
- `MobileDrawer`, `CommandSearch` (`Ctrl/⌘+K`, agrupado por editoria, WAI-ARIA `combobox`/`listbox`) e `PreferencesModal` montados via portal com `useDialogAccessibility` (focus trap, `Esc`, `inert` em todo `#app-shell` e restauração de foco).
- `EmPautaTicker` com pausa persistente, alvo de toque >= 28 px e lista não duplicada sob `prefers-reduced-motion: reduce`.
- `Footer` em 4 colunas com módulo de newsletter (double opt-in + moeda pixelada), links legais, acessibilidade, mapa do site e assinatura ASCII discreta.
- Página dedicada `/busca` com resultados agrupados por editoria.

### Fase 4 — Capa de Densidade Variável, Matéria, Mídia e APIs
- `buildHomeEdition` (`src/lib/cms/home-layout.ts`) com modos **Rica** (>= 12), **Média** (6–11) e **Enxuta** (< 6), curadoria via `content/home-layout.json` e deduplicação estrita por ID no servidor.
- `HomeLayout` com filetes verticais, `SectionErrorBoundary` + `Suspense`, `TrendingRail`, `ReviewSpotlight`, `ServiceModules` e `LatestGrid`.
- Matéria (`/materia/[slug]`): `ReadingProgress` (2 px em brasa via `animation-timeline: scroll()` + fallback JS), `Byline` + `ShareMenu`, `ReviewScore` (`role="meter"`, 10 segmentos, animação em passos uma única vez), `ProsCons`, `CorrectionNotice`, `SourcesBox`, `BodyBlocks` (13 tipos de bloco) e JSON-LD (`NewsArticle` / `Review` com tipo de obra dinâmico e escape seguro de `<`).
- Mídia (`src/components/media/`): `VideoPlayer`, `LoopClip` (GIF-como-vídeo respeitando `reduced-motion`), `Gallery` e `EmbedFacade` (`youtube-nocookie.com` / `player.vimeo.com` sob clique + reação ao vivo ao painel de preferências).
- Rotas de SEO e API: `/api/og` (OG dinâmica com monograma 7×7), `/editoria/[slug]/rss.xml`, `/news-sitemap.xml`, `/api/revalidate` (limpeza de cache em memória + validação Zod + `revalidateTag`/`revalidatePath` + comparação SHA-256 em tempo constante), `/api/newsletter` (Zod + honeypot + rate limit com limpeza automática de buckets) e `/api/muse/posts` (validação de slug contra path traversal + limpeza de cache).

---

## 3. Evidências de Verificação e Revisão Independente

Uma revisão independente somente leitura auditou o diff e levantou achados de segurança (sanitizador HTML por regex, escape de JSON-LD, path traversal em `PATCH /api/muse/posts`, `safeEqual` por comprimento), contraste WCAG 2.2 AA (`--ink-3` sobre `--paper-alt` e bordas de `Input`), focus traps de modais, visibilidade sem JS e limpeza de cache em `/api/revalidate`. Todos os achados bloqueantes e médios foram corrigidos (incluindo migração para `sanitize-html`) e revalidados:

| Verificação | Comando | Resultado |
| --- | --- | --- |
| TypeScript estrito | `npm run typecheck` | Exit 0 (0 erros) |
| Testes unitários (contraste, dedupe, i18n, XSS, rate limit, cache) | `npm run test:unit` | **18/18 aprovados** |
| Auditoria editorial Muse | `npm run muse -- review` | **9/9 posts válidos** |
| Build de produção Next.js 15 | `npm run build` | **34 páginas geradas**, First Load JS da home **131 kB** (orçamento <= 150 kB) |
| E2E + `axe-core` WCAG 2.2 AA (1440px, 768px, 390px, 320px) | `npm run test:e2e` | **36/36 aprovados** (0 violações axe, 0 erros de console, 0 overflow) |

---

## 4. Próximos Passos Opcionais (fora do escopo de código local)

1. Conectar o provedor de e-mail transacional escolhido (ex.: Resend, Postmark ou Buttondown) em `src/app/api/newsletter/route.ts` para disparar o e-mail real de double opt-in.
2. Caso o volume de vídeo editorial cresça, conectar Mux ou Cloudflare Stream nos blocos `video` e `loop` (os componentes `VideoPlayer` e `LoopClip` já consomem URLs HLS/MP4, poster, WebVTT e transcrição).
3. Caso o acervo ultrapasse centenas de matérias, evoluir a busca para índice estático Pagefind ou Meilisearch mantendo a interface de `CommandSearch` e `/busca`.
