# MUSE_SPEC.md — Especificação Técnica de Conexão e Gerenciamento do Aether Geek

**Versão:** 1.0 · **Idioma:** pt-BR · **Público:** Atlas (Muse) e agentes conectados ao repositório
**Relação com outros documentos:** `MUSE_RULES.md` traz as regras editoriais e de conduta (o *porquê* e os limites). **Este** documento é a referência técnica detalhada (o *como*: endpoints, payloads, schema, comandos). Em caso de divergência técnica entre os dois, vale esta especificação; em caso de divergência editorial, vale o `MUSE_RULES.md`.

---

## 1. Visão geral da arquitetura

| Camada | Tecnologia | Observação |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript | SSR/SSG com ISR (`revalidate = 3600` nas rotas públicas) |
| Estilo | Tailwind CSS 3 + tokens CSS Neo-Retrô Editorial v1.0 | Ver `DESIGN.md` e `design-tokens.json` |
| Conteúdo | `content/posts/*.json` validados por Zod (`src/lib/content.ts`) | **Fonte única de verdade** |
| Imagens | `public/images/posts/*.webp` (WebP, 16:9, máx. 1280px) | Servidas pelo próprio Next/Vercel |
| Hospedagem | Vercel (projeto `aether-geek`) | Deploy a partir do GitHub |
| Repositório | GitHub `kauankelvin7/aether-geek`, branch `main` | Cada mudança editorial = 1 commit reversível |

**Fonte única de verdade:** os arquivos `content/posts/<slug>.json` versionados no Git. A API `/api/muse/*` lê e escreve **nesses mesmos arquivos** — não existe banco paralelo. Se a API e o Git divergirem, o Git vence: corrija o arquivo e faça commit.

Rotas públicas geradas a partir do conteúdo:

| Rota | Tipo | Conteúdo |
| --- | --- | --- |
| `/` | SSG + ISR 1h | Hero, Em Alta, Review da Semana, Últimas, Newsletter |
| `/editoria/[slug]` | SSG (5 rotas) | `games`, `cinema`, `series`, `tecnologia`, `reviews` |
| `/materia/[slug]` | SSG (1 por post publicado) | Artigo completo + JSON-LD |
| `/sitemap.xml`, `/robots.txt`, `/rss.xml` | Gerados na raiz | Atualizam a cada build/revalidação |
| `/sobre`, `/privacidade`, `/termos`, `/contato` | SSG | Institucionais |

---

## 2. Conexão

### 2.1 Base URL

| Ambiente | URL |
| --- | --- |
| Produção | `https://aether-geek.vercel.app` |
| Configuração | Variável `NEXT_PUBLIC_SITE_URL` (o código usa esse valor como `SITE_URL`; sem ela, cai para a URL de produção) |
| Local | `http://localhost:3000` (`npm run dev`) ou a porta do `npm run start` |

Nos exemplos abaixo, `$BASE` = base URL do ambiente alvo.

### 2.2 Autenticação da API

- **Header obrigatório:** `x-muse-api-key: <MUSE_API_KEY>` em todas as rotas `/api/muse/*`.
- **`/api/revalidate`** aceita `x-muse-api-key` **ou** `x-revalidate-secret: <REVALIDATE_SECRET>`.
- **`/api/newsletter`** é pública (protegida por honeypot, não por chave).
- Sem a chave ou com chave errada: **`401`**. Com a variável não configurada no servidor: **`500`** com `MUSE_API_KEY não configurada no servidor.`

**Onde gerar a chave:** gere um segredo aleatório forte (mín. 32 caracteres), por exemplo:

```bash
openssl rand -hex 32
```

**Onde guardar:** (1) nas variáveis de ambiente do projeto na Vercel (`MUSE_API_KEY` e `REVALIDATE_SECRET`); (2) no `.env.local` local (nunca commitado — está no `.gitignore`); (3) no cofre de credenciais do Atlas, fora do repositório. **Nunca** escreva a chave em arquivos do repo, commits, issues ou respostas da API.

**Rotação:** gere a nova chave → atualize a Vercel e o cofre → faça um redeploy → teste com `GET /api/muse/posts` (200) e sem header (401) → descarte a antiga. Rotacione se houver suspeita de vazamento ou a cada troca de operador.

