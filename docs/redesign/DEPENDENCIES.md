# Registro de Dependências — Redesign "Edição Diária"

> Referência: Regra de Ouro 9 e Seções 6 e 7 do [`PROMPT.md`](./PROMPT.md), além do Critério 5.2 do [`ADENDO-01.md`](./ADENDO-01.md).

## Dependências removidas (limpeza Fase 1)

| Pacote / Módulo removido | Peso removido | Motivo |
|---|---|---|
| `@fontsource-variable/inter`, `@fontsource-variable/source-serif-4`, `@fontsource/jetbrains-mono`, `@fontsource/pixelify-sans`, `@fontsource/playfair-display` | 5 pacotes npm (0 imports) | Código morto desde a migração para `next/font/google`. |
| `src/components/reactdrops/*` (WebGL: GlassSlab, ChromaticButton, TopographicFlow) | `433.6 kB` fonte / `~69 kB gz` chunks | Proibido por D2 e Seção 10 ("Sem WebGL em páginas de conteúdo"); causava `PAGE_HUNG` no Lighthouse Desktop e `17.600 ms` de TBT em artigo desktop. |
| `src/lib/pixelfx/*` + `src/components/fx/PixelBurst.tsx` | `103.8 kB` fonte / `~7.2 kB gz` chunk | Proibido por D2 ("canvas de faíscas ao salvar"). |

## Dependências adicionadas (justificadas)

| Pacote | Versão | Peso bruto / gz (módulo) | Papel único | Alternativa mais leve avaliada e motivo da escolha |
|---|---|---|---|---|
| `lenis` | `1.3.30` | `38.9 kB` / `9.7 kB gz` | Scroll suave global único (`SmoothScroll`), expondo `velocity` para o teletipo e `scrollTo` para âncoras/topo; `respectReducedMotion` nativo. | CSS `scroll-behavior: smooth` não expõe velocidade normalizada nem oferece inércia consistente com `ScrollTrigger`. |
| `gsap` + `@gsap/react` | `3.15.1` / `2.1.2` | core `49.4 kB gz` · ScrollTrigger `31.7 kB gz` · SplitText `4.8 kB gz` · `@gsap/react` `1.0 kB gz` | Orquestração de timelines, `ScrollTrigger` (header compacto, TOC ativo, barra de leitura), `SplitText` (nameplate composto na 1ª visita) e `steps()` no placar. Carregado apenas em Client Components / imports dinâmicos quando pesado para respeitar o orçamento inicial. | Web Animations API / CSS puro não cobre `SplitText` acessível por linha/caractere com reversão limpa (`useGSAP` + `gsap.matchMedia()`) nem sincronismo único com `Lenis`. |
| `cmdk` | `1.1.1` | `11.1 kB` / `4.2 kB gz` | Paleta de busca `Ctrl+K` (C04) com grupos (Matérias, Editorias, Ações), filtro instantâneo, navegação por setas e ARIA `combobox`/`listbox`. | Implementação manual exigiria reescrever navegação de grupos, filtragem acessível e gestão de foco. |
| `lucide-react` | `1.88.0` | tree-shaken (`~0.5 kB gz` por ícone usado) | Ícones de interface geral (busca, tema, fechar, copiar, compartilhar, links externos). Ícones das 5 editorias permanecem pixel SVG `16×16` próprios. | SVGs manuais para cada controle utilitário aumentam manutenção sem ganho frente ao tree-shaking por ícone do Lucide. |
| `sonner` | `2.0.8` | `69.9 kB` / `14.5 kB gz` (lazy/client) | Notificações breves (C14: link copiado, matéria salva, modo 8-bit); nunca usado para erros de formulário. | Toast customizado sem pilha/swipe acessível exige mais código de manutenção; Sonner tem suporte ARIA `status`/teclado pronto. |
| `next-themes` | `0.4.6` | `3.3 kB` / `1.5 kB gz` | Alternância de tema Claro/Escuro via `attribute="data-theme"` com padrão do sistema e proteção anti-FOUC. | Script manual já existia, mas `next-themes` padroniza sincronismo entre abas, `resolvedTheme` e `storageKey="aether-theme"` com apenas `1.5 kB gz`. |

## Dependências deliberadamente NÃO instaladas

- **`motion` / `framer-motion` (~35–45 kB gz):** descartada para evitar duas engines de animação em paralelo com GSAP. Componentes inspirados no Magic UI (`Marquee`, `Number Ticker`, `Scroll Progress`, `Animated Theme Toggler`, `Hero Video Dialog`) são implementados diretamente com CSS/GSAP/View Transitions sem arrastar `motion`.
- **`three` / `ogl`:** proibidos por D2 e Seção 10 (sem WebGL em páginas de conteúdo).
