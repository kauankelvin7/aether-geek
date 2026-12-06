import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireMuseKey } from '@/lib/muse-auth';

/**
 * POST /api/muse/weekly-home — job semanal autônomo da home.
 *
 * Mesma lógica de `scripts/atlas-weekly-home.mjs`, exposta via HTTP para
 * o cron do agente principal. A lógica está duplicada aqui de propósito:
 * este job só pode criar 3 arquivos novos (doc, script e esta rota), sem
 * editar nenhum arquivo existente — não há lib compartilhada autorizada.
 * Se um dia houver uma lib, centralizar lá e apagar a cópia.
 *
 * Auth: exatamente o padrão das rotas /api/muse/* existentes —
 * `requireMuseKey(request)` (header `x-muse-api-key`, 401 sem chave,
 * 500 se MUSE_API_KEY não configurada). Nenhum conflito com o padrão.
 *
 * Envs Supabase (server-only, na Vercel): SUPABASE_URL e
 * SUPABASE_SERVICE_ROLE_KEY. Sem elas -> 500, sem expor valores.
 * `?dry=1` simula sem escrever. Após UPDATE efetivo, revalida `/`.
 *
 * Resposta: { ok, changed, dry_run, edition_number, report, layout, previous }
 * Regras, fórmulas e travas: docs/ops/atlas-weekly-home-job.md.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const POSTS_SELECT = 'slug,title,category,editorias,published_at,status,review';
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type PostRow = {
  slug: string;
  title: string;
  category: string;
  editorias?: string[] | string;
  published_at: string;
  status: string;
  review?: unknown;
  views: number;
};

const asArray = (v: unknown): string[] =>
  Array.isArray(v) ? (v as string[]) : typeof v === 'string' ? [v] : [];
const isGuide = (p: PostRow) => p.category === 'Tecnologia' || asArray(p.editorias).includes('tecnologia');
const isReview = (p: PostRow) => p.review !== null && p.review !== undefined;
const fmtInt = (n: number) => Number(n || 0).toLocaleString('pt-BR');
const fmtPct = (x: number | null) => (x === null ? 'sem dados' : `${(x * 100).toFixed(2)}%`);
const esc = (s: unknown) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');
const brt = (d: Date) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(d);
const byViews = (a: PostRow, b: PostRow) =>
  b.views - a.views || +new Date(b.published_at) - +new Date(a.published_at) || (a.slug < b.slug ? -1 : 1);

type LayoutRow = {
  id?: number;
  edition_number: number;
  lead_slug: string | null;
  column_slugs: string[] | null;
  highlights_slugs: string[] | null;
  featured_review_slug: string | null;
  ticker_slugs: string[] | null;
};

function buildReport(args: {
  status: string;
  reason?: string;
  topViews: PostRow[];
  topClicks: { type: string; slug: string; clicks: number }[];
  ctrHome: { value: number | null; clicks: number; views: number };
  ctrHomeSource: string;
  worstCtr: { slug: string; ctr: number; clicks: number; views: number } | null;
  previous: LayoutRow | null;
  next: LayoutRow | null;
  fallbacks: string[];
  now: Date;
}): string {
  const { status, reason, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks, now } = args;
  const L: string[] = [];
  L.push(`# Atlas — Job semanal da home — ${brt(now)}`);
  L.push(`Período: ${brt(new Date(now.getTime() - 7 * DAY_MS))} a ${brt(now)} (7 dias) · Edição atual: ${previous ? previous.edition_number : '—'} → nova: ${next ? next.edition_number : '—'}`);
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
  L.push(`Fórmula: (lead_click + card_click na semana) / (home_view na semana) — denominador: ${ctrHomeSource}.`);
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
    const rows: [string, string, string][] = [
      ['lead_slug', previous.lead_slug || '', next.lead_slug || ''],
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

export async function GET() {
  return NextResponse.json({ error: 'Use POST /api/muse/weekly-home (com x-muse-api-key).' }, { status: 405 });
}

export async function POST(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;

  const base = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!base || !serviceKey) {
    return NextResponse.json(
      { ok: false, error: 'SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY não configuradas no servidor.' },
      { status: 500 },
    );
  }
  const dryRun = new URL(request.url).searchParams.get('dry') === '1';
  const now = new Date();
  const weekAgoIso = new Date(now.getTime() - 7 * DAY_MS).toISOString();
  const days14Ago = new Date(now.getTime() - 14 * DAY_MS);
  const days30Ago = new Date(now.getTime() - 30 * DAY_MS);

  async function sb(table: string, query: string, opts: { method?: string; body?: unknown } = {}): Promise<unknown> {
    const res = await fetch(`${base}/rest/v1/${table}?${query}`, {
      method: opts.method || 'GET',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const text = await res.text();
    let data: unknown = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = data && typeof data === 'object' ? (data as { message?: string }).message || text : text;
      throw new Error(`Supabase ${opts.method || 'GET'} ${table} -> HTTP ${res.status}: ${String(msg).slice(0, 200)}`);
    }
    return data;
  }

  try {
    const layoutRows = (await sb('home_layout', 'select=id,edition_number,lead_slug,column_slugs,highlights_slugs,featured_review_slug,ticker_slugs&id=eq.1')) as LayoutRow[];
    const previous: LayoutRow | null = Array.isArray(layoutRows) ? layoutRows[0] : null;

    let posts: PostRow[];
    try {
      posts = (await sb('posts', `select=${POSTS_SELECT}&status=eq.published&order=published_at.desc&limit=500`)) as PostRow[];
    } catch (err) {
      if (/review/.test(err instanceof Error ? err.message : '')) {
        const retry = (await sb('posts', 'select=slug,title,category,editorias,published_at,status&status=eq.published&order=published_at.desc&limit=500')) as PostRow[];
        posts = retry.map((p) => ({ ...p, review: null }));
      } else throw err;
    }
    const viewsRows = (await sb('post_views', 'select=slug,views&order=views.desc&limit=500')) as { slug: string; views: number }[];
    const viewsBySlug = new Map((viewsRows || []).map((r) => [r.slug, Number(r.views) || 0]));
    const published: PostRow[] = (posts || []).map((p) => ({ ...p, views: viewsBySlug.get(p.slug) || 0 }));

    const events = ((await sb('events', `select=id,type,slug,target,created_at&created_at=gte.${weekAgoIso}&order=created_at.desc&limit=10000`)) || []) as {
      type: string;
      slug: string | null;
      target: string | null;
      created_at: string;
    }[];
    const clicks = events.filter((e) => typeof e.type === 'string' && e.type.endsWith('_click') && e.slug);
    const publishedSlugs = new Set(published.map((p) => p.slug));

    const topViews = [...published].sort(byViews).slice(0, 5);
    const byTypeSlug = new Map<string, { type: string; slug: string; clicks: number; last: string }>();
    for (const e of clicks) {
      const k = `${e.type}|||${e.slug}`;
      const cur = byTypeSlug.get(k) || { type: e.type, slug: e.slug as string, clicks: 0, last: '' };
      cur.clicks += 1;
      if (e.created_at > cur.last) cur.last = e.created_at;
      byTypeSlug.set(k, cur);
    }
    const topClicks = [...byTypeSlug.values()]
      .sort((a, b) => b.clicks - a.clicks || (b.last < a.last ? -1 : 1) || (a.slug < b.slug ? -1 : 1))
      .slice(0, 5);

    const homeClicks = events.filter((e) => e.type === 'lead_click' || e.type === 'card_click').length;
    let homeViews = events.filter((e) => e.type === 'home_view').length;
    let ctrHomeSource = 'home_view';
    if (homeViews === 0) {
      homeViews = events.filter((e) => e.type === 'page_view' && (e.target === '/' || e.target === 'home')).length;
      ctrHomeSource = "page_view com target '/' (fallback — home_view zerado)";
    }
    const ctrHome = { value: homeViews > 0 ? homeClicks / homeViews : null, clicks: homeClicks, views: homeViews };

    let worstCtr: { slug: string; ctr: number; clicks: number; views: number } | null = null;
    if (previous) {
      const slots = [...new Set([previous.lead_slug, ...(previous.column_slugs || []), ...(previous.highlights_slugs || [])].filter(Boolean))] as string[];
      const clicksBySlug = new Map<string, number>();
      for (const e of clicks) clicksBySlug.set(e.slug as string, (clicksBySlug.get(e.slug as string) || 0) + 1);
      const scored = slots
        .map((slug) => ({ slug, views: viewsBySlug.get(slug) || 0, clicks: clicksBySlug.get(slug) || 0 }))
        .filter((s) => s.views > 0)
        .map((s) => ({ ...s, ctr: s.clicks / s.views }))
        .sort((a, b) => a.ctr - b.ctr || a.clicks - b.clicks || (a.slug < b.slug ? -1 : 1));
      worstCtr = scored[0] || null;
    }

    if (!previous) {
      const report = buildReport({ status: 'SEM_DADOS', reason: 'linha home_layout id = 1 não existe — o job nunca cria a linha sozinho', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous: null, next: null, fallbacks: [], now });
      return NextResponse.json({ ok: false, changed: false, report, error: 'home_layout sem linha id = 1.' }, { status: 500 });
    }
    const withViews = published.filter((p) => p.views > 0);
    if (withViews.length < 3) {
      const report = buildReport({ status: 'SEM_DADOS', reason: `só ${withViews.length} post(s) publicado(s) com views > 0 (mínimo: 3)`, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: null, fallbacks: [], now });
      return NextResponse.json({ ok: true, changed: false, dry_run: dryRun, edition_number: previous.edition_number, report, layout: null, previous });
    }

    const fallbacks: string[] = [];
    const picked = new Set<string>();
    const excludePicked = (list: PostRow[]) => list.filter((p) => !picked.has(p.slug));
    const recent14 = published.filter((p) => new Date(p.published_at) >= days14Ago && !isReview(p));
    const recent30 = published.filter((p) => new Date(p.published_at) >= days30Ago);

    let lead = [...recent14].sort(byViews)[0];
    if (!lead) {
      lead = [...published].filter((p) => !isReview(p)).sort(byViews)[0];
      fallbacks.push('lead: sem notícia nos últimos 14 dias — usado o mais visto no geral');
    }
    if (!lead) {
      const report = buildReport({ status: 'SEM_DADOS', reason: 'nenhum candidato a lead (nem com fallback)', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: null, fallbacks, now });
      return NextResponse.json({ ok: true, changed: false, dry_run: dryRun, edition_number: previous.edition_number, report, layout: null, previous });
    }
    picked.add(lead.slug);

    let featuredReview: PostRow | null = recent30.filter(isReview).sort(byViews)[0] || null;
    if (!featuredReview) {
      featuredReview = published.filter(isReview).sort(byViews)[0] || null;
      if (featuredReview) fallbacks.push('featuredReview: sem review nos últimos 30 dias — usada a mais vista no geral');
      else fallbacks.push('featuredReview: nenhuma review publicada — slug ficará NULL');
    }
    if (featuredReview) picked.add(featuredReview.slug);

    const clicksBySlug = new Map<string, number>();
    for (const e of clicks) clicksBySlug.set(e.slug as string, (clicksBySlug.get(e.slug as string) || 0) + 1);
    const ctrOf = (p: PostRow) => (clicksBySlug.get(p.slug) || 0) / p.views;
    const guidesByCtr = [...published.filter((p) => isGuide(p) && p.views > 0)].sort(
      (a, b) => ctrOf(b) - ctrOf(a) || b.views - a.views || +new Date(b.published_at) - +new Date(a.published_at),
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

    const tickerClicks = new Map<string, { slug: string; clicks: number; last: string }>();
    for (const e of clicks) {
      if (!publishedSlugs.has(e.slug as string)) continue;
      const cur = tickerClicks.get(e.slug as string) || { slug: e.slug as string, clicks: 0, last: '' };
      cur.clicks += 1;
      if (e.created_at > cur.last) cur.last = e.created_at;
      tickerClicks.set(e.slug as string, cur);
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

    const next: LayoutRow = {
      edition_number: previous.edition_number + 1,
      lead_slug: lead.slug,
      column_slugs: column.map((p) => p.slug),
      highlights_slugs: highlights.map((p) => p.slug),
      featured_review_slug: featuredReview ? featuredReview.slug : null,
      ticker_slugs: ticker,
    };

    const allNext = [next.lead_slug, ...(next.column_slugs || []), ...(next.highlights_slugs || []), ...(next.featured_review_slug ? [next.featured_review_slug] : []), ...(next.ticker_slugs || [])] as string[];
    const bad = allNext.filter((s) => !SLUG_RE.test(s) || !publishedSlugs.has(s));
    if (bad.length) {
      return NextResponse.json({ ok: false, error: `Slugs inválidos ou fora dos publicados: ${bad.join(', ')}` }, { status: 500 });
    }

    const sameLayout =
      previous.lead_slug === next.lead_slug &&
      JSON.stringify(previous.column_slugs || []) === JSON.stringify(next.column_slugs) &&
      JSON.stringify(previous.highlights_slugs || []) === JSON.stringify(next.highlights_slugs) &&
      (previous.featured_review_slug || null) === (next.featured_review_slug || null) &&
      JSON.stringify(previous.ticker_slugs || []) === JSON.stringify(next.ticker_slugs);
    if (sameLayout) {
      const report = buildReport({ status: 'SEM_MUDANCA', reason: 'layout calculado idêntico ao atual — nada a reescrever, edição não incrementada', topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next: { ...next, edition_number: previous.edition_number }, fallbacks, now });
      return NextResponse.json({ ok: true, changed: false, dry_run: dryRun, edition_number: previous.edition_number, report, layout: next, previous });
    }
    if (dryRun) {
      const report = buildReport({ status: 'SEM_MUDANCA', reason: `dry-run — layout NÃO escrito (seria a edição ${next.edition_number})`, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks, now });
      return NextResponse.json({ ok: true, changed: false, dry_run: true, edition_number: previous.edition_number, report, layout: next, previous });
    }

    const updated = (await sb('home_layout', 'id=eq.1', { method: 'PATCH', body: next })) as LayoutRow[];
    if (!Array.isArray(updated) || updated.length !== 1) {
      return NextResponse.json({ ok: false, error: 'UPDATE em home_layout não retornou exatamente 1 linha (id = 1).' }, { status: 500 });
    }
    try {
      revalidatePath('/');
    } catch {
      // Revalidação é best-effort; o UPDATE já foi confirmado.
    }
    const report = buildReport({ status: 'ATUALIZADO', reason: `edição ${previous.edition_number} → ${next.edition_number}`, topViews, topClicks, ctrHome, ctrHomeSource, worstCtr, previous, next, fallbacks, now });
    return NextResponse.json({ ok: true, changed: true, dry_run: false, edition_number: next.edition_number, report, layout: next, previous });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Erro interno no job semanal.' }, { status: 500 });
  }
}