### 2.3 Canais de operação (ordem de preferência)

| Canal | Quando usar | Como |
| --- | --- | --- |
| **Git (principal)** | Publicação planejada, lote semanal, correções | Editar `content/posts/*.json` + imagens, `muse-cli review`, build, commit e push em `kauankelvin7/aether-geek` (`main`) → Vercel faz deploy |
| **API `/api/muse/*`** | Ajustes rápidos com o site no ar | Endpoints da seção 3 + `POST /api/revalidate` para refletir no cache ISR |
| **CLI local** | Preparar rascunhos e imagens antes do commit | `scripts/muse-cli.mjs` (seção 4) |
| **Vercel (painel/API)** | Infraestrutura: env vars, domínios, logs, rollback de deploy | Projeto `aether-geek` — mudanças de infra exigem confirmação do Kauan (seção 7) |

---

## 3. Endpoints

### 3.1 Resumo

| Método | Path | Auth | Função |
| --- | --- | --- | --- |
| GET | `/api/muse/posts` | `x-muse-api-key` | Lista posts (resumo) ou 1 post completo via `?slug=` |
| POST | `/api/muse/posts` | `x-muse-api-key` | Cria post (validado por Zod) |
| PATCH | `/api/muse/posts` | `x-muse-api-key` | Edita campos de um post existente |
| POST | `/api/muse/media/upload` | `x-muse-api-key` | Upload de imagem para `public/images/posts/` |
| POST | `/api/revalidate` | `x-muse-api-key` ou `x-revalidate-secret` | Invalida o cache ISR de rotas |
| POST | `/api/newsletter` | pública (honeypot) | Inscrição na newsletter |

### 3.2 `GET /api/muse/posts`

- **Query:**
  - *(sem query)* — lista o resumo de todos os posts, ordenados por `publishedAt` desc.
  - `?status=draft|published|archived` — filtra a lista por status.
  - `?slug=<slug>` — retorna o post **completo** (todos os campos do schema, seção 5).
- **Resposta 200 (lista):**

```json
{
  "posts": [
    {
      "slug": "gta-vi-vice-city-nova-era",
      "title": "GTA VI: o retorno a Vice City e a nova era dos mundos abertos",
      "status": "published",
      "category": "Games",
      "editorias": ["games"],
      "publishedAt": "2026-12-05T09:00:00-03:00",
      "review": null
    }
  ]
}
```

> `review` no resumo é a **nota** (`number`) quando o post tem review; senão `null`.

- **Resposta 200 (com `?slug=`):** `{ "post": { ...post completo... } }`
- **Erros:** `401` sem chave · `404` slug inexistente (`{ "error": "Post não encontrado." }`)

```bash
curl -s "$BASE/api/muse/posts?status=draft" -H "x-muse-api-key: $MUSE_API_KEY"
curl -s "$BASE/api/muse/posts?slug=gta-vi-vice-city-nova-era" -H "x-muse-api-key: $MUSE_API_KEY"
```

### 3.3 `POST /api/muse/posts`

- **Corpo:** JSON do post completo conforme o schema da seção 5.
- **Resposta 201:** `{ "ok": true, "slug": "<slug>" }` — o arquivo `content/posts/<slug>.json` é criado.
- **Erros:**
  - `400` — corpo não é JSON válido (`{ "error": "JSON inválido." }`)
  - `401` — sem chave
  - `409` — slug já existe (`{ "error": "Já existe um post com esse slug." }`)
  - `422` — schema inválido (`{ "error": "Schema inválido.", "issues": [ ...issues do Zod... ] }`)

```bash
curl -s -X POST "$BASE/api/muse/posts" \
  -H "x-muse-api-key: $MUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d @content/posts/meu-novo-post.json
```

### 3.4 `PATCH /api/muse/posts`

- **Corpo:** `{ "slug": "<slug>", ...campos a alterar }`. O servidor mescla com o post atual, força `updatedAt` para o instante da edição e **revalida o schema inteiro** antes de gravar — um PATCH que quebre o schema não grava nada.
- **Resposta 200:** `{ "ok": true, "slug": "<slug>" }`
- **Erros:** `400` JSON inválido · `401` sem chave · `404` slug inexistente · `422` schema inválido após a mesclagem.
- **Uso típico — publicar/arquivar:** `{ "slug": "meu-post", "status": "published" }` ou `"archived"`.

