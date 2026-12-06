# PROMPT MESTRE — Redesign "Edição Diária" do Aether Geek

> Coloque este arquivo em `docs/redesign/PROMPT.md` no repositório. Coloque o protótipo antigo em `docs/redesign/prototype.html` (só como referência de layout/interação, **não** de identidade visual).
>
> **Mensagem de arranque (cole no Antigravity):**
> ```
> Leia docs/redesign/PROMPT.md por completo. Execute SOMENTE a Fase 0 (auditoria).
> Não altere código de produção. Gere docs/redesign/AUDIT.md, liste as decisões em
> aberto (seção 12) com sua recomendação e pare no gate G0 aguardando minha resposta.
> ```
> Para cada fase seguinte: `"G0 aprovado com estas decisões: … Execute a Fase 1 e pare no gate G1."`
> Prompt gigante de uma vez só degrada a qualidade; por isso o trabalho é faseado, com gates.

---

## 1. Papel, missão e regras de ouro

Você é um(a) engenheiro(a) front-end sênior com olho de diretor de arte editorial. Sua missão é redesenhar o Aether Geek — portal de cultura pop (games, cinema, séries, tecnologia, reviews) cuja promessa é **"Contexto, fontes primárias e zero clickbait"** — como um jornal digital de primeira linha com alma de cartucho de videogame, e com animação e fluidez de alto nível, **sem sacrificar leitura, performance ou acessibilidade**.

Regras de ouro (violar qualquer uma é falha):

1. **Faseado, com gates.** Pare em cada gate e apresente o resultado. Nunca avance sem aprovação.
2. **O repositório é a fonte de verdade.** Não invente token, rota, dependência, componente ou variável de ambiente: verifique no código. Se algo não existir, diga que não existe.
3. **Não quebre o que funciona:** rotas e slugs (`/`, `/materia/[slug]`, `/editoria/[slug]`, `/sobre`, `/contato`, `/privacidade`, `/termos`, `/rss.xml`), metadados Open Graph/Twitter, imagem de fallback de capa, sitemap, RSS, textos legais (LGPD) e e-mail de contato.
4. **Token existente só muda com aprovação.** Qualquer alteração de cor, fonte ou escala já definida no repo vira item na lista de decisões (seção 12). Nada de mudança silenciosa.
5. **Decisão de produto = pergunte. Decisão técnica = resolva e documente.** O dono do projeto quer participar das decisões de design: apresente opções com trade-offs e uma recomendação, não decida sozinho.
6. **Branch `redesign/edicao-diaria`**, commits pequenos (conventional commits), um tema por commit.
7. **Verificação visual obrigatória** com o browser agent a cada gate: 375 / 768 / 1280 / 1536 px × tema claro/escuro × `prefers-reduced-motion` ligado/desligado. Salve em `docs/redesign/shots/<fase>/`.
8. **Idioma:** UI e microcopy em PT-BR, sóbrias, sem clickbait, sem emoji na interface. Identificadores de código em inglês.
9. **Nada de dependência nova sem justificar** peso (kB gz), uso e alternativa mais leve. Registre em `docs/redesign/DEPENDENCIES.md`.

---

## 2. Produto e contexto

- **Promessa:** contexto, fontes primárias, zero clickbait. Isso precisa ser *visível na interface* (ver seção 9).
- **Voz:** direta, informada, sem exagero. Byline atual: "Por Atlas".
- **Rotas existentes:** ver regra 3. Cinco editorias: `games`, `cinema`, `series`, `tecnologia`, `reviews`.
- **Stack presumida (confirmar na Fase 0):** Next.js (App Router) na Vercel, `next/image`, imagens em `/images/posts/<slug>.webp`.
- **Estruturas já existentes no site (preservar a ideia, melhorar a execução):** faixa "EM PAUTA" (ticker com pausa), busca `Ctrl+K`, alternância de tema, "Destaques", "▸ Em Alta" (ranking 01–03), "Review da Semana" com nota e barra de blocos, "▸ Últimas Matérias" com filtro por editoria e contador, newsletter com consentimento LGPD, rodapé com wordmark em ASCII, link "Ir para o conteúdo".

---

## 3. FASE 0 — Auditoria (sem alterar código de produção)

Entregável: `docs/redesign/AUDIT.md`. Gate **G0**.

