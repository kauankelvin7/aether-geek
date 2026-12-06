# Relatório de Implementação — Redesign "Edição Diária" do Aether Geek

> **Branch de desenvolvimento:** `redesign/edicao-diaria` (integrada em `main`)  
> **Data de conclusão:** 06/12/2026  
> **Documentos complementares:** [`PROMPT.md`](./PROMPT.md) · [`ADENDO-01.md`](./ADENDO-01.md) · [`AUDIT.md`](./AUDIT.md) · [`DEPENDENCIES.md`](./DEPENDENCIES.md) · [`CONTENT-BLOCKS.md`](./CONTENT-BLOCKS.md)

---

## 1. Conceito Criativo Aplicado

**"Edição Diária com alma de cartucho"** — o Aether Geek foi redesenhado como um jornal digital de primeira linha onde a grade tipográfica e as réguas finas conduzem a leitura, enquanto a herança 8/16-bit aparece de forma cirúrgica em **tramas Bayer 4×4 (dither)**, **kickers entre colchetes (`[ GAMES ]`) com cursor `█` no hover**, **numerais pixel (`01–03`, `9,5 /10`)**, **medidores em 20 blocos (`steps()`)**, **ícones pixel 16×16 próprios das 5 editorias** e o **wordmark ASCII `AETHER GEEK`** no rodapé.

Todo o código WebGL (`reactdrops`) e canvas de faíscas (`pixelfx`) da fase anterior foi removido por violar D2 e a Seção 10 ("Sem WebGL em páginas de conteúdo") e por provocar `PAGE_HUNG` no Lighthouse Desktop.

---

## 2. Tokens Finais (Antes × Depois)

Todos os tokens de cor preservados do repositório foram mantidos intactos (Regra 4), adicionando apenas lacunas semânticas da Seção 5 e o suporte em duas camadas a movimento reduzido:

| Token | Antes (`0eb64a4`) | Depois (`Edição Diária`) | Contraste WCAG (Claro / Escuro) |
|---|---|---|---|
| `--surface-paper` (`--paper`) | `#F9F7F2` / `#101014` | **Preservado** `#F9F7F2` / `#101014` | — |
| `--paper-raised` | *(não existia)* | `#FBF9F3` / `#17171C` | — |
| `--paper-sunk` | *(não existia)* | `#E8E2D5` / `#0A0A0D` | — |
| `--ink` / `--ink-2` / `--ink-3` | `#14141A` · `#3A3A40` · `#595962` (claro) / `#EDE8DC` · `#C9C4B8` · `#9C978D` (escuro) | **Preservados** | `17.13:1` · `10.55:1` · `6.47:1` (claro) / `15.53:1` · `10.91:1` · `6.53:1` (escuro) |
| `--accent-editorial` (`--ember`) | `#B3361A` / `#E8683F` | **Preservado** `#B3361A` / `#E8683F` | `5.67:1` / `5.86:1` (AA) |
| `--phosphor` | *(não existia)* | `#B3361A` (claro) / `#7CFFB2` (escuro, só acentos pixel) | `5.67:1` / `15.19:1` |
| `--newsletter-bg` / `--newsletter-accent` | *(não existia)* | `#14141A` / `#E8683F` (claro) · `#0A0A0D` / `#E8683F` (escuro) | `5.86:1` (AA) |
| `--highlight` | *(não existia)* | `rgba(214,184,92,0.28)` / `rgba(214,184,92,0.20)` | Marca-texto curto em `<Contexto>` |
| Tipografia | `Newsreader` (var+opsz) + `Source Serif 4` (var+opsz) + `Geist` + `Geist Mono` (**437–581 kB**) | `Newsreader` (400/600/700 normal+italic, display + corpo) + `Geist` + `Geist Mono` + `Pixelify Sans` (`preload: false`) (**193,6 kB**, **−56% a −67%**) | — |
| Movimento reduzido | Apenas `@media (prefers-reduced-motion: reduce)` | **2 camadas:** sistema + toggle manual `data-motion="reduced"` no rodapé | — |

---

## 3. Mapa de Componentes e Origem