```bash
curl -s -X PATCH "$BASE/api/muse/posts" \
  -H "x-muse-api-key: $MUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"slug":"meu-novo-post","status":"published"}'
```

### 3.5 `POST /api/muse/media/upload`

- **Corpo:** `multipart/form-data` com:
  - `file` — a imagem (campo de arquivo);
  - `slug` — slug do post (`^[a-z0-9-]+$`); o arquivo é salvo como `<slug>.<ext>`.
- **Formatos aceitos:** `image/webp` (`.webp`), `image/jpeg` (`.jpg`), `image/png` (`.png`). **Tamanho máx.: 2 MB.**
- **Resposta 201:** `{ "ok": true, "src": "/images/posts/<slug>.webp" }` — use esse `src` em `cover.src`.
- **Erros:** `400` sem `file`/`slug` válido · `401` sem chave · `413` acima de 2 MB · `415` formato não aceito.
- **Política:** a conversão/recorte para WebP 16:9 é feita **antes** do upload, pelo `muse-cli optimize-image` (seção 4). O upload não converte.

```bash
curl -s -X POST "$BASE/api/muse/media/upload" \
  -H "x-muse-api-key: $MUSE_API_KEY" \
  -F "file=@public/images/posts/meu-novo-post.webp" \
  -F "slug=meu-novo-post"
```

### 3.6 `POST /api/revalidate`

- **Auth:** `x-muse-api-key` **ou** `x-revalidate-secret`.
- **Corpo (opcional):** `{ "paths": ["/", "/materia/<slug>"] }`. Sem corpo (ou sem `paths`), revalida o padrão: `["/", "/sitemap.xml", "/rss.xml"]`.
- **Resposta 200:** `{ "ok": true, "revalidated": ["<paths...>"] }` · **Erro:** `401`.

```bash
curl -s -X POST "$BASE/api/revalidate" \
  -H "x-muse-api-key: $MUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"paths":["/","/materia/meu-novo-post","/editoria/games"]}'
```

### 3.7 `POST /api/newsletter` (pública)

- **Corpo:** `{ "email": string, "consent": boolean, "company"?: string }` — `company` é o **honeypot**: se vier preenchido, é bot; a API responde sucesso sem registrar nada (para não ensinar o bot).
- **Resposta 200:** `{ "ok": true, "message": "Inscrição confirmada." }`
- **Erros:** `400` corpo inválido · `422` e-mail inválido ou sem consentimento LGPD.
- **Estado atual:** valida e confirma em página, mas **ainda não persiste** a inscrição — falta o provedor de e-mail (pendência registrada no `MUSE_RULES.md`). O contrato acima não muda quando o provedor entrar.

```bash
curl -s -X POST "$BASE/api/newsletter" \
  -H "Content-Type: application/json" \
  -d '{"email":"leitor@exemplo.com","consent":true,"company":""}'
```

### 3.8 Códigos de erro — referência rápida

| Código | Significado aqui | Causa típica |
| --- | --- | --- |
| 400 | Requisição malformada | JSON inválido; `file`/`slug` ausente no upload |
| 401 | Não autorizado | Header `x-muse-api-key` ausente ou diferente da env |
| 404 | Não encontrado | `?slug=` ou PATCH para slug inexistente |
| 409 | Conflito | POST com slug que já existe |
| 413 | Payload grande demais | Imagem acima de 2 MB no upload |
| 415 | Tipo não suportado | Upload fora de WebP/JPEG/PNG |
| 422 | Schema inválido | Zod rejeitou o post (ver `issues`) ou a inscrição |
| 500 | Erro de configuração | `MUSE_API_KEY` não configurada no servidor |

---

## 4. CLI — `scripts/muse-cli.mjs`

Execução: `node scripts/muse-cli.mjs <comando> [args]` ou `npm run muse -- <comando> [args]`. Opera **localmente** sobre `content/posts/` e `public/images/posts/` (depois: commit + push, ou API).

