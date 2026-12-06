#!/usr/bin/env node
/**
 * atlas-weekly-home — job semanal autônomo da home do Éter Geek.
 *
 * Lê métricas do Supabase (post_views + events), calcula o layout da
 * próxima edição da home e faz o UPDATE em home_layout (id = 1).
 * Imprime o relatório em Markdown no stdout (o cron captura e entrega).
 *
 * Uso:
 *   node scripts/atlas-weekly-home.mjs [--dry-run]
 *
 * Envs obrigatórias (nunca commitar valores reais, nunca logá-las):
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 *
 * Regras (detalhe em docs/ops/atlas-weekly-home-job.md):
 * - lead: mais visto entre os publicados nos últimos 14 dias, sem review.
 * - highlights: top 3 views dos últimos 30 dias.
 * - column: 3 guias (category Tecnologia ou editoria tecnologia) por CTR
 *   (cliques da semana / views acumuladas).
 * - ticker: 5 slugs mais clicados da semana.
 * - featuredReview: review mais vista dos últimos 30 dias (ou NULL).
 * - edition_number: atual + 1, só quando o layout muda (idempotente).
 * - Trava: menos de 3 posts com views > 0, ou sem candidato a lead,
 *   ou sem a linha id = 1 -> NÃO reescreve; o relatório diz o que falta.
 * - Deduplicação estrita entre lead / featuredReview / column /
 *   highlights (o ticker pode repetir slugs — exceção do buildHomeEdition).
 *
 * Exit codes: 0 = ok (inclusive SEM_MUDANCA / SEM_DADOS); 1 = erro de
 * configuração ou escrita (envs, linha inexistente, slug inválido, HTTP).
 */

const BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const DRY_RUN = process.argv.includes('--dry-run');

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Uso: node scripts/atlas-weekly-home.mjs [--dry-run]\nEnvs: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
  process.exit(0);
}

if (!BASE || !SERVICE_KEY) {
  console.error(
    'Erro: faltam variáveis de ambiente. Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (sem valores reais em arquivos, logs ou chat).',
  );
  process.exit(1);
}

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date();
const WEEK_AGO_ISO = new Date(NOW.getTime() - 7 * DAY_MS).toISOString();
const DAYS_14_AGO = new Date(NOW.getTime() - 14 * DAY_MS);
const DAYS_30_AGO = new Date(NOW.getTime() - 30 * DAY_MS);

// Colunas de posts assumidas a partir do schema do repo (PostSchema).
// Se o Supabase real usar outros nomes, ajustar aqui (um só lugar) e as
// queries Q1-Q8 em docs/ops/atlas-weekly-home-job.md.
const POSTS_SELECT = 'slug,title,category,editorias,published_at,status,review';
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const asArray = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []);
const isGuide = (p) => p.category === 'Tecnologia' || asArray(p.editorias).includes('tecnologia');
const isReview = (p) => p.review !== null && p.review !== undefined;
const fmtInt = (n) => Number(n || 0).toLocaleString('pt-BR');
const fmtPct = (x) => (x === null || x === undefined ? 'sem dados' : `${(x * 100).toFixed(2)}%`);
const esc = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const brt = (d) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(d);
const byViews = (a, b) => b.views - a.views || +new Date(b.publishedAt) - +new Date(a.publishedAt) || (a.slug < b.slug ? -1 : 1);

