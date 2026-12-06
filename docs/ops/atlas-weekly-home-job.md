# Atlas — Job semanal da home (Éter Geek + Supabase)

Job de autonomia do Atlas: toda semana, ler as métricas do Supabase e
reescrever a `home_layout` (linha única, `id = 1`) com a próxima edição da
home. Este documento é a instrução exata para o cron do agente principal.
O executor é `scripts/atlas-weekly-home.mjs` (ou, via HTTP,
`POST /api/muse/weekly-home`). Nada aqui roda contra dados inventados:
sem métricas suficientes, o job NÃO reescreve nada e diz o que falta.

- **Cadência proposta:** 1× por semana, segunda-feira 09h00
  (America/Sao_Paulo), depois da pauta semanal. Cadência a confirmar pelo
  Kauan; o job é idempotente (repetir sem mudança não reescreve nem
  incrementa a edição — ver §6).
- **Fonte de verdade da home:** tabela `home_layout` no Supabase, montada
  em tempo de leitura por `buildHomeEdition()` (`src/lib/cms/home-layout.ts`).
  A home é `revalidate = 60` (`src/app/page.tsx`).

## 1. Pré-requisitos

| Item | Valor |
| --- | --- |
| `SUPABASE_URL` | URL do projeto Supabase (env do servidor; placeholder, nunca commitar valor real) |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `service_role` (env do servidor; **só server-side**, nunca `NEXT_PUBLIC_*`, nunca em logs, commits ou relatórios) |
| `MUSE_API_KEY` | Só para a rota HTTP; mesmo padrão das rotas `/api/muse/*` existentes (header `x-muse-api-key`, ver `src/lib/muse-auth.ts`) |
| Linha da home | `home_layout` com **uma única linha, `id = 1`** |

Sem `SUPABASE_URL` ou `SUPABASE_SERVICE_ROLE_KEY`, o script falha com
mensagem clara e exit 1, sem tocar em nada. A rota HTTP responde 500
nesse caso, sem expor valores.

## 2. Tabelas e colunas assumidas

As tabelas `home_layout`, `post_views` e `events` são as definidas para a
migração. Para `posts`, as colunas abaixo são as do schema do repo
(`PostSchema`, `src/lib/content.ts`) e **precisam ser confirmadas no
Supabase real antes da primeira execução** (ver Pendências, §8):

| Tabela | Colunas usadas pelo job |
| --- | --- |
| `posts` | `slug` (PK), `title`, `category` (`Games` \| `Cinema` \| `Séries` \| `Tecnologia` \| `Reviews`), `editorias` (`text[]`, 1 valor: `games` \| `cinema` \| `series` \| `tecnologia` \| `reviews`), `published_at` (timestamptz), `status` (`published` \| `draft` \| `archived`), `review` (jsonb, `NULL` quando não é review) |
| `home_layout` | `id`, `edition_number`, `lead_slug`, `column_slugs` (`text[]`), `highlights_slugs` (`text[]`), `featured_review_slug` (nullable), `ticker_slugs` (`text[]`) |
| `post_views` | `slug` (PK), `views` (acumulado, não diário), `updated_at` |
| `events` | `id`, `type`, `slug` (nullable), `target`, `created_at` |

Tipos de evento usados: `lead_click`, `card_click`, `ticker_click`
(cliques em elementos da home) e `home_view` (uma linha por visualização
da home, `slug` NULL, `target` `/`). **Se `home_view` ainda não é
instrumentado, o CTR da home é "sem dados"** — o job não inventa o
denominador (ver §3). Alternativa aceita, se existir: `type =
'page_view' AND target = '/'`; o relatório diz qual fonte foi usada.

> Janelas (`7`/`14`/`30` dias) são relativas a `now()`, portanto o fuso
> não altera o cálculo. Datas do relatório são exibidas em
> America/Sao_Paulo (BRT).

## 3. Fórmulas exatas