| Comando | Sintaxe | O que faz | Saída esperada |
| --- | --- | --- | --- |
| `list` | `list [--status published]` | Lista posts ordenados por data desc | Uma linha por post: `published 2026-12-05 gta-vi-… — GTA VI: …` + total `N post(s).` |
| `create-draft` | `create-draft --slug <slug> --title "<título>" [--category Games]` | Cria `content/posts/<slug>.json` com `status: "draft"` e campos provisórios válidos | `Rascunho criado: content/posts/<slug>.json` |
| `edit` | `edit --slug <slug> --field <campo> --value <valor>` | Altera um campo (valor JSON é parseado: números, booleanos e arrays funcionam) e atualiza `updatedAt` | `Campo <campo> atualizado em <slug>. Rode "review" para validar.` |
| `review` | `review [--slug <slug>]` | Valida todos os posts (ou um): slug, título, subtítulo, `alt`, capa WebP existente, fontes https, conteúdo ≥ 200 chars, hotlink proibido, review 0–10 com prós/contras | `✓ <slug> (<status>)` por post e `Revisão limpa: schema, fontes, links e imagens OK.` — sai com código 1 se algo falhar |
| `publish` | `publish --slug <slug>` | `status` → `published` | `<slug> agora está published.` |
| `archive` | `archive --slug <slug>` | `status` → `archived` (some das rotas públicas no próximo build/revalidação) | `<slug> agora está archived.` |
| `optimize-image` | `optimize-image --input <arquivo> --slug <slug>` | Converte para WebP: recorte central 16:9, máx. 1280×720, qualidade 82 (via PIL) → `public/images/posts/<slug>.webp` | `OK public/images/posts/<slug>.webp (1280, 720)` |

Erros comuns do CLI: `Erro: Obrigatório: --slug e --title.` · `Erro: Já existe um post com o slug X.` · `Erro: Post não encontrado: X`.

---

## 5. Schema do post e da review

Validação executável: `PostSchema` em `src/lib/content.ts` (Zod). O build **quebra** se qualquer arquivo em `content/posts/` estiver inválido.

### 5.1 Campos do post

| Campo | Tipo | Obrigatório | Validação Zod | Exemplo |
| --- | --- | --- | --- | --- |
| `id` | string | sim | `min(1)` | `"7"` |
| `slug` | string | sim | regex kebab-case `^[a-z0-9]+(?:-[a-z0-9]+)*$`; igual ao nome do arquivo | `"meu-novo-post"` |
| `title` | string | sim | `min(10)` | `"Título da matéria com contexto"` |
| `subtitle` | string | sim | `min(20)` | `"Subtítulo que resume o que importa, sem clickbait."` |
| `category` | enum | sim | `Games` \| `Cinema & Séries` \| `Tech` \| `Reviews` (rótulo editorial original) | `"Games"` |
| `editorias` | enum[] | sim | `min(1)`; valores: `games`, `cinema`, `series`, `tecnologia`, `reviews` | `["games"]` |
| `tags` | string[] | não (default `[]`) | livre, kebab-case recomendado | `["gta-vi", "rockstar"]` |
| `author` | string | sim | `min(2)` | `"Atlas"` |
| `publishedAt` | string | sim | ISO 8601 com fuso (`datetime({ offset: true })`) | `"2026-12-12T09:00:00-03:00"` |
| `updatedAt` | string | sim | idem | `"2026-12-12T09:00:00-03:00"` |
| `readTimeMinutes` | number | sim | inteiro positivo | `6` |
| `cover` | object | sim | ver 5.3 | — |
| `isHero` | boolean | não (default `false`) | no máximo 1 post com `true` (convenção editorial) | `false` |
| `isTrending` | boolean | não (default `false`) | alimenta o Em Alta (até 4) | `true` |
| `isFeaturedReview` | boolean | não (default `false`) | marca a Review da Semana | `false` |
| `status` | enum | sim | `draft` \| `published` \| `archived` | `"draft"` |
| `sources` | object[] | sim | `min(1)` — ver 5.2 | — |
| `review` | object | só em reviews | ver 5.4 | — |
| `contentHtml` | string | sim | `min(200)`; HTML com `<p>`, `<h2>`, `<h3>`, `<blockquote>`; **sem `<img>` com src externo** | `"<p>Texto…</p>"` |

### 5.2 Fonte primária (`sources[]`)

