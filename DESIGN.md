# DESIGN.md — Aether Geek · Design System v1.0 Neo-Retrô Editorial

Governança de design do Aether Geek a partir do documento oficial do Kauan ("Design System, UI/UX, SEO e Operação Autônoma do Muse — v1.0") e do protótipo auditado. Os valores executáveis ficam em `design-tokens.json` e em `src/app/globals.css` (espelhados no `tailwind.config.ts`) — este documento explica o porquê. Em caso de divergência, vale o documento oficial v1.0.

## 1. Conceito e regra 80/20

Neo-Retrô Editorial: a sobriedade estrutural de um jornal de referência (NYT / Teoria Geek) com cortes geométricos, molduras de 1px, badges pixelados, divisores finos e detalhes ASCII/anime contidos.

- **80%** da área: respiro, superfície limpa e leitura confortável.
- **20%**: identidade pixel/ASCII/anime — tags de editoria, contadores (Em Alta 01–04), notas e selos de review, divisores e a assinatura ASCII do rodapé. Nunca em parágrafos.

## 2. Tokens semânticos (dois temas)

Nomes oficiais: `--bg-void`, `--bg-panel`, `--bg-panel-alt`, `--border-rule`, `--text-ink`, `--text-muted`, `--text-on-accent`, `--accent-ether`, `--accent-ember`, `--accent-mint`, `--accent-gilt`, `--accent-sky`. No `globals.css` eles são aliases dos nomes curtos do protótipo (`--void`, `--panel`, `--panel2`, `--rule`, `--ink`, `--mute`, `--on`, `--ether`...).

| Token | Claro | Escuro |
| --- | --- | --- |
| `--bg-void` | `#f1f0fb` | `#0d0b1a` |
| `--bg-panel` | `#ffffff` | `#151230` |
| `--bg-panel-alt` | `#e8e6f7` | `#1d1940` |
| `--border-rule` | `#cfcbea` | `#2d2858` |
| `--text-ink` | `#191535` | `#ece7f7` |
| `--text-muted` | `#5b5683` | `#a09ac4` |
| `--text-on-accent` | `#ffffff` | `#0d0b1a` |
| `--accent-ether` | `#5a45e6` | `#9a8aff` |
| `--accent-ember` | `#c9391a` | `#ff6a4d` |
| `--accent-mint` | `#07806a` | `#5ee6c4` |
| `--accent-gilt` | `#8f6200` | `#f4c542` |
| `--accent-sky` | `#0a6fb5` | `#5cc0ff` |

**Tema:** padrão segue `prefers-color-scheme`; a alternância manual no Header grava `localStorage['aether-theme']` e aplica `data-theme` no `<html>` por script inline no `layout.tsx` — sem flash e sem erro de hidratação (`suppressHydrationWarning`).

**Acento por editoria:** Games = ember · Cinema = gilt · Séries = ether · Tecnologia = sky · Reviews = gilt · Anime = mint (reservado, editoria futura). O mapa executável está em `EDITORIAS[].accent` (`src/lib/content.ts`) e `accentVar()`.

## 3. Tipografia (pacotes locais, zero Google Fonts em runtime)

| Papel | Fonte | Uso |
| --- | --- | --- |
| `--font-sans` | Bricolage Grotesque Variable (`@fontsource-variable/bricolage-grotesque`) | Manchetes, subtítulos, resumos e corpo |
| `--font-mono` | JetBrains Mono 400/700 (`@fontsource/jetbrains-mono`) | Datas, tempo de leitura, fontes, metadados, divisores |
| `--font-pixel` | Silkscreen 400/700 (`@fontsource/silkscreen`) | **Só** etiquetas curtas, rankings 01–04, notas e selos |

Fallbacks: `system-ui, sans-serif` · `ui-monospace, monospace` · `monospace`. Títulos fluidos com `clamp()`; corpo do artigo 1.0625rem, `line-height: 1.72`, parágrafos com ≈22px de respiro, coluna de ~65ch (`max-w-reading`).

## 4. Layout responsivo — mobile-first

CSS escrito para telas pequenas primeiro (base 320px–390px) e `min-width` progressivo em 641px, 1024px e 1440px — no `globals.css` e nas classes Tailwind (`sm:`/`lg:`) dos componentes. Nada de layout desktop que "encolhe".

- Container `.wrap`: máx. 1200px, padding horizontal `clamp(16px, 3vw, 28px)` + `safe-area-inset`.
- Ritmo vertical das seções: `clamp(36px, 6vw, 64px)` (36–44px mobile, 48–64px desktop).
- `html { scroll-padding-top: calc(env(safe-area-inset-top) + 118px) }` — âncoras `#review-semana`, `#ultimas` e `#newsletter` nunca ficam sob ticker + header.
- Grids: cards 1 coluna → 2 (≥641px) → 3 (≥1024px); Em Alta 1 → 2 → 4; Review da Semana 1 → 2 colunas (≥1024px); Hero empilhado → assimétrico 2/3 + 1/3 (≥1024px).
- Header mobile: nav de editorias em rolagem horizontal suave abaixo de logo/busca/tema (sem sobreposição); alvos de toque de 36–44px nos controles críticos.
- `overflow-x: clip` no `body`, imagens sempre `aspect-video` + `object-cover`, zero `100vw` vazando.

## 5. Performance — onde pode blur

`backdrop-filter` é caro. Permitido **somente** em: Header (`.glass`), modal de busca (`.glass-panel` + overlay) e badges sobre capas (`.glass-badge`). Cards e listas usam `--bg-panel` sólido com borda de 1px. Metas: LCP ≤ 2,5s, CLS ≤ 0,1, INP ≤ 200ms.

## 6. Componentes-chave

- **Ticker "Em Pauta"**: rótulo pixel ember com ponto piscante, rolagem 70s, **botão de pausar** (`aria-pressed`), pausa em hover/foco e com `prefers-reduced-motion`.
- **Hero**: manchete 16:9 com `priority`, tag pixelada no acento da editoria, coluna lateral com 3 destaques e divisores de 1px.
- **Em Alta**: numeração Silkscreen 01–04 na cor da editoria de cada matéria.
- **Review da Semana**: nota Silkscreen em gilt + **barra visual proporcional** (`ScoreBar`: trilho segmentado + blocos `█/░` em mono), veredito com filete gilt, prós em mint, contras em ember.
- **Cards**: capa 16:9 com moldura de canto pixelado, tag `[ EDITORIA ]`, nota gilt quando há review, metadados em mono e **botão Salvar** funcional (localStorage `aether-saved`, `aria-pressed`, 36px).
- **Busca Ctrl+K**: modal glass, resultados com anúncio `aria-live` da contagem.
- **Newsletter**: feedback em região `aria-live`, honeypot anti-bot, sem mailto.
- **Rodapé**: colunas dinâmicas de editorias com acentos e **assinatura ASCII** discreta em gradiente éter→ember.
- **Fallback de capa**: `EditorialCoverArt` expõe a camada ASCII quando a imagem falha — nunca imagem quebrada, nunca substitui capas reais.

## 7. Acessibilidade

Foco visível nítido (`outline` 2px em éter + offset), `aria-pressed` em salvar/filtros/pausar ticker, `aria-live` em newsletter, busca e contagem de filtro, skip-link, alvos de toque 36–44px e `prefers-reduced-motion` desligando animações e smooth scroll.
