# Éter Geek — Migração para o Supabase: relatório

> Projeto Supabase: `etergeek`, região us-east-1, plano Free.
> Bucket público: `covers`. Envs na Vercel (3 ambientes):
> `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
> Atenção: as chaves legadas (anon/service_role) serão aposentadas no
> início de 2027 em favor das chaves Publishable/Secret — migrar antes.

## Status

| Parte | Estado |
|---|---|
| Leitura (home, matéria, editorias, RSS, sitemap) | Supabase (`src/lib/supabase.ts` + cache em `src/lib/content.ts`) |
| `POST /api/muse/weekly-home` (job semanal da home) | Supabase (`home_layout`, via REST) |
| `/api/views` e `/api/events` (métricas, sem PII) | Supabase (`post_views`, `events`) |
| Seção "Mais lidas" | Supabase (`src/lib/most-read.ts`) |
| **Escrita `POST/PATCH /api/muse/posts`** | **Supabase — migrado nesta etapa (ver abaixo)** |
| `POST /api/muse/media/upload` (capas) | **Supabase Storage — migrado nesta etapa (ver abaixo)** |
| Conteúdo (`content/posts/*.json`, `content/home-layout.json`) | Espelho/seed local; a leitura não usa mais estes arquivos |

## Escrita `/api/muse/posts` — o que mudou (2026-12-06)

Antes, POST/PATCH gravavam `content/posts/<slug>.json` via `fs` — um
post criado por eles não aparecia no site, porque a leitura já vinha
do Supabase. Decisão do dono: migrar os endpoints, não desligá-los.

- `src/app/api/muse/posts/route.ts` — POST e PATCH agora leem e
  gravam na tabela `posts` via cliente service role.
  - Contratos preservados: métodos, payloads, códigos (201/200/400/
    401/404/409/422/500) e autenticação `x-muse-api-key`.
  - POST: valida com `PostSchema` (422 se inválido), 409 se o slug já
    existe (checagem prévia + 23505 em corrida), insert na tabela.
  - PATCH: lê a linha atual por slug (404 se não existe), faz merge
    com o body, revalida com `PostSchema` (422 se inválido) e dá
    update por slug (404 se a linha sumiu entre leitura e escrita).
  - `updated_at` é automático (trigger `set_updated_at` em
    `supabase/migrations/0001_schema.sql`); o valor enviado é ignorado
    pelo banco.
  - Após gravar: `clearPostsCache()` + `refreshPostsFromSupabase()`
    (aquece o cache para a próxima leitura já ver o post).
  - GET não mudou (já lia do cache Supabase).
- `src/lib/supabase.ts` — novos:
  - `mapArticleToPostRow(article)` — inverso de
    `mapPostRowToArticle` (camelCase → snake_case).
  - `fetchPostRowBySlug`, `insertPostRow`, `updatePostRowBySlug`,
    `isUniqueViolation` (23505).
- `tests/unit/muse-posts-route.test.ts` — 13 testes novos (mock
  Supabase em memória): criar (201 + GET encontra), slug duplicado
  (409, inclusive id duplicado com outro slug), payload inválido
  (422), JSON inválido (400), sem chave (401), chave errada (401),
  `MUSE_API_KEY` ausente (500), PATCH ok/404/400/422, GET lista com
  filtro e 404, falha do Supabase na escrita (500 genérico, erro real
  só no log do servidor), round-trip do mapeamento.
- Schema (`supabase/migrations/0001_schema.sql`) **não foi alterado**.

Validação local: `vitest run` 14 arquivos / 105 testes ✓ ·
`tsc --noEmit` ✓ · `npm run build` ✓ · `muse-cli review` limpo ✓.

## Upload de mídia `/api/muse/media/upload` — o que mudou (2026-12-06)

Antes, POST gravava a imagem em `public/images/posts/` via `fs` —
no Vercel serverless esse disco é efêmero, então o upload não
persistia em produção. Decisão: apontar o upload para o bucket
`covers` do Supabase Storage (o mesmo usado por
`scripts/upload-covers.mjs`).

- `src/lib/supabase.ts` — novos:
  - `COVERS_BUCKET = 'covers'`.
  - `getCoverPublicUrl(path)` — URL pública do objeto (CDN do Storage).
  - `uploadCoverToStorage(path, bytes, contentType)` — upload com
    `upsert: true` (reenviar o mesmo caminho sobrescreve, como o
    `fs.writeFileSync` fazia) e devolve a URL pública; lança erro
    quando o Storage falha.
- `src/app/api/muse/media/upload/route.ts` — mesma rota, mesmo
  método (multipart `file` + `slug`), mesma autenticação
  `x-muse-api-key` e mesmas validações (WebP/JPEG/PNG, máx. 2 MB,
  415/413). Mudanças:
  - O armazenamento é o Storage, não o filesystem — nenhum `fs`/`path`
    local restante na rota.
  - O retorno continua `{ ok: true, src }` (201), mas `src` agora é
    a URL pública do Storage
    (`https://<project-ref>.supabase.co/storage/v1/object/public/covers/<arquivo>`).
  - `slug` passou a ser opcional: com slug válido, o nome é
    `<slug>.<ext>`; sem slug (ou vazio), o nome é gerado
    (`upload-<timestamp>-<hex>.<ext>`), seguro e único.
  - Falha do Storage (ou envs ausentes) → 500 genérico, detalhe real
    só no log do servidor.
- `tests/unit/muse-media-upload-route.test.ts` — 11 testes novos
  (mock do Storage em memória): upload com slug (201 + URL pública +
  objeto gravado com o Content-Type certo), reenvio do mesmo slug
  (upsert, sem duplicar), sem slug (nome único), JPEG/PNG com a
  extensão correspondente, tipo inválido (415), acima de 2 MB (413),
  sem file (400), slug inválido (400), sem chave / chave errada
  (401), `MUSE_API_KEY` ausente (500), falha do Storage (500
  genérico, sem vazar o detalhe).
- Schema (`supabase/migrations/0001_schema.sql`) **não foi alterado**.

Validação local: `vitest run` 15 arquivos / 116 testes ✓ ·
`tsc --noEmit` ✓ · `npm run build` ✓ · `muse-cli review` limpo ✓.

## O que testar em staging (antes do deploy em produção)

1. Aplicar as migrations `supabase/migrations/0001_schema.sql`,
   `0002_storage.sql` e `0003_cover_storage_urls.sql` no projeto
   real e rodar `scripts/migrate-to-supabase.mjs` (28 posts + layout).
2. Com as envs `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` /
   `MUSE_API_KEY` configuradas:
   - `POST /api/muse/posts` com post válido → 201; a matéria abre
     em `/materia/<slug>` após revalidação.
   - Mesmo slug de novo → 409.
   - `PATCH /api/muse/posts` com campo novo → 200 e conteúdo
     atualizado na página.
   - Sem `x-muse-api-key` → 401; payload inválido → 422.
3. Confirmar que a home, o RSS e o sitemap refletem os posts do
   banco (não os JSONs locais).
4. Confirmar que nenhum arquivo em `content/posts/` é alterado
   pelas chamadas acima.
5. `POST /api/muse/media/upload` com imagem WebP + slug → 201 e
   `src` com a URL pública do bucket `covers`; abrir a URL e
   conferir a imagem. Sem slug → 201 com nome gerado. Confirmar
   que nenhum arquivo novo aparece em `public/images/posts/`.

## Pendente (fora desta etapa)

- Migrar as chaves legadas do Supabase (anon/service_role) para as
  chaves Publishable/Secret antes do início de 2027.