async function sb(table, query, { method = 'GET', body } = {}) {
  const res = await fetch(`${BASE}/rest/v1/${table}?${query}`, {
    method,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!res.ok) {
    const msg = data && typeof data === 'object' ? data.message || data.hint || text : text;
    throw new Error(`Supabase ${method} ${table} -> HTTP ${res.status}: ${String(msg).slice(0, 200)}`);
  }
  return data;
}

function report({ status, reason, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks }) {
  const L = [];
  L.push(`# Atlas — Job semanal da home — ${brt(NOW)}`);
  L.push(`Período: ${brt(new Date(NOW.getTime() - 7 * DAY_MS))} a ${brt(NOW)} (7 dias) · Edição atual: ${previous ? previous.edition_number : '—'} → nova: ${next ? next.edition_number : '—'}`);
  L.push(`Status: **${status}**${reason ? ` — ${reason}` : ''}`);
  if (fallbacks.length) L.push(`Fallbacks aplicados: ${fallbacks.map((f) => `\`${f}\``).join(', ')}`);
  L.push('');
  L.push('## Top 5 mais vistas');
  if (!topViews.length) L.push('Sem dados de views.');
  else {
    L.push('| # | Slug | Views |');
    L.push('|---:|---|---|---:|');
    topViews.forEach((p, i) => L.push(`| ${i + 1} | ${esc(p.slug)} | ${fmtInt(p.views)} |`));
  }
  L.push('');
  L.push('## Top 5 cliques da semana');
  if (!topClicks.length) L.push('Sem cliques registrados na semana.');
  else {
    L.push('| # | Tipo | Slug | Cliques |');
    L.push('|---:|---|---|---:|');
    topClicks.forEach((c, i) => L.push(`| ${i + 1} | ${esc(c.type)} | ${esc(c.slug)} | ${fmtInt(c.clicks)} |`));
  }
  L.push('');
  L.push('## CTR da home');
  L.push(`Fórmula: (lead_click + card_click na semana) / (home_view na semana)${ctrHomeSource ? ` — denominador: ${ctrHomeSource}` : ''}.`);
  L.push(`CTR da home: **${ctrHome.value === null ? 'sem dados (home_view não instrumentado ou zerado na semana)' : fmtPct(ctrHome.value)}** (${fmtInt(ctrHome.clicks)} cliques / ${fmtInt(ctrHome.views)} views da home).`);
  L.push('');
  L.push('## Pior CTR da home');
  if (!worstCtr) L.push('Pior CTR: sem dados (nenhum slot da edição anterior com views > 0).');
  else L.push(`Pior CTR: **${esc(worstCtr.slug)}** — ${fmtPct(worstCtr.ctr)} (${fmtInt(worstCtr.clicks)} cliques na semana / ${fmtInt(worstCtr.views)} views acumuladas).`);
  L.push('');
  L.push('## Mudanças no layout');
  if (!previous || !next) {
    L.push('Layout não reescrito (ver Status acima).');
  } else {
    const rows = [
      ['lead_slug', previous.lead_slug, next.lead_slug],
      ['column_slugs', (previous.column_slugs || []).join(', '), (next.column_slugs || []).join(', ')],
      ['highlights_slugs', (previous.highlights_slugs || []).join(', '), (next.highlights_slugs || []).join(', ')],
      ['featured_review_slug', previous.featured_review_slug || 'NULL', next.featured_review_slug || 'NULL'],
      ['ticker_slugs', (previous.ticker_slugs || []).join(', '), (next.ticker_slugs || []).join(', ')],
    ];
    L.push('| Campo | Antes | Depois |');
    L.push('|---|---|---|');
    for (const [k, a, b] of rows) L.push(`| ${k} | ${esc(a) || '—'} | ${esc(b) || '—'} |`);
  }
  return L.join('\n');
}

try {
  // 1. Layout atual (linha única id = 1).
  const layoutRows = await sb('home_layout', 'select=id,edition_number,lead_slug,column_slugs,highlights_slugs,featured_review_slug,ticker_slugs&id=eq.1');
  const previous = Array.isArray(layoutRows) ? layoutRows[0] : null;

  // 2. Posts publicados + views. Fallback: se a coluna `review` não
  // existir no Supabase, repete a leitura sem ela.
  let posts;
  try {
    posts = await sb('posts', `select=${POSTS_SELECT}&status=eq.published&order=published_at.desc&limit=500`);
  } catch (err) {
    if (/review/.test(err.message)) {
      posts = await sb('posts', `select=slug,title,category,editorias,published_at,status&status=eq.published&order=published_at.desc&limit=500`);
      posts = posts.map((p) => ({ ...p, review: null }));
    } else throw err;
  }
  const viewsRows = await sb('post_views', 'select=slug,views&order=views.desc&limit=500');
  const viewsBySlug = new Map((viewsRows || []).map((r) => [r.slug, Number(r.views) || 0]));
  const published = (posts || []).map((p) => ({ ...p, views: viewsBySlug.get(p.slug) || 0 }));

  // 3. Eventos da semana.
  const events = (await sb('events', `select=id,type,slug,target,created_at&created_at=gte.${WEEK_AGO_ISO}&order=created_at.desc&limit=10000`)) || [];
  const truncated = events.length >= 10000;
  const clicks = events.filter((e) => typeof e.type === 'string' && e.type.endsWith('_click') && e.slug);
  const publishedSlugs = new Set(published.map((p) => p.slug));

  // Top 5 views / top 5 cliques.
  const topViews = [...published].sort(byViews).slice(0, 5);
  const clicksByTypeSlug = new Map();
  for (const e of clicks) {
    const k = `${e.type}|||${e.slug}`;
    const cur = clicksByTypeSlug.get(k) || { type: e.type, slug: e.slug, clicks: 0, last: '' };
    cur.clicks += 1;
    if (e.created_at > cur.last) cur.last = e.created_at;
    clicksByTypeSlug.set(k, cur);
  }
  const topClicks = [...clicksByTypeSlug.values()]
    .sort((a, b) => b.clicks - a.clicks || (b.last < a.last ? -1 : 1) || (a.slug < b.slug ? -1 : 1))
    .slice(0, 5);

  // CTR da home: (lead_click + card_click) / home_view; fallback do
  // denominador: page_view com target '/' ou 'home'.
  const homeClicks = events.filter((e) => e.type === 'lead_click' || e.type === 'card_click').length;
  let homeViews = events.filter((e) => e.type === 'home_view').length;
  let ctrHomeSource = 'home_view';
  if (homeViews === 0) {
    homeViews = events.filter((e) => e.type === 'page_view' && (e.target === '/' || e.target === 'home')).length;
    ctrHomeSource = "page_view com target '/' (fallback — home_view zerado)";
  }
  const ctrHome = { value: homeViews > 0 ? homeClicks / homeViews : null, clicks: homeClicks, views: homeViews };

  // Pior CTR entre os slots da edição anterior.
  let worstCtr = null;
  if (previous) {
    const slots = [...new Set([previous.lead_slug, ...(previous.column_slugs || []), ...(previous.highlights_slugs || [])].filter(Boolean))];
    const clicksBySlug = new Map();
    for (const e of clicks) clicksBySlug.set(e.slug, (clicksBySlug.get(e.slug) || 0) + 1);
    const scored = slots
      .map((slug) => ({ slug, views: viewsBySlug.get(slug) || 0, clicks: clicksBySlug.get(slug) || 0 }))
      .filter((s) => s.views > 0)
      .map((s) => ({ ...s, ctr: s.clicks / s.views }))
      .sort((a, b) => a.ctr - b.ctr || a.clicks - b.clicks || (a.slug < b.slug ? -1 : 1));
    worstCtr = scored[0] || null;
  }

  // 4. Gates de segurança (antes de qualquer escrita).
  if (!previous) {
    console.log(report({ status: 'SEM_DADOS', reason: 'linha home_layout id = 1 não existe — o job nunca cria a linha sozinho', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous: null, next: null, fallbacks: [] }));
    console.error('Erro: home_layout sem linha id = 1. Crie a linha única antes de rodar o job.');
    process.exit(1);
  }
  const withViews = published.filter((p) => p.views > 0);
  if (withViews.length < 3) {
    console.log(report({ status: 'SEM_DADOS', reason: `só ${withViews.length} post(s) publicado(s) com views > 0 (mínimo: 3)`, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: null, fallbacks: [] }));
    process.exit(0);
  }

  // 5. Cálculo do novo layout (com dedup estrita).
  const fallbacks = [];
  const picked = new Set();
  const excludePicked = (list) => list.filter((p) => !picked.has(p.slug));
  const recent14 = published.filter((p) => new Date(p.publishedAt) >= DAYS_14_AGO && !isReview(p));
  const recent30 = published.filter((p) => new Date(p.publishedAt) >= DAYS_30_AGO);

  let lead = [...recent14].sort(byViews)[0];
  if (!lead) {
    lead = [...published].filter((p) => !isReview(p)).sort(byViews)[0];
    fallbacks.push('lead: sem notícia nos últimos 14 dias — usado o mais visto no geral');
  }
  if (!lead) {
    console.log(report({ status: 'SEM_DADOS', reason: 'nenhum candidato a lead (nem com fallback)', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: null, fallbacks }));
    process.exit(0);
  }
  picked.add(lead.slug);

  const reviews30 = recent30.filter(isReview).sort(byViews);
  let featuredReview = reviews30[0] || null;
  if (!featuredReview) {
    featuredReview = published.filter(isReview).sort(byViews)[0] || null;
    if (featuredReview) fallbacks.push('featuredReview: sem review nos últimos 30 dias — usada a mais vista no geral');
    else fallbacks.push('featuredReview: nenhuma review publicada — slug ficará NULL');
  }
  if (featuredReview) picked.add(featuredReview.slug);

  const clicksBySlug = new Map();
  for (const e of clicks) clicksBySlug.set(e.slug, (clicksBySlug.get(e.slug) || 0) + 1);
  const ctrOf = (p) => (clicksBySlug.get(p.slug) || 0) / p.views;
  const guides = published.filter((p) => isGuide(p) && p.views > 0);
  const guidesByCtr = [...guides].sort(
    (a, b) => ctrOf(b) - ctrOf(a) || b.views - a.views || +new Date(b.publishedAt) - +new Date(a.publishedAt),
  );
  let column = excludePicked(guidesByCtr).slice(0, 3);
  if (column.length < 3) {
    const fill = excludePicked([...published].filter((p) => isGuide(p)).sort(byViews)).filter((p) => !column.some((c) => c.slug === p.slug));
    column = [...column, ...fill].slice(0, 3);
    if (column.length < 3) {
      const fill2 = excludePicked([...published].sort(byViews)).filter((p) => !column.some((c) => c.slug === p.slug));
      column = [...column, ...fill2].slice(0, 3);
    }
    fallbacks.push(`column: só ${column.length} guia(s) com CTR — completado por mais vistos`);
  }
  for (const p of column) picked.add(p.slug);

  let highlights = excludePicked([...recent30].sort(byViews)).slice(0, 3);
  if (highlights.length < 3) {
    const fill = excludePicked([...published].sort(byViews)).filter((p) => !highlights.some((h) => h.slug === p.slug));
    highlights = [...highlights, ...fill].slice(0, 3);
    fallbacks.push(`highlights: só ${highlights.length} no corte de 30 dias — completado por mais vistos no geral`);
  }
  for (const p of highlights) picked.add(p.slug);

  const tickerClicks = new Map();
  for (const e of clicks) {
    if (!publishedSlugs.has(e.slug)) continue;
    const cur = tickerClicks.get(e.slug) || { slug: e.slug, clicks: 0, last: '' };
    cur.clicks += 1;
    if (e.created_at > cur.last) cur.last = e.created_at;
    tickerClicks.set(e.slug, cur);
  }
  let ticker = [...tickerClicks.values()]
    .sort((a, b) => b.clicks - a.clicks || (b.last < a.last ? -1 : 1) || (a.slug < b.slug ? -1 : 1))
    .slice(0, 5)
    .map((t) => t.slug);
  if (ticker.length < 5) {
    const fill = [...published].sort(byViews).map((p) => p.slug).filter((s) => !ticker.includes(s));
    ticker = [...ticker, ...fill].slice(0, 5);
    fallbacks.push(tickerClicks.size === 0 ? 'ticker: semana sem cliques — usado o top 5 views' : `ticker: só ${tickerClicks.size} slug(s) clicado(s) — completado por mais vistos`);
  }

  const next = {
    edition_number: previous.edition_number + 1,
    lead_slug: lead.slug,
    column_slugs: column.map((p) => p.slug),
    highlights_slugs: highlights.map((p) => p.slug),
    featured_review_slug: featuredReview ? featuredReview.slug : null,
    ticker_slugs: ticker,
  };

  // Validação final: slugs existem entre os publicados e são kebab-case.
  const allNext = [next.lead_slug, ...next.column_slugs, ...next.highlights_slugs, ...(next.featured_review_slug ? [next.featured_review_slug] : []), ...next.ticker_slugs];
  const bad = allNext.filter((s) => !SLUG_RE.test(s) || !publishedSlugs.has(s));
  if (bad.length) throw new Error(`Slugs inválidos ou fora dos publicados: ${bad.join(', ')}`);
  if (truncated) fallbacks.push('eventos: leitura limitada a 10000 linhas na semana — contagens podem estar truncadas');

  // 6. Idempotência: layout igual -> sem UPDATE, sem incrementar edição.
  const sameLayout =
    previous.lead_slug === next.lead_slug &&
    JSON.stringify(previous.column_slugs || []) === JSON.stringify(next.column_slugs) &&
    JSON.stringify(previous.highlights_slugs || []) === JSON.stringify(next.highlights_slugs) &&
    (previous.featured_review_slug || null) === (next.featured_review_slug || null) &&
    JSON.stringify(previous.ticker_slugs || []) === JSON.stringify(next.ticker_slugs);
  if (sameLayout) {
    console.log(report({ status: 'SEM_MUDANCA', reason: 'layout calculado idêntico ao atual — nada a reescrever, edição não incrementada', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: { ...next, edition_number: previous.edition_number }, fallbacks }));
    process.exit(0);
  }

  if (DRY_RUN) {
    console.log(report({ status: 'SEM_MUDANCA', reason: 'dry-run — layout NÃO escrito (seria a edição ' + next.edition_number + ')', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks }));
    process.exit(0);
  }

  // 7. UPDATE com WHERE id = 1 e checagem de que a linha existe.
  const updated = await sb('home_layout', 'id=eq.1', { method: 'PATCH', body: next });
  if (!Array.isArray(updated) || updated.length !== 1) {
    throw new Error('UPDATE em home_layout não retornou exatamente 1 linha (id = 1). Nada foi confirmado como escrito.');
  }
  console.log(report({ status: 'ATUALIZADO', reason: `edição ${previous.edition_number} → ${next.edition_number}. Revalidar a home: POST /api/revalidate {"paths":["/"]}`, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks }));
} catch (err) {
  console.error(`Erro: ${err && err.message ? err.message : err}`);
  process.exit(1);
}
