#!/usr/bin/env node
/**
 * migrate-to-supabase.mjs — migra content/posts/*.json + home-layout.json
 * para o Supabase (Postgres) via REST/PostgREST, sem SDK.
 *
 * Uso:
 *   SUPABASE_URL=https://<projeto>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=<service_role> \
 *   node scripts/migrate-to-supabase.mjs [--dry-run]
 *
 * Antes de rodar, valide os JSONs com a mesma regra do build:
 *   node scripts/muse-cli.mjs review
 *
 * O script também valida cada post aqui (espelho das regras do PostSchema
 * em src/lib/content.ts: campos obrigatórios, slug kebab-case, enums de
 * category/status/dateRule, capa com alt/caption/credit, ao menos 1 fonte
 * primária em https, contentHtml com 200+ caracteres, review 0–10).
 * Exceção deliberada ao PostSchema: cover.src aceita tanto o caminho local
 * legado (/images/posts/*.webp) quanto a URL do Supabase Storage
 * (.../storage/v1/object/public/covers/*.webp), porque após a migração as
 * capas passam a ser servidas pelo Storage — o Zod atual rejeitaria essas
 * URLs (ver pendência no relatório).
 *
 * Idempotente: upsert por slug (posts) e por id=1 (home_layout). Re-rodar
 * não duplica nada — só atualiza o que mudou.
 *
 * Sem credenciais no repositório: as chaves vivem só nas variáveis de
 * ambiente acima. Sem SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY o script
 * falha com mensagem clara e não faz nenhuma requisição.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const HOME_LAYOUT_FILE = path.join(ROOT, 'content', 'home-layout.json');

const DRY_RUN = process.argv.includes('--dry-run');

const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!DRY_RUN && (!SUPABASE_URL || !SERVICE_KEY)) {
  console.error(
    'Erro: faltam variáveis de ambiente.\n' +
      'Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY antes de rodar, por exemplo:\n' +
      '  SUPABASE_URL=https://<projeto>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<service_role> node scripts/migrate-to-supabase.mjs\n' +
      'Ou rode com --dry-run para validar os JSONs sem tocar no banco.',
  );
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Validação (espelho do PostSchema — src/lib/content.ts)              */
/* ------------------------------------------------------------------ */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORIES = ['Games', 'Cinema', 'Séries', 'Tecnologia', 'Reviews'];
const STATUSES = ['draft', 'published', 'archived'];
const DATE_RULES = ['published', 'updated', 'revisited'];

function fail(slug, msg) {
  throw new Error(`Post inválido (${slug}): ${msg}`);
}

function validatePost(p, file) {
  const slug = p.slug ?? file;
  if (typeof p.id !== 'string' || !p.id) fail(slug, 'id obrigatório');
  if (typeof p.slug !== 'string' || !SLUG_RE.test(p.slug)) fail(slug, 'slug deve ser kebab-case');
  if (typeof p.title !== 'string' || p.title.length < 10) fail(slug, 'title com menos de 10 caracteres');
  if (typeof p.subtitle !== 'string' || p.subtitle.length < 20) fail(slug, 'subtitle com menos de 20 caracteres');
  if (!CATEGORIES.includes(p.category)) fail(slug, `category inválida: ${p.category}`);
  if (!Array.isArray(p.editorias) || p.editorias.length < 1 || p.editorias.length > 1) {
    fail(slug, 'editorias deve ter exatamente 1 item');
  }
  if (typeof p.author !== 'string' || p.author.length < 2) fail(slug, 'author obrigatório');
  for (const f of ['publishedAt', 'updatedAt']) {
    if (Number.isNaN(Date.parse(p[f]))) fail(slug, `${f} não é uma data válida`);
  }
  if (p.dateRule !== undefined && !DATE_RULES.includes(p.dateRule)) fail(slug, `dateRule inválido: ${p.dateRule}`);
  if (!Number.isInteger(p.readTimeMinutes) || p.readTimeMinutes <= 0) {
    fail(slug, 'readTimeMinutes deve ser inteiro positivo');
  }
  const cover = p.cover ?? {};
  // cover.src aceita o caminho local legado OU a URL do Supabase Storage
  // (pós-migração as capas passam a ser servidas pelo Storage; o Zod de
  // src/lib/content.ts ainda exige o caminho local — ver pendência no
  // relatório). Formatos aceitos:
  //   /images/posts/<slug>.webp
  //   https://<projeto>.supabase.co/storage/v1/object/public/covers/<slug>.webp
  const coverLocal = typeof cover.src === 'string' && cover.src.startsWith('/images/posts/') && cover.src.endsWith('.webp');
  const coverStorage =
    typeof cover.src === 'string' &&
    /^https:\/\/[^/]+\/storage\/v1\/object\/public\/covers\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(cover.src);
  if (!coverLocal && !coverStorage) {
    fail(slug, 'cover.src deve ser /images/posts/*.webp ou URL do Supabase Storage .../covers/*.webp');
  }
  if (typeof cover.alt !== 'string' || cover.alt.length < 10) fail(slug, 'cover.alt obrigatório (mín. 10 caracteres)');
  if (typeof cover.caption !== 'string' || cover.caption.length < 10) fail(slug, 'cover.caption obrigatória (mín. 10)');
  if (typeof cover.credit !== 'string' || cover.credit.length < 2) fail(slug, 'cover.credit obrigatório');
  if (!STATUSES.includes(p.status)) fail(slug, `status inválido: ${p.status}`);
  if (!Array.isArray(p.sources) || p.sources.length < 1) fail(slug, 'ao menos 1 fonte primária é obrigatória');
  for (const s of p.sources) {
    if (typeof s.url !== 'string' || !s.url.startsWith('https://')) fail(slug, `fonte sem https: ${s.name ?? s.url}`);
  }
  if (p.review !== undefined) {
    if (typeof p.review.score !== 'number' || p.review.score < 0 || p.review.score > 10) {
      fail(slug, 'review.score fora de 0–10');
    }
    if (typeof p.review.verdict !== 'string' || p.review.verdict.length < 20) fail(slug, 'review.verdict curto demais');
    if (!p.review.pros?.length || !p.review.cons?.length) fail(slug, 'review sem prós/contras');
  }
  if (typeof p.contentHtml !== 'string' || p.contentHtml.length < 200) {
    fail(slug, 'contentHtml com menos de 200 caracteres');
  }
  return p;
}