| Código / Módulo | Arquivo | Origem | Função |
|---|---|---|---|
| **Marca & Taxonomia** | `src/lib/brand.ts`, `src/lib/editorias.ts` | Custom | Constante única `BRAND.*` (D1) e mapa único `EDITORIA_MAP` `slug → label` (D5) |
| **SmoothScroll** | `src/components/layout/SmoothScroll.tsx` | **Lenis + GSAP ScrollTrigger** | Scroll suave global desktop (preserva 120Hz nativo em touch/coarse); respeita 2 camadas de reduced-motion |
| **C01 Nameplate** | `src/components/layout/MastheadBrand.tsx` | Custom + **GSAP SplitText** | Wordmark `AETHER GEEK` composto na 1ª visita da sessão (`sessionStorage`, desktop), estático nas demais |
| **C02 Teletipo** | `src/components/layout/EmPautaTicker.tsx` | Custom CSS Marquee + `lenis.velocity` | Faixa `EM PAUTA` no topo com `[ EDITORIA ] manchete ▪`, pausa WCAG 2.2.2 (`44×44px`) e modulação de velocidade |
| **C03 Header & Drawer** | `MastheadHeader.tsx`, `MobileDrawer.tsx` | Custom + Lucide + Portal | Dateline sem nº de edição (D7), nav mono com sublinhado deslizante, header compacto sticky (`52px`), drawer acessível |
| **C04 Paleta `Ctrl+K`** | `src/components/layout/CommandSearch.tsx` | **`cmdk`** + Portal + Focus Trap | Grupos Recentes (`localStorage`), Matérias, Editorias e Ações (tema, movimento, newsletter, salvos) |
| **C05 Tema** | `ThemeProvider.tsx`, `ThemeToggle.tsx` | **`next-themes`** + View Transitions API | `data-theme` sem FOUC, transição suave de tema com fallback instantâneo |
| **C06 / C07 / C11** | `HomeLayout.tsx`, `StoryCard.tsx` | Custom | Capa 8/4 com `Fontes ▸`, "▸ Na edição" `01–03` (D12), "▸ Destaques" 3 colunas, cards editoriais |
| **C09 Placar 20 blocos** | `ReviewScore.tsx`, `ReviewSpotlight.tsx` | Custom (`steps()` + `role="meter"`) | Nota em `Pixelify Sans`, contagem em passos + medidor acessível de 20 blocos CSS |
| **C10 Últimas** | `src/components/LatestGrid.tsx` | Custom | Abas de texto com contagem, sync em `?editoria=`, contador de dedup (`9 matérias · 8 já exibidas acima`), "Carregar mais" |
| **C12 Newsletter** | `src/components/NewsletterForm.tsx` | Custom | Bloco escuro de largura total, LGPD, honeypot, estados inline + barra de 20 blocos no sucesso |
| **C13 Rodapé** | `src/components/Footer.tsx` | Custom + Lenis | Wordmark ASCII `AETHER GEEK`, 4 colunas, toggle `Movimento: Normal / Reduzido`, `Voltar ao topo` |
| **C14 Toast** | `src/design-system/ui/Toast.tsx` | **`sonner`** | Notificações breves (copiar link, salvar, cookies, modo 8-bit) |
| **C15 LGPD** | `src/components/privacy/CookieBanner.tsx` | Custom | Cartão compacto no canto inferior direito (`Consent Mode v2` default denied) |
| **C16 AdSlot** | `src/components/ads/AdSlot.tsx` | Custom | Desligado por padrão (`NEXT_PUBLIC_ADS=on` ou `NEXT_PUBLIC_ADSENSE_CLIENT_ID`), CLS = 0 |
| **C18 Erros / OG** | `not-found.tsx`, `error.tsx`, `api/og/route.tsx` | Custom / `next/og` | `[ 404 ] Matéria não encontrada` com busca, retry de erro e OG dinâmico com barra de 20 blocos |
| **Credibilidade (9.2)** | `CredibilityBlocks.tsx`, `SourcesBox.tsx`, `CorrectionNotice.tsx`, `ReadingProgress.tsx` | Custom | `<Fonte n={1} />` popover, `<Contexto>`, `<Ficha>`, bloco Fontes + `citation` JSON-LD, histórico colapsável, barra de leitura em 20 blocos |
| **Mídia Rica (9.3)** | `BodyBlocks.tsx`, `Gallery.tsx`, `VideoPlayer.tsx`, `HeroVideoDialog.tsx`, `LoopClip.tsx`, `EmbedFacade.tsx`, `ImageComparator.tsx`, `EditorialTimeline.tsx` | Custom + Portal | 10 blocos validados via `BodyBlockSchema` (Zod exige `alt` e `credit`), lightbox acessível, YouTube facade, comparador por teclado, `scripts/gif-to-video.sh` |
| **Brand & Design System** | `/design-system`, `public/brand/*`, `EditoriaPixelIcons.tsx`, `EasterEgg8Bit.tsx` | Custom SVG `16×16` | Rota interna `noindex` com laboratório de efeitos, logos claro/escuro, 5 ícones pixel e Konami 8-bit (30s) |

---

## 4. Os 5 Momentos Assinatura (Onde Vivem)