| Campo | Tipo | Obrigatório | Validação | Exemplo |
| --- | --- | --- | --- | --- |
| `name` | string | sim | `min(3)` | `"Rockstar Games — GTA VI (página oficial)"` |
| `url` | string | sim | URL válida e **obrigatoriamente `https://`** | `"https://www.rockstargames.com/VI"` |

### 5.3 Imagem de capa (`cover`) e schema de imagem

| Campo | Tipo | Obrigatório | Validação | Exemplo |
| --- | --- | --- | --- | --- |
| `cover.src` | string | sim | começa com `/images/posts/` e termina com `.webp`; o arquivo precisa existir em `public/images/posts/` | `"/images/posts/meu-novo-post.webp"` |
| `cover.alt` | string | sim | `min(10)` — descreve a imagem de verdade, sem começar com "Imagem de…" | `"Lucia e Jason em Leonida, a nova Vice City de GTA VI."` |
| `cover.caption` | string | sim | `min(10)` — legenda editorial exibida na matéria | `"Lucia e Jason em Leonida: a Rockstar troca Los Santos pelo estado fictício…"` |
| `cover.credit` | string | sim | `min(2)` — detentor/fonte da imagem | `"Rockstar Games"` |

**Regras de imagem (valem para capa e corpo):** formato **WebP** · proporção **16:9** nas capas · máx. **1280px** de largura · `alt` obrigatório · **zero hotlink** (nada de URL externa de imagem) · crédito sempre visível na legenda · sem imagem oficial verificada, usa-se o fallback editorial (`EditorialCoverArt` com camada ASCII) — nunca banco de imagens genérico.

### 5.4 Review (`review`, opcional — obrigatório quando o post é review)

| Campo | Tipo | Obrigatório | Validação Zod | Exemplo |
| --- | --- | --- | --- | --- |
| `score` | number | sim | `min(0)`, `max(10)` — uma casa decimal | `9.5` |
| `verdict` | string | sim | `min(20)` | `"Para quem já tem Elden Ring, a compra é obrigatória…"` |
| `pros` | string[] | sim | `min(1)`, cada item `min(3)` | `["Mapa vertical que recompensa cada desvio de rota"]` |
| `cons` | string[] | sim | `min(1)`, cada item `min(3)` | `["Algumas arenas recicladas do jogo base"]` |

Post com `review` aparece automaticamente na editoria `reviews`, ganha JSON-LD `Review` com `reviewRating` e selo de nota nos cards.

### 5.5 Exemplo completo e válido — matéria

```json
{
  "id": "1",
  "slug": "gta-vi-vice-city-nova-era",
  "title": "GTA VI: o retorno a Vice City e a nova era dos mundos abertos",
  "subtitle": "Lucia e Jason protagonizam a história mais ambiciosa da Rockstar — e cada frame dos trailers revela um nível de detalhe que redefine o gênero.",
  "category": "Games",
  "editorias": ["games"],
  "tags": ["gta-vi", "rockstar", "mundo-aberto"],
  "author": "Atlas",
  "publishedAt": "2026-12-05T09:00:00-03:00",
  "updatedAt": "2026-12-05T09:00:00-03:00",
  "readTimeMinutes": 8,
  "cover": {
    "src": "/images/posts/gta-vi-vice-city-nova-era.webp",
    "alt": "Lucia e Jason em Leonida: a Rockstar troca Los Santos pelo estado fictício que cerca a nova Vice City.",
    "caption": "Lucia e Jason em Leonida: a Rockstar troca Los Santos pelo estado fictício que cerca a nova Vice City.",
    "credit": "Rockstar Games"
  },
  "isHero": true,
  "isTrending": true,
  "isFeaturedReview": false,
  "status": "published",
  "sources": [
    { "name": "Rockstar Games — GTA VI (página oficial)", "url": "https://www.rockstargames.com/VI" }
  ],
  "contentHtml": "<p>Doze anos separam GTA V de sua sequência…</p><h2>Um mundo que respira</h2><p>…</p>"
}
```

### 5.6 Exemplo completo e válido — review (trecho com o bloco `review`)