1. **Stack e versões:** `package.json`, `next`, `react`, Tailwind (v3 ou v4 — muda como os tokens são declarados), shadcn (`components.json`?), `next-themes`?, ORM/CMS/fonte de conteúdo (MDX, JSON, banco?). Como as matérias são armazenadas e como imagens são enviadas?
2. **Extração do design system REAL** (fonte de verdade, ver seção 5.1): leia `globals.css`, `tailwind.config.*`, `@theme`, `app/layout.tsx` (fontes) e componentes. Produza tabelas de: cores (claro/escuro), tipografia (famílias, pesos, escala), espaçamento, raios, bordas, sombras, breakpoints, z-index, durações/easings já usados.
3. **Inventário de componentes:** liste cada componente existente, onde é usado, props, estados, e dívida (duplicação, estilos inline, valores hardcoded).
4. **Baseline de performance** (Lighthouse mobile + desktop, home e uma matéria): LCP, CLS, INP/TBT, JS inicial (kB gz), requisições, peso de fontes e imagens. Esse é o número a **não regredir**.
5. **Baseline de acessibilidade:** axe em home e matéria; contraste dos tokens atuais; navegação por teclado; foco visível.
6. **Achados editoriais a verificar** (observados no HTML renderizado do site em 06/12/2026 — confirme ou refute):
   - A mesma matéria aparece em vários blocos da home (capa, Destaques, Últimas Matérias repetem Intel Arc, Path of Exile 2, Free Fire: Daybreak, GTA VI).
   - Taxonomia inconsistente: kicker `[ CINEMA & SÉRIES ]` vs. editorias separadas `cinema` e `series`; kicker `TECH` vs. editoria `Tecnologia`.
   - Nome da marca: `Aether Geek` / `AetherGeek` no site, e-mail `@aethergeek.com.br`; o protótipo antigo usa `Éter Geek`.
7. **Auditoria das bibliotecas** (ver seção 6): o que já está instalado (GSAP? Lenis? motion/framer-motion?), duplicidades, peso.
8. **Mapa de conteúdo → blocos** (seção 9): como o conteúdo está modelado hoje e o que falta para suportar vídeo, GIF, galeria etc.

**Gate G0:** apresente `AUDIT.md` + as decisões em aberto da seção 12 com recomendação. **Pare.**

---

## 4. Conceito criativo — "Edição Diária com alma de cartucho"

**Ideia central:** o site é um jornal bem diagramado (a grade é sagrada) cuja camada de pixel/geek vive nos detalhes. A ponte entre os dois mundos é o **dither / meio-tom**: a trama de impressão do jornal é, visualmente, a mesma coisa que o dithering dos jogos 8/16-bit. Use isso como assinatura (textura em imagens, placeholders, skeletons, hover), e não como decoração espalhada.

### Princípios
1. **A grade é sagrada, o pixel é tempero.** Layout de jornal: colunas, réguas finas, hierarquia tipográfica forte, quinas retas. Pixel/ASCII só em acentos: kickers `[ GAMES ]`, barras de blocos, numerais, ícones, wordmark do rodapé.
2. **Movimento tem metáfora:** *prensa* (revelações por máscara/linha, como texto sendo composto) e *teletipo/fita* (ticker, contagem em passos). Nunca "efeito de landing page de SaaS".
3. **Credibilidade é interface.** Fontes primárias, contexto, histórico de atualização e correções são componentes de primeira classe (seção 9).
4. **Leitura em primeiro lugar.** Animação nunca atrasa conteúdo, nunca move texto durante a leitura, sempre respeita `prefers-reduced-motion`.
5. **Poucos momentos memoráveis > muitos efeitos.** Orçamento: **no máximo 5 "momentos assinatura"** por página.

### Momentos assinatura
- **A. Nameplate composto:** o wordmark entra como se fosse composto em chumbo (SplitText por caractere, máscara de baixo para cima, `steps()` no easing). Só na primeira visita da sessão (`sessionStorage`); nas demais, estático.
- **B. Capa que "resolve":** sobre a imagem principal, uma trama de pixels/dither resolve para nítido em ≤ 600 ms. **Regra de LCP:** o `<img>` real (`next/image` com `priority`) fica no DOM e visível desde o primeiro frame; o efeito é um *overlay* (CSS/canvas) que some. Se o componente escolhido exigir substituir a imagem por canvas, **não use na capa**.
- **C. Teletipo vivo:** o EM PAUTA acelera levemente com a velocidade do scroll (`lenis.velocity`, valor suavizado e limitado). Pausável.
- **D. Placar da review:** nota conta de 0 a 9,5 (passos) e a barra de 20 blocos enche em `steps()`.
- **E. Barra de leitura em blocos:** no artigo, uma barra fixa de 20 segmentos que enche conforme o scroll.
- **Easter egg (opcional, decisão D8):** código Konami ativa "modo 8-bit" (imagens com dither forte + labels em fonte pixel) por 30 s.

### Sobre o protótipo antigo (`prototype.html`)
**Reaproveitar:** a grade da capa (8/4 colunas com "Na edição"), o módulo Review da Semana, a barra de progresso de leitura, o modal de busca `Ctrl+K`, o toggle de movimento reduzido (agora como configuração real), o banner LGPD, o módulo de newsletter.
**Descartar:** a "botânica" (canvas de jardim tipográfico, botão "regerar"), canvas de faíscas ao salvar, cards com *spotlight* azul (aparência de SaaS), navegação em pílulas arredondadas, `rounded-full` por toda parte, barra de controle do protótipo, leitor em modal (a matéria é uma **rota**), dados falsos em JS, Tailwind via CDN, 2.100 linhas de HTML/JS monolítico imitando componentes que existem prontos nas bibliotecas.
**Motivo:** o protótipo trocou a identidade (jornal + pixel) por uma identidade botânica sem relação com o conteúdo; a paleta vermelho-alaranjado + índigo e os cantos arredondados puxam para app/SaaS, não para jornal.

---

## 5. Design system