- **Top 5 views:** `post_views.views` (acumulado) dos posts com
  `status = 'published'`, ordem `views DESC`, desempate `published_at
  DESC` (mais recente vence), depois `slug ASC`.
- **Top 5 cliques (por type/slug):** `COUNT(*)` de `events` na semana
  (`created_at >= now() - interval '7 days'`, `type LIKE '%_click'`),
  agrupado por `(type, slug)`, ordem `clicks DESC`, desempate
  `MAX(created_at) DESC`, depois `slug ASC`.
- **CTR da home (fórmula exata com as tabelas disponíveis):**
  `CTR_home = (lead_click + card_click na semana) / (home_view na semana)`,
  ou seja, `COUNT(*) FILTER (WHERE type IN ('lead_click','card_click'))
  / COUNT(*) FILTER (WHERE type = 'home_view')`, ambos com `created_at >=
  now() - interval '7 days'`. Resultado em % com 2 casas. Se
  `home_view = 0` (não instrumentado ou sem views na semana), CTR é
  `NULL` e o relatório traz **"CTR da home: sem dados (home_view não
  instrumentado ou zerado na semana)"** — nunca `0%` inventado.
- **CTR por post (usado no ranking da coluna e no pior CTR):**
  `CTR(slug) = cliques na semana no slug (qualquer `type LIKE '%_click'`)
  / views acumuladas do slug em post_views`. É um proxy declarado:
  numerador semanal sobre denominador acumulado; serve para comparar
  posts entre si, não como taxa real de conversão. `views = 0` ou
  ausente → post fora do ranking de CTR (não divide por zero).
- **Pior CTR da home:** menor `CTR(slug)` entre os slots distintos da
  edição **anterior** (`lead_slug + column_slugs + highlights_slugs`,
  sem o ticker, que pode repetir slugs). Desempate: menos cliques na
  semana, depois `slug ASC`. Só entram slugs com `views > 0`; se nenhum
  tiver views, o relatório traz "pior CTR: sem dados".

## 4. Regras de decisão (layout novo)

Ordem de alocação do `buildHomeEdition()`: lead → featuredReview →
column (3) → highlights (3) → latest. **Deduplicação estrita:** um slug
só pode ocupar um slot entre lead, featuredReview, column e highlights.
O ticker é a única exceção autorizada (pode repetir slugs da home).
O job aplica a dedup **antes** de escrever: cada escolha exclui os slugs
já escolhidos; se um ranking esvaziar, usa o preenchimento abaixo e
sinaliza no relatório.

| Slot | Regra | Desempate |
| --- | --- | --- |
| `lead_slug` | Entre os publicados nos **últimos 14 dias**, sem `review`, o de **mais views** acumuladas. | `views DESC`, `published_at DESC`, `slug ASC` |
| `highlights_slugs` (3) | Publicados nos **últimos 30 dias**, top 3 por views. | `views DESC`, `published_at DESC`, `slug ASC` |
| `column_slugs` (3) | **Guias**: `category = 'Tecnologia'` OU `'tecnologia' = ANY(editorias)` (no repo, a categoria Tecnologia concentra os guias/comparativos de hardware), com `views > 0`, ordenados por **CTR por post DESC**. | `CTR DESC`, `views DESC`, `published_at DESC`, `slug ASC` |
| `ticker_slugs` (5) | 5 slugs **mais clicados da semana** (soma de todos os tipos `%_click`), só posts publicados. Pode repetir lead/column/highlights. | `clicks DESC`, `MAX(created_at) DESC` (clique mais recente), `slug ASC` |
| `featured_review_slug` | Review (`review IS NOT NULL`) publicada nos **últimos 30 dias** com mais views. Pode ser `NULL` se não houver review elegível. | `views DESC`, `published_at DESC`, `slug ASC` |
| `edition_number` | Atual + 1, **só quando o layout muda** (ver §6). | — |

Preenchimentos (sempre sinalizados no relatório com `fallback:`):

