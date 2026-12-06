# DESIGN.md — Aether DS (Direção A: Jornal Puro, Pixel só nos Acentos, v1.0)

Governança de design do Aether Geek implementada como fonte única em `src/design-system/tokens.css`, espelhada em TypeScript (`src/design-system/tokens.ts`), JSON (`design-tokens.json`) e Tailwind (`tailwind.config.ts`).

## 1. Direção Editorial e Princípios

O Aether Geek opera como um **jornal digital de referência** — hierarquia tipográfica serifada, filetes finos de 1 px em vez de caixas com sombra, zero `border-radius`, densidade controlada e confiança visível. A identidade 2D e de games aparece como assinatura contida em acentos precisos:

1. **Informação primeiro:** pixel nunca atrapalha a leitura.
2. **Pixel como assinatura:** no máximo 3 pontos de acento por tela (monograma, kickers/notas, ícones/sprites de estado).
3. **Movimento com função:** apenas `transform` e `opacity`, em duas famílias — suave (`ease-out`, 200–320 ms) e em passos (`steps(n)`).
4. **Zero layout shift:** `aspect-ratio` explícito, fontes self-hosted sem Google Fonts em runtime e skeletons proporcionais.
5. **Confiança visível:** caixa de fontes primárias/complementares, assinatura com transparência de autoria (`/equipe`), regra de data e registro público de correções (`/correcoes`).
6. **Curadoria editorial:** capa com 3 modos automáticos de densidade (`Rica`, `Média`, `Enxuta`) e deduplicação estrita por ID no servidor.

## 2. Identidade Visual

### 2.1 Logo e Monograma 7×7
- Monograma `A` em grade 7×7 (`src/design-system/ui/Monogram.tsx`, `public/favicon.svg`) com faísca em brasa no canto superior direito (`x=6, y=0`), `shape-rendering="crispEdges"` e tamanhos em múltiplos inteiros (`16, 24, 32, 48, 56 px`).
- Wordmark **Aether Geek** em **Playfair Display 900**.
- Variantes disponíveis em `BrandLogo`: `horizontal`, `stacked`, `monogram`, `mono` e `inverted`.

### 2.2 Paleta (Papel & Noite CRT) — Contrastes validados em CI

| Token | Papel (Claro) | CRT (Noite) | Uso |
| --- | --- | --- | --- |
| `--paper` | `#F6F2E8` | `#101014` | Fundo principal |
| `--paper-alt` | `#EDE7D8` | `#18181F` | Módulos de serviço, fontes, newsletter |
| `--ink` | `#14141A` | `#EDE8DC` | Texto principal |
| `--ink-2` | `#3A3A40` | `#C9C4B8` | Subtítulos e resumos |
| `--ink-3` | `#595962` | `#9C978D` | Metadados, legendas e bordas de input (>= 4.5:1 sobre `--paper` e `--paper-alt`) |
| `--rule` | `#B9B3A2` | `#3A3A42` | Filetes finos de 1 px |
| `--ember` | `#B3361A` | `#E8683F` | Acento único (kickers, foco, ativo — máx. 1 por bloco) |
| `--moss` | `#1F6B4B` | `#5CC999` | Prós de review e confirmações |

O tema segue `prefers-color-scheme` automaticamente e permite alternação manual persistida em `localStorage` (`aether-theme`) antes da primeira pintura.

### 2.3 Iconografia e Sprites 2D
- **Iconografia (`src/design-system/icons/`, `public/icons-sprite.svg`):** 27 ícones React tipados em grade `24×24`, traço de 2 px alinhado à grade, `crispEdges` e `currentColor` (5 editorias + mídia + navegação + editorial + preferências).
- **Sprites pixel (`src/design-system/sprites/PixelSprites.tsx`):** `NotFoundSprite` (32×32), `EmptySearchSprite` (32×32), `ErrorSprite` (32×32) e `NewsletterCoinSprite` (16×16 × 8 quadros animados uma única vez via `steps(7, end)` na confirmação da newsletter).
- **Imagens editoriais:** exibidas em cor natural com placeholder LQIP em dither pixelado de 2 cores (`.dither-lqip`) e fallback automático (`EditorialCoverArt`).

## 3. Tipografia (100% self-hosted, zero requisições externas)

- **Display:** Playfair Display (700, 900) — masthead e manchetes.
- **Texto longo:** Source Serif 4 Variable — corpo de matéria em 18–20 px, `line-height: 1.65`, medida de 66 ch.
- **UI:** Inter Variable — navegação, formulários e controles.
- **Pixel:** Pixelify Sans (600, 700, `latin` + `latin-ext`) — mínimo 12 px, apenas em kickers, notas de review e número de edição, com suporte verificado a acentuação em português (`ç, ã, é, õ, Á, É, Ç`).
- **Mono:** JetBrains Mono (400, 700) — datas, atalhos, contadores e assinatura ASCII.

## 4. Layout, Densidade e Movimento

- Grid de 12 colunas, container máximo `1248px`, gutter `24px`, breakpoints em `600px`, `900px` e `1200px`, zero sombras, zero `border-radius`, foco de `2px solid var(--ember)` com offset de `2px`.
- **Modos de densidade (`src/lib/cms/home-layout.ts`):** `Rica` (>= 12 matérias), `Média` (6–11 matérias) e `Enxuta` (< 6 matérias), com deduplicação estrita por ID no servidor.
- **Movimento (`src/app/globals.css`):** sublinhado crescente da esquerda em manchetes, zoom máximo `1.02` em mídia (desativado em touch), barra compacta sticky de 56 px via `transform`/`opacity`, `ReviewScore` animado segmento a segmento uma única vez, barra de progresso de leitura `2px` em brasa (`animation-timeline: scroll()` + fallback JS), View Transitions progressivas, shimmer em passos (`steps(8)`) em skeletons e respeito integral a `prefers-reduced-motion: reduce`.