### 5.1 Regra de precedência
1. **Tokens que já existem no repo (extraídos na Fase 0) vencem.** Preserve e complete lacunas.
2. Os valores abaixo são **fallback e direção de arte** para o que não existir. Qualquer troca de token existente → decisão em aberto, com antes/depois.
3. Todo valor vira variável semântica (`--ink`, `--paper`…), nunca cor literal em componente.

> Os tokens reais não foram acessíveis na análise do HTML renderizado; por isso a Fase 0 os extrai do código.

### 5.2 Vocabulário visual observado no site atual (preservar)
| Padrão | Exemplo |
|---|---|
| Kicker entre colchetes | `[ GAMES ]`, `[ CINEMA & SÉRIES ]` |
| Prefixo de seção | `▸ Em Alta`, `▸ Últimas Matérias` |
| Ranking numerado | `01`, `02`, `03` |
| Medidor em blocos | `██████████ 95%` |
| Prós / Contras | `+` / `−` |
| Wordmark ASCII no rodapé | `▄▀█ █▀▀ ▀█▀ …` |
| Faixa de pauta com pausa | `EM PAUTA … ❚❚` |
| Byline | `Por Atlas · 05 de dezembro de 2026 · 8 min de leitura` |
| Atalho de busca | `Buscar  Ctrl+K` |

### 5.3 Cores (fallback) — contrastes WCAG calculados

| Token | Claro "Papel" | Escuro "Noite" | Uso |
|---|---|---|---|
| `--paper` | `#F4F0E6` | `#0E0E10` | fundo |
| `--paper-raised` | `#FBF9F3` | `#17171A` | cartões, painéis |
| `--paper-sunk` | `#EBE5D6` | `#08080A` | faixas, skeleton |
| `--ink` | `#141414` (16,19:1) | `#ECE8DD` (15,75:1) | texto principal |
| `--ink-muted` | `#5A564D` (6,42:1) | `#9C978B` (6,62:1) | meta, datas |
| `--accent` | `#C8321B` (4,70:1 / 5,08:1 sobre raised) | `#FF6A4D` (6,81:1) | links, kicker, nota, foco |
| `--phosphor` | — | `#7CFFB2` (15,43:1) | só acentos pixel no escuro (blocos, cursor) |
| `--rule` | `#D8D1BF` | `#2A2A2E` | réguas finas (decorativas, não texto) |
| `--rule-strong` | `--ink` | `--ink` | régua dupla, topo de seção |

Regras: **um único acento** por tema; `--phosphor` nunca em texto longo. Recalcule contraste de qualquer valor alterado (mínimo AA: 4,5:1 texto normal, 3:1 texto grande e componentes de UI). Destaque de marca-texto opcional (`--highlight`, amarelo desaturado) apenas em trechos curtos de "contexto".

### 5.4 Tipografia (fallback)
- **Serifa editorial (títulos + corpo):** *Newsreader* (variável, eixo óptico `opsz`). Títulos em `opsz` alto, corpo em `opsz` baixo. Alternativa: *Source Serif 4*.
- **Mono de interface (kickers, meta, nav, botões):** *JetBrains Mono*.
- **Pixel (somente acentos):** *Pixelify Sans* — numerais do ranking, nota do placar, wordmark do modo 8-bit. `preload: false`, subconjunto mínimo.
- Carregar com `next/font` (self-host, `display: swap`, `adjustFontFallback`), sem `@import` de CSS.

Escala fluida:
```css
--fs-masthead: clamp(2.75rem, 1.2rem + 7vw, 7rem);   /* nameplate */
--fs-h1:       clamp(2rem,    1.2rem + 2.8vw, 3.5rem); /* lh 1.08, tracking -0.02em */
--fs-h2:       clamp(1.5rem,  1.1rem + 1.4vw, 2.25rem);
--fs-h3:       1.25rem;                                 /* 1.5rem em ≥1024px */
--fs-body:     1.125rem;  /* lh 1.7, medida 66–68ch no artigo */
--fs-dek:      clamp(1.125rem, 1rem + 0.5vw, 1.375rem);
--fs-meta:     0.75rem;   /* mono, uppercase, tracking 0.08em */
```

### 5.5 Grade, espaço, forma
- Container `max-w-[1240px]`, gutter 16/24 px; grade de 12 colunas, gap 24/32 px. Artigo: coluna de texto `68ch`, mídia pode "romper" para 8 ou 12 colunas.
- Espaçamento base 4 px; ritmo de seções 48 / 64 / 96 px.
- **Raio: 0** (cartões, imagens, botões); 2 px no máximo em inputs. **Sem sombras** — hierarquia por réguas: `régua dupla` (2–3 px sólida + 1 px fina) no topo de seções; réguas verticais finas entre colunas.
- Anel de foco: 2 px `--accent`, offset 2 px, sempre visível.
- Ícones: Lucide para UI geral; **conjunto próprio de ícones pixel 16×16** para as 5 editorias (SVG, `shape-rendering: crispEdges`, `currentColor`).