- **Lead sem candidato nos últimos 14 dias:** post publicado com mais
  views no geral (sem corte de data). Se não houver nenhum publicado
  com views, o job NÃO reescreve (ver §5).
- **Highlights com menos de 3 no corte de 30 dias:** completa com os
  publicados mais vistos no geral, excluindo os já escolhidos.
- **Column com menos de 3 guias com CTR:** completa com os guias mais
  vistos (excluindo escolhidos); se ainda faltar, completa com os
  publicados mais vistos (excluindo escolhidos).
- **Ticker com menos de 5 clicados na semana:** completa com os
  publicados mais vistos, excluindo os já no ticker. Semana sem nenhum
  clique → ticker = top 5 views, sinalizado.
- **Review sem candidato nos últimos 30 dias:** review mais vista no
  geral; se não houver nenhuma review publicada, `featured_review_slug
  = NULL` (o `buildHomeEdition` resolve o fallback sozinho).

## 5. Trava de segurança (quando NÃO reescrever)

O job NÃO faz o UPDATE e imprime o relatório dizendo o que falta quando:

1. Faltam as envs do §1 (erro, exit 1).
2. Não existe a linha `home_layout` com `id = 1` (erro, exit 1 — o job
   nunca cria a linha sozinho).
3. **Menos de 3 posts publicados com `views > 0`** em `post_views`
   (exit 0, status `SEM_MUDANCA`).
4. Não há candidato a lead nem com o fallback (exit 0, status
   `SEM_MUDANCA`).
5. Algum slug escolhido não existe entre os publicados, ou falha a
   validação kebab-case (erro, exit 1, sem UPDATE).

## 6. Idempotência e escrita

- Se o layout calculado for **idêntico** ao atual (mesmos 6 campos),
  o job NÃO faz UPDATE, NÃO incrementa `edition_number` e relata
  `SEM_MUDANCA — layout já reflete as métricas`.
- Escrita via REST do Supabase (o script) ou SQL (manual): `PATCH
  /rest/v1/home_layout?id=eq.1` com `Prefer: return=representation`,
  conferindo que exatamente 1 linha voltou. Equivalente SQL em §7 (Q9).
- Após uma mudança efetiva, revalidar a home: `POST /api/revalidate`
  com `{"paths":["/"]}` e header `x-muse-api-key`. A rota HTTP
  `/api/muse/weekly-home` já faz isso internamente; no caminho por
  script, o cron faz o passo extra (ver §8 do comando).
- **Rollback:** o relatório traz o layout anterior completo; para
  voltar, rode a Q9 com os valores anteriores e `edition_number`
  anterior + 1 (a edição nunca volta — só anda para frente).

## 7. Queries SQL exatas

Q1 — top 5 views:

```sql
SELECT p.slug, p.title, pv.views
FROM post_views pv
JOIN posts p ON p.slug = pv.slug
WHERE p.status = 'published'
ORDER BY pv.views DESC, p.published_at DESC
LIMIT 5;
```

Q2 — top 5 cliques da semana, por type/slug:

```sql
SELECT type, slug, COUNT(*) AS clicks
FROM events
WHERE created_at >= now() - interval '7 days'
  AND type LIKE '%_click'
GROUP BY type, slug
ORDER BY clicks DESC, MAX(created_at) DESC
LIMIT 5;
```

Q3 — ticker: 5 slugs mais clicados da semana:

```sql
SELECT slug, COUNT(*) AS clicks, MAX(created_at) AS last_click
FROM events
WHERE created_at >= now() - interval '7 days'
  AND type LIKE '%_click'
GROUP BY slug
ORDER BY clicks DESC, last_click DESC, slug ASC
LIMIT 5;
```

Q4 — CTR da home (fórmula do §3):