1. **A — Nameplate composto:** `src/components/layout/MastheadBrand.tsx` (GSAP `SplitText` em `steps(6)`, apenas na 1ª visita da sessão em desktop; estático nas demais e em reduced-motion).
2. **B — Capa que resolve:** `src/components/editorial/StoryCard.tsx` + `.cover-dither-resolve` em `globals.css` (overlay CSS Bayer 4×4 que resolve em `540ms`; o `<img>` LCP fica visível desde o 1º frame).
3. **C — Teletipo vivo:** `src/components/layout/EmPautaTicker.tsx` (CSS Marquee + `playbackRate` suavizado por `lenis.velocity`; pausável no clique, hover, foco e reduced-motion).
4. **D — Placar da Review:** `src/components/editorial/ReviewScore.tsx` (nota conta de 0 a `9,5` em passos + 20 blocos CSS preenchem em `steps()` ao entrar na viewport).
5. **E — Barra de leitura em blocos:** `src/components/layout/ReadingProgress.tsx` (20 segmentos fixos no topo das matérias sincronizados ao scroll/Lenis).
- **Easter egg (D8):** `src/components/EasterEgg8Bit.tsx` (código Konami ativa `data-easter-egg="8bit"` por 30s).

---

## 5. Performance e Acessibilidade (Antes × Depois)

Medições reais sobre build de produção (`next start`, Lighthouse 12 + `@axe-core/playwright` WCAG 2.2 AA + análise `.next/` gzip):

| Rota / Perfil | Métrica | Antes (Fase 0 — `0eb64a4`) | Depois (Fase 6 — `Edição Diária`) | Ganho / Status |
|---|---|---:|---:|---|
| **Home — Desktop** | Performance | **ERR (`PAGE_HUNG`)** | **99** | Travamento WebGL eliminado |
| **Home — Desktop** | LCP / TBT / CLS | — | **0,9 s** · **10 ms** · **0,011** | Meta superada |
| **Home — Desktop** | A11y / BP / SEO | — | **100 / 100 / 100** | Máximo |
| **Home — Mobile** | Performance | **35** | **79** | **+44 pontos** (mais que dobrou) |
| **Home — Mobile** | LCP / TBT / CLS | 9,4 s · 6.350 ms · 0,011 | **4,1 s** · **240 ms** · **0** | TBT **−96%**, CLS zerado |
| **Home — Mobile** | Fontes / Transfer | 437,0 kB / 811,4 kB | **193,6 kB** / **569,0 kB** | Fontes **−56%**, Total **−30%** |
| **Home — Mobile** | A11y / BP / SEO | 100 / 100 / 100 | **100 / 100 / 100** | Máximo |
| **Matéria — Desktop** | Performance | **54** | **97** | **+43 pontos** |
| **Matéria — Desktop** | LCP / TBT / CLS | 1,5 s · **17.600 ms** · 0,012 | **1,0 s** · **0 ms** · 0,088 | TBT **17.600 ms → 0 ms** |
| **Matéria — Desktop** | A11y / BP / SEO | 100 / 100 / 100 | **100 / 100 / 100** | Máximo |
| **Matéria — Mobile** | Performance | **65** | **83** | **+18 pontos** |
| **Matéria — Mobile** | LCP / TBT / CLS | 6,0 s · 110 ms · 0 | **3,9 s** · **160 ms** · **0** | LCP **−2,1 s**, CLS **0** |
| **Matéria — Mobile** | Fontes / Transfer | 581,5 kB / 926,7 kB | **193,6 kB** / **565,5 kB** | Fontes **−67%**, Total **−39%** |
| **Matéria — Mobile** | A11y / BP / SEO | 100 / 100 / 100 | **100 / 100 / 100** | Máximo |
| **Bundle Home First-Load JS** | `.next/` deduplicado (gz) | `190,4 kB gz` | **`221,4 kB gz`** (`+31,0 kB gz`) | Dentro do orçamento (`+60 kB gz` máx.) |
| **Next.js Route First Load** | `/` (build summary) | — | **`151 kB`** (`/materia`: `159 kB`) | Estável |
| **Axe WCAG 2.2 AA** | Home / Matéria / DS (Claro e Escuro) | 0 violações | **0 violações** (6/6 auditorias) | 100% conforme |
| **Testes automatizados** | Unit (Vitest) + E2E (Playwright) | 54 unit | **56/56 unit + 64/64 E2E** | 100% verde |

---

## 6. Decisões Consolidadas (D1–D13)