### 5.6 Linguagem pixel (usar com parcimônia)
- **Kicker:** `[ GAMES ]` — mono 11–12 px, caixa-alta; colchetes em `--accent`. Hover/foco do card: um cursor `█` pisca 2× dentro do colchete (`steps(1)`), depois some.
- **Medidor:** 20 `<span>` quadrados (CSS, não caracteres) dentro de `role="meter"` com `aria-valuenow`, `aria-label="Nota 9,5 de 10"`. Caracteres `█` só decorativos com `aria-hidden`.
- **Dither:** overlay com padrão Bayer 4×4 (SVG data-URI, `image-rendering: pixelated`), 6–10 % de opacidade; `multiply` no claro, `soft-light` no escuro. Também em skeletons.
- **LQIP em pixel (P2):** placeholder 24×14 px escalado com `image-rendering: pixelated`, com crossfade ao carregar.

### 5.7 Tokens de movimento
```css
--dur-1: 120ms; --dur-2: 220ms; --dur-3: 420ms; --dur-4: 720ms;
--ease-press: cubic-bezier(0.22, 1, 0.36, 1);   /* saída suave */
--ease-steps: steps(8, end);                    /* contagem/blocos */
/* GSAP: "power3.out", "steps(8)"; stagger 0.04–0.07s */
```
Só animar `transform`, `opacity` e `clip-path`. `will-change` apenas durante a animação.

---

## 6. Bibliotecas — papéis e limites

| Lib | Papel único | Limites |
|---|---|---|
| **Lenis** | Scroll suave global | Um único provedor. **Não usar GSAP ScrollSmoother junto** (duas camadas de smooth scroll brigam). `respectReducedMotion` ligado (padrão). `data-lenis-prevent` em busca, drawer e qualquer container rolável. |
| **GSAP** (`gsap`, `@gsap/react`) | Orquestração: ScrollTrigger, SplitText, Flip, timelines | Todos os plugins são gratuitos no npm (≥ 3.13, conforme a doc de instalação). Registrar uma única vez em `lib/gsap.ts`. Usar `useGSAP` com escopo e `contextSafe`. Importar só em Client Components, e plugins pesados com `dynamic import` onde usados. Conferir a licença padrão do GSAP antes de monetizar. |
| **React Bits** | Componentes de texto e microinteração | Instalação por registry shadcn, sabor **TS-TW** (`npx shadcn@latest add @react-bits/<Nome>-TS-TW`). É código copiado para o repo: **revise, simplifique e adapte aos tokens**. Vários *backgrounds* usam WebGL: **proibidos em páginas de conteúdo**. Usar o `llms.txt`/MCP deles para conferir a API; **não inventar nomes de componente**. |
| **Magic UI** | Poucos componentes utilitários | Via MCP/registry (`@magicui`). Muitos usam a lib `motion`: se um componente for o único motivo de adicionar `motion` ao bundle, reimplemente com CSS/GSAP. **Não usar nada do Magic UI Pro.** |

**Candidatos recomendados** (confirmar que existem e medir peso antes de instalar):
- React Bits: `SplitText`, `CountUp`, `DecryptedText` (hover em kicker/tags, minúsculo), `ScrollVelocity` (teletipo), `GradualBlur` (bordas), `PixelTransition` (P3), `StaggeredMenu` (drawer mobile).
- Magic UI: `Marquee`, `Number Ticker`, `Scroll Progress` (base da barra de leitura), `Animated Theme Toggler`, `Text Highlighter`, `Hero Video Dialog` (vídeo em modal), `Noise Texture`, `Progressive Blur`, `Dot Pattern`, `Hyper Text` (hover).

**Banidos** (estética SaaS/landing, contradizem "jornal"): Border Beam, Shine Border, Meteors, Confetti, Particles, Aurora Text, Rainbow/Shimmer Button, Smooth Cursor, Globe, Orbiting Circles, Neon Gradient Card, Warp Background, Cool Mode, Spotlight/Magic Card azul, qualquer fundo WebGL animado atrás de texto.

---

## 7. Setup técnico

### 7.1 Instalação (verificar o que já existe)
```bash
npm i gsap @gsap/react lenis
npx shadcn@latest init            # só se não houver components.json
```
`components.json` — registries (confirmar a URL do React Bits na página de instalação deles):
```json
{
  "registries": {
    "@magicui": "https://magicui.design/r/{name}.json"
  }
}
```
MCP (para você consultar APIs reais em vez de adivinhar):
```json
{ "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
```
Magic UI também tem CLI própria com opção para Antigravity: `npx @magicuidesign/cli@latest install antigravity` (confirme o argumento na aba "Antigravity" de `magicui.design/docs/mcp`). Consulte também o repositório `greensock/gsap-skills` (linkado na doc do GSAP) como referência de boas práticas.

### 7.2 `lib/gsap.ts`
```ts
'use client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip)
export { gsap, ScrollTrigger, SplitText, Flip, useGSAP }
```