```sql
SELECT
  COUNT(*) FILTER (WHERE type IN ('lead_click', 'card_click')) AS home_clicks,
  COUNT(*) FILTER (WHERE type = 'home_view') AS home_views,
  CASE WHEN COUNT(*) FILTER (WHERE type = 'home_view') > 0
    THEN COUNT(*) FILTER (WHERE type IN ('lead_click', 'card_click'))::float
       / COUNT(*) FILTER (WHERE type = 'home_view')
    ELSE NULL END AS ctr_home
FROM events
WHERE created_at >= now() - interval '7 days';
```

Q5 — highlights (top 3 views, últimos 30 dias):

```sql
SELECT p.slug, p.title, pv.views
FROM posts p
JOIN post_views pv ON pv.slug = p.slug
WHERE p.status = 'published'
  AND p.published_at >= now() - interval '30 days'
ORDER BY pv.views DESC, p.published_at DESC
LIMIT 3;
```

Q6 — lead (mais visto, últimos 14 dias, sem review):

```sql
SELECT p.slug, p.title, COALESCE(pv.views, 0) AS views, p.published_at
FROM posts p
LEFT JOIN post_views pv ON pv.slug = p.slug
WHERE p.status = 'published'
  AND p.published_at >= now() - interval '14 days'
  AND p.review IS NULL
ORDER BY COALESCE(pv.views, 0) DESC, p.published_at DESC
LIMIT 1;
```

Q7 — column: guias por CTR (cliques da semana / views acumuladas):

```sql
WITH clicks AS (
  SELECT slug, COUNT(*) AS clicks_7d
  FROM events
  WHERE type LIKE '%_click'
    AND created_at >= now() - interval '7 days'
  GROUP BY slug
)
SELECT p.slug, p.title, COALESCE(pv.views, 0) AS views,
       COALESCE(c.clicks_7d, 0) AS clicks_7d,
       COALESCE(c.clicks_7d, 0)::float / pv.views AS ctr
FROM posts p
JOIN post_views pv ON pv.slug = p.slug
LEFT JOIN clicks c ON c.slug = p.slug
WHERE p.status = 'published'
  AND (p.category = 'Tecnologia' OR 'tecnologia' = ANY(p.editorias))
  AND pv.views > 0
ORDER BY ctr DESC, pv.views DESC, p.published_at DESC
LIMIT 3;
```

Q8 — featured review (mais vista, últimos 30 dias):

```sql
SELECT p.slug, p.title, pv.views
FROM posts p
JOIN post_views pv ON pv.slug = p.slug
WHERE p.status = 'published'
  AND p.review IS NOT NULL
  AND p.published_at >= now() - interval '30 days'
ORDER BY pv.views DESC, p.published_at DESC
LIMIT 1;
```

Q9 — UPDATE da edição (equivalente exato do que o script faz via REST):

```sql
UPDATE home_layout
SET edition_number = <edition_atual + 1>,
    lead_slug = '<slug>',
    column_slugs = ARRAY['<guia1>', '<guia2>', '<guia3>'],
    highlights_slugs = ARRAY['<h1>', '<h2>', '<h3>'],
    featured_review_slug = '<slug>' /* ou NULL */,
    ticker_slugs = ARRAY['<t1>', '<t2>', '<t3>', '<t4>', '<t5>']
WHERE id = 1;
```

Q10 — pior CTR da home (slots da edição anterior; substituir os
`<...>` pelos slugs atuais antes de rodar):

```sql
WITH slots(slug) AS (
  VALUES ('<lead>'), ('<col1>'), ('<col2>'), ('<col3>'),
         ('<h1>'), ('<h2>'), ('<h3>')
),
clicks AS (
  SELECT slug, COUNT(*) AS clicks_7d
  FROM events
  WHERE type LIKE '%_click'
    AND created_at >= now() - interval '7 days'
  GROUP BY slug
)
SELECT s.slug, COALESCE(pv.views, 0) AS views,
       COALESCE(c.clicks_7d, 0) AS clicks_7d,
       CASE WHEN COALESCE(pv.views, 0) > 0
         THEN COALESCE(c.clicks_7d, 0)::float / pv.views
         ELSE NULL END AS ctr
FROM slots s
LEFT JOIN post_views pv ON pv.slug = s.slug
LEFT JOIN clicks c ON c.slug = s.slug
WHERE COALESCE(pv.views, 0) > 0
ORDER BY ctr ASC NULLS LAST, clicks_7d ASC, s.slug ASC
LIMIT 1;
```

