# Aether Geek — Next.js

Cultura pop em alta definição. Portal editorial em **Next.js 15 (App Router) + TypeScript + Tailwind CSS**, refatoração do site estático original (`index.html` + `posts.js`) para SSR/SSG/ISR de verdade, pronto para a Vercel.

Site em produção (versão estática atual): https://aether-geek.vercel.app

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
npm run start      # serve o build
npm run test:e2e   # Playwright: desktop 1440x900 + mobile 390x844
```

## Estrutura

- `src/app/` — rotas: `/`, `/editoria/[slug]`, `/materia/[slug]`, `/sobre`, `/privacidade`, `/termos`, `/contato`, `sitemap.ts`, `robots.ts`, `rss.xml/route.ts` (SEO na raiz) e `api/` (newsletter, muse, revalidate).
- `content/posts/*.json` — as matérias, validadas por Zod em `src/lib/content.ts`.
- `public/images/posts/*.webp` — capas otimizadas (16:9) + `cover-fallback.webp`.
- `src/components/` — Header glass, BreakingTicker, SearchModal (Ctrl+K), BottomNav, ReviewSpotlight, PostCover com fallback editorial etc.
- `scripts/muse-cli.mjs` — CLI de gerenciamento editorial do Atlas.
- `MUSE_RULES.md` — manual operacional do agente. `DESIGN.md` + `design-tokens.json` — governança de design.

## Decisões desta refatoração

- **Editorias:** a navegação usa 5 slugs — `games`, `cinema`, `series`, `tecnologia`, `reviews`. Os posts originais usam os rótulos `Games`, `Cinema & Séries`, `Tech` e `Reviews`; o campo `editorias[]` de cada post faz o mapeamento. Posts de "Cinema & Séries" aparecem nas duas editorias (cinema e series), porque o dataset original não separa filme de série por tags de forma confiável. `reviews` é uma editoria derivada: lista todo post que tem o bloco `review` com nota.
- **Fontes do site:** pilha de fontes do sistema, sem Google Fonts — zero dependência de rede no build e zero erro de console por fonte.
- **Imagens:** as 7 capas originais foram convertidas para WebP (máx. 1280px) com PIL e ficam em `public/images/posts/` com o nome do slug do post.
- **Newsletter:** formulário próprio para `/api/newsletter` com honeypot e confirmação em página. Ainda não há provedor de e-mail contratado — a rota valida e confirma, e a persistência entra quando o provedor for escolhido, sem mudar o contrato.
- **Glass com parcimônia:** `backdrop-filter` só no Header, no modal de busca e nos badges de capa. Listas usam superfície sólida (regra de performance herdada do KKMovies).

## Origem das referências

Arquitetura App Router, ticker, atribuição de fontes e fallback de capa adaptados do CritHit; padrões de Liquid Glass e componentes do KKMovies; governança de tokens e páginas legais do Leve. Nada foi copiado como código morto: cada peça foi reescrita para o Aether Geek.