### 7.3 Provedor de scroll (Lenis + GSAP no mesmo relógio)
Padrão do README do Lenis para ScrollTrigger. Conferir `packages/react/README.md` do Lenis se preferir `ReactLenis`/`useLenis`.
```tsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from '@/lib/gsap'

const LenisCtx = createContext<Lenis | null>(null)
export const useLenis = () => useContext(LenisCtx)

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  useEffect(() => {
    const l = new Lenis({ autoRaf: false, anchors: true, stopInertiaOnNavigate: true })
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => { gsap.ticker.remove(tick); l.destroy() }
  }, [])
  return <LenisCtx.Provider value={lenis}>{children}</LenisCtx.Provider>
}
```
Pontos de atenção: `lenis.stop()/start()` quando drawer/modal abrir/fechar; `scrollTo(0, { immediate: true })` na troca de rota se necessário; `ScrollTrigger.refresh()` após fontes e imagens críticas carregarem; `ScrollTrigger.kill()` e reversão no unmount (o `useGSAP` já faz com `scope`). Safari limita a 60 fps e `position: fixed` pode engasgar em Macs antigos — teste.

### 7.4 Movimento reduzido (duas camadas)
1. **Sistema:** `gsap.matchMedia()` com `(prefers-reduced-motion: no-preference)` para todas as animações; no `reduce`, estado final imediato. Lenis já desativa o smoothing por conta própria.
2. **Manual:** controle "Movimento: Normal / Reduzido" no rodapé (persistido), que aplica a mesma lógica via atributo `data-motion="reduced"` no `<html>`.

---

## 8. Componentes — especificação

### 8.1 Wireframe da home (desktop ≥ 1024 px)
```
┌──────────────────────────────────────────────────────────────────────────┐
│ EM PAUTA ❚❚  [ TECH ] Intel lança… ▪ [ GAMES ] Path of Exile 2… ▪ …      │ C02 teletipo
├──────────────────────────────────────────────────────────────────────────┤
│ Domingo, 6 de dezembro de 2026            CULTURA POP EM ALTA DEFINIÇÃO  │ C01 dateline
│                                                                          │
│                        A E T H E R   G E E K                             │ C01 nameplate
│ ════════════════════════════════════════════════════════════════════════ │ régua dupla
│ GAMES  CINEMA  SÉRIES  TECNOLOGIA  REVIEWS        BUSCAR Ctrl+K  ☾  [ASSINAR] │ C03
├────────────────────────────────────────────────────┬─────────────────────┤
│ ┌────────────────────────────────────────────────┐ │ NA EDIÇÃO           │
│ │            IMAGEM 16:9  (LCP, priority)        │ │ [ TECH ] Intel…     │
│ └────────────────────────────────────────────────┘ │ ─────────────────── │
│ [ GAMES ]  CAPA DA EDIÇÃO                          │ [ GAMES ] PoE 2…    │
│ GTA VI: o retorno a Vice City…   (H1 display)      │ ─────────────────── │
│ dek em serifa…                                     │ [ SÉRIES ] Free Fire│
│ Por Atlas · 05 dez 2026 · 8 min                    │ ─────────────────── │
├────────────────────────────────────────────────────┴─────────────────────┤
│ ▸ DESTAQUES        │ coluna 1 │ coluna 2 │ coluna 3   (texto + thumb 4:3) │ C07
├──────────────────────────────────────────────────────────────────────────┤
│ ▸ EM ALTA   01 …   02 …   03 …   (numerais pixel)                        │ C08
├──────────────────────────────────────────────────────────────────────────┤
│ REVIEW DA SEMANA │ imagem │  9,5/10   ████████████████████░ 95%          │ C09
│                  │        │  + prós   − contras   [ Ler a review → ]     │
├──────────────────────────────────────────────────────────────────────────┤
│ ▸ ÚLTIMAS MATÉRIAS   Todas Games Cinema Séries Tecnologia Reviews  (9)   │ C10
│ [card] [card] [card]  /  [card] [card] [card]    [ Carregar mais ]       │
├──────────────────────────────────────────────────────────────────────────┤
│ NEWSLETTER  O resumo geek da semana, sem ruído   [ e-mail ] [Assinar]    │ C12
├──────────────────────────────────────────────────────────────────────────┤
│ ▄▀█ █▀▀ ▀█▀ …  (ASCII)  Editorias · Institucional · RSS · Movimento       │ C13
└──────────────────────────────────────────────────────────────────────────┘
Mobile: coluna única; "Na edição" vira lista horizontal rolável (scroll-snap); nav → drawer.
```
**Regra editorial de home (D6):** cada matéria aparece **uma única vez** nos blocos da página (dedup global por ID: Capa → Na edição → Destaques → Em Alta → Review → Últimas). O teletipo é a única exceção.

### 8.2 Catálogo
Para cada item: fonte do componente → comportamento → a11y/reduced-motion. "Custom" = você implementa.