```json
{
  "id": "4",
  "slug": "review-elden-ring-shadow-of-the-erdtree",
  "title": "Review: Elden Ring — Shadow of the Erdtree é uma expansão do tamanho de um jogo inteiro",
  "subtitle": "A Terra das Sombras concentra o melhor da FromSoftware: exploração vertical, chefes memoráveis e um mapa que recompensa cada desvio.",
  "category": "Reviews",
  "editorias": ["reviews"],
  "tags": ["games", "fromsoftware", "rpg", "review"],
  "author": "Atlas",
  "publishedAt": "2026-11-28T09:00:00-03:00",
  "updatedAt": "2026-11-28T09:00:00-03:00",
  "readTimeMinutes": 10,
  "cover": {
    "src": "/images/posts/review-elden-ring-shadow-of-the-erdtree.webp",
    "alt": "A Terra das Sombras, região inédita de Shadow of the Erdtree — maior que várias zonas do jogo base somadas.",
    "caption": "A Terra das Sombras, região inédita de Shadow of the Erdtree — maior que várias zonas do jogo base somadas.",
    "credit": "FromSoftware / Bandai Namco"
  },
  "isHero": false,
  "isTrending": true,
  "isFeaturedReview": true,
  "status": "published",
  "sources": [
    { "name": "Bandai Namco — Elden Ring: Shadow of the Erdtree (página oficial)", "url": "https://en.bandainamcoent.eu/elden-ring/elden-ring/shadow-of-the-erdtree" }
  ],
  "review": {
    "score": 9.5,
    "verdict": "Para quem já tem Elden Ring, a compra é obrigatória. Para quem nunca entrou nas Terras Intermédias, a edição completa é hoje a forma definitiva de experimentar o RPG mais importante da década.",
    "pros": [
      "Mapa vertical que recompensa cada desvio de rota",
      "Progressão nova que respeita o veterano sem apagar a build",
      "Chefes no padrão de excelência da FromSoftware"
    ],
    "cons": [
      "Algumas arenas recicladas do jogo base",
      "Picos de dificuldade pontuais em chefes opcionais"
    ]
  },
  "contentHtml": "<p>…</p>"
}
```

---

## 6. Fluxos operacionais

### 6.1 Ciclo semanal do Atlas

1. **Planejar** — `GET /api/muse/posts` (ou `muse-cli list`) para ver publicados/rascunhos; equilibrar editorias (Games, Cinema, Séries, Tecnologia, Reviews), evitar pauta duplicada e decidir Hero/Em Alta/Review da Semana. A pauta nasce da curadoria do Briefing Geek de sábado.
2. **Criar rascunho** — `muse-cli create-draft` (local) ou `POST /api/muse/posts` com `status: "draft"`. Preencher texto no guia de estilo do `MUSE_RULES.md`, com fontes primárias em `sources`.
3. **Imagem** — `muse-cli optimize-image` → conferir `cover.alt/caption/credit` (fluxo 6.2).
4. **Revisar** — `muse-cli review` (schema, fontes, links, imagens) + `npm run build` + `npm run test:e2e`. Nada publica com revisão vermelha.
5. **Aprovação** — publicação externa depende da aprovação editorial do Kauan (regra permanente do projeto, ver seção 7).
6. **Publicar** — `muse-cli publish` + commit/push (canal Git) **ou** `PATCH` com `status: "published"` (canal API).
7. **Revalidar** — `POST /api/revalidate` com `paths` da home, da matéria e da editoria. Conferir a matéria no ar e registrar o que foi publicado.

### 6.2 Upload e otimização de imagem

1. Receber/baixar a imagem original (fonte oficial, com crédito definido).
2. `node scripts/muse-cli.mjs optimize-image --input /tmp/capa.jpg --slug <slug>` → gera `public/images/posts/<slug>.webp` (16:9, ≤1280px).
3. Canal Git: commitar a imagem junto do JSON. Canal API: `POST /api/muse/media/upload` com o WebP gerado (≤ 2 MB).
4. Preencher `cover.src` com o caminho retornado e `alt/caption/credit` reais.
5. `muse-cli review --slug <slug>` confirma que a capa existe e é WebP.

### 6.3 Arquivamento

`muse-cli archive --slug <slug>` ou `PATCH {"slug":"<slug>","status":"archived"}` → revalidar `/` e a editoria. O arquivo JSON **permanece** no repo (histórico) — arquivar nunca é apagar.

### 6.4 Correção de matéria publicada