| # | Decisão | Aplicação final |
|---|---|---|
| D1 | Marca | `Aether Geek` centralizada em `src/lib/brand.ts` (`aether-geek.vercel.app`, `redacao@aethergeek.com.br`, monograma geométrico `A`, ASCII `AETHER GEEK`). |
| D2 | Identidade | Jornal puro + dither/pixel nos acentos. WebGL (`reactdrops`), canvas de faíscas (`pixelfx`) e botânica removidos. |
| D3 | Acento | Preservados `#B3361A` (claro) e `#E8683F` (escuro), mais `--phosphor: #7CFFB2` exclusivo para acentos pixel no escuro. |
| D4 | Fontes | `Newsreader` (400/600/700, display + corpo), `Geist`, `Geist Mono`, `Pixelify Sans` (`preload: false`). |
| D5 | Taxonomia | 5 editorias únicas em `src/lib/editorias.ts`; reclassificação aplicada nos 5 JSONs sem alterar textos; `CINEMA & SÉRIES` e `TECH` eliminados. |
| D6 | Dedup na home | Dedup global por ID no servidor (`1 + 3 + 3 + 1 + 1 = 9`); teletipo é a única exceção. |
| D7 | "Edição nº N" | Removido do dateline (exibe apenas data por extenso + tagline). |
| D8 | Easter egg 8-bit | Implementado com Konami code (`EasterEgg8Bit.tsx`, 30s, ~0,8 kB). |
| D9 | "Salvar matéria" | Rota `/salvos` e `SaveButton` preservados sem faíscas (Regra 3: não quebrar o que já funciona). |
| D10 | View Transitions entre rotas | `@view-transition` removido de `globals.css`; mantido apenas na troca de tema com fallback instantâneo. |
| D11 | Ranking "Na edição" | Curadoria manual (`content/home-layout.json`). |
| D12 | Fusão de "Em Alta" | "Em Alta" fundido em "▸ Na edição" (`01–03`); bloco separado removido. |
| D13 | Teste de efeitos | Todos os 5 momentos validados no laboratório isolado em `/design-system` (`noindex`). |

---

## 7. Comparação Protótipo v2 × Implementação e Dívidas Conhecidas

- **Aderência ao Protótipo v2 (ADENDO-01 Seção 4):** implementados na ordem exata: (1) Teletipo `EM PAUTA`, (2) Dateline sem nº de edição, (3) Nameplate display + régua dupla, (4) Nav mono sem pílulas + `Buscar Ctrl+K` + tema + `Assinar`, (5) Capa 8/4 com `Fontes ▸` e coluna `▸ Na edição` `01–03`, (6) `▸ Destaques` em 3 colunas com régua vertical e thumb 4:3, (7) `Review da Semana` em `--paper-sunk` com nota pixel e medidor de 20 blocos, (8) `▸ Últimas Matérias` com abas de texto + contador de dedup, (9) Newsletter em bloco escuro, (10) Rodapé com ASCII wordmark, 4 colunas e toggle de movimento.
- **Desvio intencional do Protótipo v2:** em "Últimas matérias", em vez de renderizar 2 skeletons permanentes ao lado do 1 card restante das 9 matérias, exibimos apenas os cards reais (skeletons ficam reservados a estados reais de carregamento para não confundir leitores de tela nem simular carregamento infinito).
- **Dívidas conhecidas / próximos passos opcionais:**
  1. **Lighthouse Mobile Performance (79 na Home / 83 na Matéria em localhost sem CDN):** em produção na Vercel (HTTP/3, Brotli, Edge Cache + otimização de imagem na borda), LCP mobile tende a cair abaixo de 2,5 s; localmente sem CDN, o gargalo remanescente é a conversão síncrona de `/_next/image` + 193 kB de fontes. Como evolução futura, avaliar servir `Newsreader` apenas em `400`/`700` (economizando mais ~45 kB) e converter componentes institucionais/card restantes para Server Components removendo dependência residual de `I18nProvider` no root.
  2. **Provedor real de Newsletter:** `POST /api/newsletter` valida, protege contra bots (honeypot + rate limit) e responde no contrato de double opt-in, restando apenas plugar o provedor de disparo (Resend/Buttondown/ConvertKit) no `TODO` do route handler.
  3. **Migração de matérias antigas para `blocks`:** as 9 matérias atuais usam `contentHtml` sanitizado (100% compatível); novas matérias podem usar os 10 blocos estruturados em `blocks[]` conforme [`CONTENT-BLOCKS.md`](./CONTENT-BLOCKS.md).
- **Evidências visuais salvas:**
  - Baseline Fase 0: `docs/redesign/shots/fase-0/` (32 screenshots)
  - Entrega final Fase 6: `docs/redesign/shots/fase-6/` (34 screenshots: `375 / 768 / 1280 / 1536 px` × claro/escuro × movimento normal/reduzido + `/design-system`)