- **C01 Nameplate + dateline.** Custom + GSAP SplitText. Wordmark em serifa display, data por extenso, tagline. Entrada composta só na 1ª visita da sessão. Reduced: estático.
- **C02 Teletipo "Em Pauta".** Magic UI `Marquee` (ou CSS) + velocidade ligada a `lenis.velocity`. Itens `[ TAG ] manchete` com `▪` como separador. Botão ❚❚/▶ (`aria-pressed`, rótulo "Pausar/Retomar pauta"), pausa no hover/foco. Reduced: lista estática com rolagem horizontal. (WCAG 2.2.2: precisa ser pausável.)
- **C03 Header compacto + nav.** Ao rolar além do nameplate, ele colapsa (ScrollTrigger com `scrub`): altura ~72 → 48 px, wordmark reduz, fundo `--paper` com blur leve e régua inferior. Nav de editorias em texto mono com sublinhado deslizante (GSAP `quickTo`). Mobile: botão menu → drawer em tela cheia (React Bits `StaggeredMenu` ou custom), focus trap, `Esc`, `lenis.stop()`, `data-lenis-prevent`.
- **C04 Paleta de busca `Ctrl+K`.** shadcn `command` (cmdk). Grupos: Matérias, Editorias, Ações (alternar tema, assinar). Busca em índice JSON leve (gerado no build, cache SWR). Recentes em `localStorage`. `role="dialog"`, foco devolvido ao fechar.
- **C05 Tema.** `next-themes` com `attribute="data-theme"`, padrão = preferência do sistema, **sem FOUC**. Botão: Magic UI `Animated Theme Toggler` (View Transitions) com fallback sem animação.
- **C06 Capa (lead).** Imagem 16:9 `priority`, `sizes` corretas, overlay de dither + ruído sutil, kicker, H1 display, dek, byline. Hover: imagem `scale(1.015)` e sublinhado da manchete (offset animado). Sem parallax na imagem principal.
- **C07 Destaques.** 3 colunas separadas por régua vertical fina; texto primeiro, thumb 4:3 pequena.
- **C08 Em Alta.** Lista ranqueada, numerais em fonte pixel (grandes), manchete em serifa. Critério de ranking = decisão editorial (fallback: curadoria manual).
- **C09 Placar da Review.** Nota com `Number Ticker`/`CountUp` (em passos), barra de 20 blocos que enche com `steps()`, Prós (`+`) e Contras (`−`), veredito de 1 linha. Reduced: estado final. Medidor acessível (5.6).
- **C10 Últimas Matérias.** Filtro em abas de texto (não pílulas) com contagem; estado na URL (`?editoria=`); "Carregar mais" (sem scroll infinito) com skeletons exatos. Cards C11.
- **C11 ArticleCard.** Variantes: `lead`, `standard`, `compact`, `text-only`. Subcomponentes compartilhados: `Kicker`, `Headline`, `Dek`, `Meta`. Imagem `lazy` exceto acima da dobra.
- **C12 Newsletter.** Campo com borda reta, checkbox de consentimento LGPD (link para `/privacidade`), estados idle/loading/sucesso/erro **inline** (não só toast), honeypot anti-bot. Sucesso: barra de blocos completa + "Confira seu e-mail". Implementar o backend só se já existir; senão, deixar a interface pronta e documentada.
- **C13 Rodapé.** Wordmark ASCII em `<pre aria-hidden>` + título real oculto para leitores de tela; colunas Editorias / Institucional / Contato; RSS; "Movimento: Normal/Reduzido"; "Voltar ao topo" (`lenis.scrollTo`).
- **C14 Toast.** `sonner`, uso mínimo (ações rápidas), nunca para erro de formulário.
- **C15 Consentimento LGPD.** Cartão pequeno no canto (não faixa de largura total), granular, persistido; nenhum rastreamento antes do aceite.
- **C16 AdSlot (preparação para monetização).** Caixas com `aspect-ratio` fixo e rótulo "Publicidade", **desligadas por padrão** (`NEXT_PUBLIC_ADS=on`), para CLS zero quando ativadas. Não integrar nenhuma rede de anúncio agora.
- **C17 Skeletons.** Blocos de régua fina + shimmer em passos (dither), com **dimensões idênticas** ao componente final; `aria-busy`. Um por componente de lista/cartão/artigo.
- **C18 Páginas de erro.** `404`: `[ 404 ] Matéria não encontrada` com texto curto e humor leve (sem exagero) + busca; `error.tsx` com retry.

---

## 9. Artigo e mídia rica (o diferencial editorial)

### 9.1 Template da matéria (`/materia/[slug]`)
- Topo: *breadcrumb* `Games ▸ Review`, kicker, H1, dek, byline (autor, publicado, **atualizado em**, tempo de leitura), compartilhar (copiar link, Web Share API, WhatsApp, Bluesky/X).
- **Barra de leitura em blocos** fixa no topo (20 segmentos), baseada em `Scroll Progress`/ScrollTrigger, sincronizada com Lenis.
- Mídia de abertura com **legenda e crédito obrigatórios** (ex.: "Divulgação/Intel").
- Corpo em `68ch`, serifa 18/1,7; `H2` com prefixo `▸`; links sublinhados em `--accent`; capitular opcional só no 1º parágrafo.
- Sumário lateral (TOC) sticky em ≥ lg, com item ativo via ScrollTrigger.
- Fim: **Fontes**, **Histórico de atualizações**, **Relacionadas** (3 cards), newsletter inline, anterior/próxima.