## 8. Como o cron chama o job

Opção A — script (recomendado: roda fora da Vercel, sem depender do
deploy; envs injetadas pelo cofre seguro do agente, nunca no texto do
cron nem no chat):

```bash
cd ~/workspace/eg-supabase-build && node scripts/atlas-weekly-home.mjs
```

Teste sem escrever nada:

```bash
cd ~/workspace/eg-supabase-build && node scripts/atlas-weekly-home.mjs --dry-run
```

Se o relatório disser `ATUALIZADO`, o cron então revalida a home:

```bash
curl -s -X POST "$BASE/api/revalidate" -H "x-muse-api-key: $MUSE_API_KEY" -H "Content-Type: application/json" -d '{"paths":["/"]}'
```

com `$BASE` = `https://etergeek.com.br`. O relatório do script vai
para o stdout e o cron o entrega ao Kauan.

Opção B — rota HTTP (o deploy precisa estar no ar; revalida sozinho):

```bash
curl -s -X POST "$BASE/api/muse/weekly-home" -H "x-muse-api-key: $MUSE_API_KEY"
```

Dry-run por HTTP: `POST "$BASE/api/muse/weekly-home?dry=1"`. A rota
exige `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` nas envs da Vercel
(server-only). Resposta JSON: `{ ok, changed, dry_run, edition_number,
report, layout, previous }`; sem chave → 401; sem envs Supabase → 500.

## 9. Relatório

O job imprime em Markdown, no stdout:

```markdown
# Atlas — Job semanal da home — <data BRT>
Período: <7 dias> · Edição atual: N → nova: N+1 (ou "sem mudança")
Status: ATUALIZADO | SEM_MUDANCA | SEM_DADOS (motivo)
## Top 5 mais vistas
## Top 5 cliques da semana
## CTR da home
## Pior CTR da home
## Mudanças no layout (antes → depois, com fallback: sinalizado)
```

O relatório nunca contém chaves, URLs do Supabase ou valores de env.

## 10. Pendências (não resolvidas por este job)

1. **Confirmar as colunas de `posts` no Supabase real**
   (`category`, `editorias`, `published_at`, `status`, `review`) — o
   script assume os nomes do schema do repo e tem fallback apenas para
   a ausência da coluna `review`. Se os nomes reais diferirem, ajustar
   a constante `POSTS_SELECT` no script (um só lugar) e as queries Q1–Q8.
2. **Instrumentar `home_view`** (1 evento por visualização da home,
   `slug` NULL, `target` `/`) — sem ele, o CTR da home é "sem dados".
   Confirmar também os tipos exatos de clique (`lead_click`,
   `card_click`, `ticker_click`).
3. **Cadastrar `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`** nas envs
   da Vercel (server-only) e no cofre do agente; incluir os nomes no
   `.env.example` (arquivo existente — edição fora do escopo deste job).
4. **Leitura de `home_layout`**: `getHomeEdition()` já lê a tabela
   `home_layout` do Supabase (adaptador migrado) — o UPDATE do job
   muda o site no ar após revalidate de `/`.
5. **`home_layout` TEM `updated_at`** (`timestamptz not null default
   now()`) com trigger `home_layout_set_updated_at` que o atualiza em
   todo UPDATE — o job não precisa gravá-lo manualmente.
6. Este job **não publica nem edita matérias** — só reordena a home.
   Publicação continua exigindo aprovação editorial do Kauan
   (`MUSE_RULES.md`).