/* ------------------------------------------------------------------ */
/* Mapeamento JSON (camelCase) -> colunas (snake_case)                  */
/* ------------------------------------------------------------------ */

function toRow(p) {
  return {
    id: p.id,
    slug: p.slug,
    kicker: p.kicker ?? null,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    editorias: p.editorias,
    tags: p.tags ?? [],
    author: p.author,
    published_at: p.publishedAt,
    updated_at: p.updatedAt,
    date_rule: p.dateRule ?? 'published',
    read_time_minutes: p.readTimeMinutes,
    cover: p.cover,
    is_hero: p.isHero ?? false,
    is_trending: p.isTrending ?? false,
    is_featured_review: p.isFeaturedReview ?? false,
    status: p.status,
    sources: p.sources,
    corrections: p.corrections ?? [],
    ficha: p.ficha ?? null,
    review: p.review ?? null,
    affiliate_links: p.affiliateLinks ?? null,
    blocks: p.blocks ?? null,
    content_html: p.contentHtml,
  };
}

/* ------------------------------------------------------------------ */
/* PostgREST                                                           */
/* ------------------------------------------------------------------ */

async function upsert(table, rows, onConflict) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: 'POST',
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`PostgREST ${table} -> HTTP ${res.status}: ${body.slice(0, 500)}`);
  }
}

/* ------------------------------------------------------------------ */
/* Execução                                                            */
/* ------------------------------------------------------------------ */

const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.json')).sort();
const posts = files.map((file) => {
  const raw = JSON.parse(fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8'));
  return validatePost(raw, file);
});
console.log(`Validados ${posts.length} posts de content/posts/.`);

const rows = posts.map(toRow);

const layoutRaw = JSON.parse(fs.readFileSync(HOME_LAYOUT_FILE, 'utf-8'));
const layoutRow = {
  id: 1,
  edition_number: layoutRaw.editionNumber,
  lead_slug: layoutRaw.leadSlug ?? null,
  column_slugs: layoutRaw.columnSlugs ?? [],
  highlights_slugs: layoutRaw.highlightsSlugs ?? [],
  featured_review_slug: layoutRaw.featuredReviewSlug ?? null,
  ticker_slugs: layoutRaw.tickerSlugs ?? [],
  // Carimbo da migração: o job semanal (docs/ops/atlas-weekly-home-job.md)
  // reescreve essa linha e usa updated_at para saber quando a home mudou.
  // O default now() da coluna e o trigger home_layout_set_updated_at já
  // cobrem insert/update no banco; o valor explícito aqui deixa o carimbo
  // registrado pelo próprio script de migração.
  updated_at: new Date().toISOString(),
};
if (typeof layoutRow.edition_number !== 'number') {
  throw new Error('home-layout.json inválido: editionNumber deve ser número');
}

if (DRY_RUN) {
  console.log(`[dry-run] ${rows.length} posts prontos para upsert por slug.`);
  console.log(`[dry-run] home_layout edição ${layoutRow.edition_number} pronta para upsert (id=1).`);
  console.log('[dry-run] Nenhuma requisição foi feita.');
  process.exit(0);
}

await upsert('posts', rows, 'slug');
console.log(`Upsert de ${rows.length} posts concluído (on_conflict=slug).`);

await upsert('home_layout', [layoutRow], 'id');
console.log(`Upsert de home_layout concluído (edição ${layoutRow.edition_number}, id=1).`);

console.log('Migração concluída.');