### 9.2 Componentes de credibilidade (a promessa do site, em UI)
- `<Fonte n={1} />` — citação numerada no texto; no foco/hover abre popover com título, veiculo, data e link.
- **Bloco "Fontes"** ao final: lista com selo `[ PRIMÁRIA ]` ou `[ SECUNDÁRIA ]`, URL, data de acesso. Dado estruturado `NewsArticle` com `citation` alimentado por esta lista.
- `<Contexto title="…">` — caixa expansível "Entenda o contexto" (sem animação de altura que cause CLS: use `grid-template-rows 0fr→1fr` ou `<details>`).
- `<Correcao data="…">` e **Histórico de atualizações** (colapsável): o que mudou e quando.
- `<Ficha>` — ficha técnica (plataforma, desenvolvedora, lançamento, preço, classificação) para games/filmes.
- `<Placar>` — o mesmo medidor da home, dentro da review.

### 9.3 Blocos de mídia rica (pensados para quem edita o conteúdo)
Defina o contrato como **tipos TypeScript + schema `zod`**, independente de onde o conteúdo mora (MDX/JSON/banco/CMS). O schema **exige** `alt` e `credit` onde aplicável e falha o build se faltar.

| Bloco | Regras |
|---|---|
| `Figure` | `next/image`, `alt`, `caption`, `credit`, proporção; `blurDataURL`; AVIF/WebP |
| `Gallery` | grade + lightbox acessível (foco preso, `Esc`, setas) |
| `Video` | YouTube via *facade* (thumbnail + play, iframe só no clique, `youtube-nocookie.com`); arquivo próprio via `<video controls preload="metadata" poster>`; legenda/transcrição quando houver; sem autoplay com áudio |
| `HeroVideo` | Magic UI `Hero Video Dialog` para vídeo em modal |
| `GifLoop` | **GIF não é entregue como GIF**: converte para MP4/WebM mudo, `autoplay loop muted playsinline`, com `poster`; script `scripts/gif-to-video.sh` (ffmpeg) documentado; pausa fora da viewport e em reduced-motion |
| `Embed` | tweet/post/iframe de terceiros **só após consentimento** (placeholder "Carregar conteúdo de X"), `loading="lazy"`, proporção reservada |
| `PullQuote` | citação destacada com régua e aspas tipográficas |
| `Comparador` | slider antes/depois acessível (teclado) |
| `Spoiler` | texto borrado, revela no clique/Enter; `aria-expanded` |
| `Timeline` | linha do tempo vertical com marcos |

Entregue também `docs/redesign/CONTENT-BLOCKS.md`: um guia curto para quem edita (quando usar cada bloco, exemplos, limites de peso).

---

## 10. Performance, cache, SEO e acessibilidade — critérios de aceite

**Performance** (medir com Lighthouse mobile + CrUX/Vercel Analytics quando houver):
- LCP ≤ 2,5 s (meta ≤ 2,0 s em Lighthouse mobile); CLS ≤ 0,05 (meta 0); INP ≤ 200 ms.
- JS inicial da home **não pode passar de baseline + 60 kB gz**. GSAP core + ScrollTrigger só onde necessário; SplitText apenas no nameplate/H1; `dynamic import` para o resto.
- Sem WebGL em páginas de conteúdo. Animar só `transform`/`opacity`/`clip-path`.
- Fontes: `next/font`, subconjuntos, pixel font sem preload.
- Lighthouse mobile: Performance ≥ 90, Acessibilidade 100, Boas práticas ≥ 95, SEO ≥ 95.

**Cache e dados** (adaptar à versão do Next detectada na Fase 0 — não usar API que ela não tenha):
- Páginas de matéria estáticas (`generateStaticParams`) + revalidação sob demanda por tag ao publicar/editar; listas com ISR.
- Imagens de post com nome imutável e cabeçalhos de cache longos; `next/image` com `minimumCacheTTL` sensato.
- Índice de busca como JSON versionado, servido com *stale-while-revalidate*.
- Prefetch no hover/viewport dos links de matéria (padrão do `next/link`), sem prefetch de vídeo.

**SEO:** manter metadados atuais; JSON-LD `NewsArticle` (`datePublished`, `dateModified`, `author`, `image`, `citation`); OG dinâmico por matéria (`opengraph-image`) no estilo da marca (kicker + manchete + barra de blocos) — P2; `rss.xml` e sitemap intactos.

**Acessibilidade (WCAG 2.2 AA):** contraste conforme 5.3; foco visível sempre; *skip link* mantido; landmarks e hierarquia de títulos; alvo de toque ≥ 44 px; nada comunicado só por cor; ticker pausável; reduced-motion em duas camadas (7.4); teclado completo na busca, drawer, lightbox; `lang="pt-BR"`; axe sem violações críticas/sérias.

**Testes:** smoke com Playwright (rotas principais, tema, paleta `Ctrl+K`, reduced-motion) + axe nas páginas-chave.

---

## 11. Plano de execução com gates