1. Editar via `muse-cli edit` ou `PATCH` (o `updatedAt` é atualizado automaticamente no PATCH; no CLI, rode `edit` que também atualiza).
2. `muse-cli review --slug <slug>`.
3. Commit com mensagem clara (`fix: corrige data de lançamento em <slug>`) ou, via API, seguir para o passo 4.
4. `POST /api/revalidate` com a rota da matéria. Erros factuais seguem a política do `MUSE_RULES.md`: corrige-se com registro, sem drama.

---

## 7. Segurança e limites

**O Atlas pode fazer sozinho (dentro destas regras):**
- Criar e editar rascunhos; otimizar e subir imagens de matérias; organizar tags/editorias e destaques (`isHero`, `isTrending`, `isFeaturedReview`).
- Revisar schema/SEO/links/imagens (`review`, build, E2E) e corrigir erros objetivos (typo, link quebrado, data errada com fonte).
- Arquivar matéria com pauta vencida, registrando o motivo.
- Revalidar cache após qualquer mudança aprovada.

**Exige confirmação explícita do Kauan:**
- **Publicar** matéria/review nova (aprovação editorial permanente do projeto).
- Deploy manual, push para produção fora do fluxo combinado e qualquer mudança de infraestrutura: variáveis de ambiente, chaves, domínios, projeto na Vercel.
- Excluir arquivos em massa, reescrever histórico Git, mudar a identidade visual fora do Design System v1.0.
- Contratar/integrar serviços externos (ex.: provedor de newsletter).

**Limites técnicos e auditoria:**
- A API não tem rate limit próprio hoje; o limite prático é o da Vercel. Opere em lote semanal, sem polling agressivo (a leitura de conteúdo é cacheada em memória no servidor).
- Toda mudança via Git é auditável pelo histórico de commits — mensagens claras e um assunto por commit.
- **Rollback:** conteúdo → `git revert` do commit (ou restaurar o JSON anterior) + revalidar; deploy → rollback para o deployment anterior no painel da Vercel. Nunca `git push --force` em `main`.
- A chave `MUSE_API_KEY` nunca aparece em logs, commits ou respostas — se aparecer, rotacione (seção 2.2).

---

## 8. Troubleshooting

| Sintoma | Causa provável | Como resolver |
| --- | --- | --- |
| `401 Não autorizado.` em `/api/muse/*` | Header ausente/errado ou env trocada sem redeploy | Conferir `x-muse-api-key` contra a env da Vercel; após trocar a env, fazer redeploy |
| `500 MUSE_API_KEY não configurada` | Env não existe no ambiente | Criar `MUSE_API_KEY` na Vercel (e no `.env.local`) e reiniciar/redeployar |
| `422 Schema inválido` com `issues` | Campo fora do Zod (slug, datas sem fuso, `cover.src` sem `.webp`, fonte sem https…) | Ler `issues[].path`/`message`, corrigir o campo indicado e reenviar; validar antes com `muse-cli review` |
| `409 Já existe um post com esse slug` | Slug duplicado | Escolher outro slug ou editar o existente via PATCH |
| Build quebra com `Post inválido em content/posts/…` | JSON commitado fora do schema | Rodar `node scripts/muse-cli.mjs review` e corrigir o arquivo apontado |
| Capa não aparece / fallback ASCII no ar | Arquivo ausente em `public/images/posts/` ou `cover.src` divergente | Rodar `optimize-image`, conferir nome = `<slug>.webp` e `cover.src` idêntico; revalidar |
| Upload retorna `413`/`415` | Imagem > 2 MB ou formato fora de WebP/JPEG/PNG | Otimizar com o CLI antes de subir |
| Publicou mas o site não atualizou | Cache ISR (1h) ainda válido | `POST /api/revalidate` com `/`, `/materia/<slug>` e `/editoria/<slug>`; conferir a resposta `revalidated` |
| Newsletter confirma mas não chega e-mail | Provedor ainda não integrado (estado conhecido) | Ver pendência na seção 3.7 — o contrato da rota está pronto para o provedor |
| `review` do CLI acusa hotlink | `<img src="http…">` dentro de `contentHtml` | Baixar a imagem, otimizar para WebP local e referenciar caminho interno — ou remover a imagem |

---

*Fim da especificação. Dúvidas de conduta editorial: `MUSE_RULES.md`. Dúvidas de design: `DESIGN.md` / `design-tokens.json`.*