| Fase | Escopo | Entregáveis | Gate |
|---|---|---|---|
| **0** | Auditoria (seção 3) | `AUDIT.md`, baseline Lighthouse/axe, decisões em aberto | **G0** |
| **1** | Fundação | branch, deps, registries, tokens (CSS vars + mapeamento Tailwind), fontes `next/font`, tema sem FOUC, utilitários (`kicker`, `rule-double`, `meter`, `dither`), ícones pixel das editorias, rota interna `/design-system` (noindex) com tokens e componentes | **G1** + screenshots |
| **2** | Casca | `SmoothScroll`, Nameplate, Teletipo, Header compacto, Footer, Paleta `Ctrl+K`, Tema, Consentimento, Skeleton primitives, AdSlot | **G2** |
| **3** | Home | C06–C12 com dedup, dados reais, skeletons, animações assinatura B/C/D | **G3** |
| **4** | Artigo + mídia | template, barra de blocos, TOC, componentes de credibilidade, blocos de mídia, `CONTENT-BLOCKS.md`, JSON-LD | **G4** |
| **5** | Demais rotas | editoria, busca, sobre/contato/legais (páginas de texto longo), 404/erro, OG dinâmico | **G5** |
| **6** | Polimento | auditoria de movimento, pass de performance, pass de a11y, Safari/Firefox/mobile real, Playwright, easter egg (se aprovado) | **G6** |

**Cada gate entrega:** (1) screenshots 375/768/1280/1536 × claro/escuro × reduced-motion; (2) Lighthouse antes/depois; (3) lista de desvios do plano e dívidas; (4) "perguntas pendentes" numeradas; (5) o que será feito na próxima fase. Depois, **pare**.

---

## 12. Decisões em aberto (apresente opções + recomendação; o dono decide)

| # | Decisão | Opções | Recomendação inicial |
|---|---|---|---|
| D1 | **Nome da marca** | `Aether Geek` (site, domínio, e-mail, SEO) × `Éter Geek` (protótipo/PT-BR) | Manter `Aether Geek` por consistência de domínio/SEO, a menos que haja plano de migração |
| D2 | **Identidade** | DNA do site atual (jornal + pixel em acentos) × botânica do protótipo | DNA do site atual; descartar a botânica |
| D3 | **Acento de cor** | acento do repo × vermelho "cartucho" proposto | Manter o do repo se existir; senão, proposto |
| D4 | **Fontes** | as do repo × Newsreader + JetBrains Mono + Pixelify Sans | Manter as do repo; propor só para lacunas |
| D5 | **Taxonomia** | `CINEMA & SÉRIES` × `Cinema` e `Séries` separados; `TECH` × `Tecnologia` | Alinhar kicker à editoria; sem rótulo composto |
| D6 | **Dedup na home** | repetir × cada matéria uma vez | Uma vez |
| D7 | **"Edição nº N"** no dateline | com × sem | Sem (data basta) até existir regra editorial |
| D8 | **Easter egg modo 8-bit** | incluir × não | Incluir por último (P3), se sobrar orçamento |
| D9 | **"Salvar matéria"** (existia no protótipo) | `localStorage` sem conta × não ter | Deixar para depois (P3) |
| D10 | **View Transitions entre rotas** | experimental × não | Não agora; reavaliar na Fase 6 |
| D11 | **Ranking do "Em Alta"** | curadoria manual × por visualizações | Curadoria manual até haver analytics |

---

## 13. Entregáveis finais

- Código no branch `redesign/edicao-diaria` com PR descrevendo cada fase.
- `docs/redesign/AUDIT.md`, `DEPENDENCIES.md`, `CONTENT-BLOCKS.md`, `shots/`.
- **`docs/redesign/REPORT.md` — relatório de implementação da nova identidade:** conceito, tokens finais (antes/depois), mapa de componentes (origem: custom/React Bits/Magic UI/GSAP), animações e onde vivem, números de performance antes/depois, decisões tomadas (D1–D11) e dívidas conhecidas.
- Rota `/design-system` documentando tokens, tipografia, componentes e estados.
- Logo/wordmark e conjunto de ícones pixel em SVG (`/public/brand/`), com versão clara/escura.

---

## 14. Anti-padrões (não faça)

- Efeito pelo efeito: se não serve à leitura ou à identidade, corte.
- Mover texto enquanto a pessoa lê; parallax em imagem principal; autoplay com som.
- Cantos arredondados em cartões/botões, sombras difusas, gradientes de "aurora", brilho neon.
- Dois sistemas de smooth scroll; duas bibliotecas de animação fazendo o mesmo trabalho.
- Copiar componente de biblioteca sem adaptar aos tokens e sem revisar peso.
- Esconder conteúdo atrás de animação (SEO e leitores de tela precisam do HTML final desde o início).
- Alterar token, rota, copy editorial ou texto legal sem aprovação.
- Declarar "pronto" sem screenshots e números.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-12-06T03:04:29-03:00.

The user's current state is as follows:
Active Document: c:\Users\kelvi\Desktop\aether-geek\public\favicon.svg (LANGUAGE_UNSPECIFIED)
Cursor is on line: 6
Other open documents:
- c:\Users\kelvi\Desktop\aether-geek\src\components\Logo.tsx (LANGUAGE_UNSPECIFIED)
</ADDITIONAL_METADATA>
<USER_SETTINGS_CHANGE>
The user changed setting `Model Selection` from Gemini 4 Neon (XHigh) to Gemini 4 Carbon (Medium). No need to comment on this change if the user doesn't ask about it. If reporting what model you are, please use a human readable name instead of the exact string.
</USER_SETTINGS_CHANGE>
