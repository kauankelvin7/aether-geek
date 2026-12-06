import type { Article, MostReadSource } from './domain';
import { getPublishedPosts } from './content';
import { getSupabaseClient } from './supabase';

/**
 * "Mais lidas" — ranking server-side a partir das métricas do Supabase.
 *
 * SOMENTE SERVIDOR: usa o cliente compartilhado de ./supabase (service role
 * key — nunca exponha em Client Components). Sem credenciais configuradas,
 * cai silenciosamente para o fallback por recência — a home nunca quebra
 * por falta de métricas.
 *
 * Tabelas (contrato fixo):
 * - post_views (slug text PK, views bigint, updated_at): total acumulado de views.
 * - events (id uuid PK, type text, slug text, target text, created_at): cliques
 *   `card_click` / `lead_click` usados como sinal de frescor.
 *
 * FÓRMULA DE RANKING (documentada):
 *   score(slug) = views + 10 × recentClicks(slug)
 * onde views é o total acumulado de post_views e recentClicks é a contagem de
 * eventos card_click/lead_click do slug nos últimos `days` dias.
 * O peso 10 faz um post quente (ex.: 10 cliques recentes = +100) desempatar e
 * subir no ranking sem afogar o total acumulado, que continua dominante.
 * Sem dados de events (tabela vazia ou erro na consulta), o ranking usa só
 * post_views (score = views).
 *
 * DADOS SUFICIENTES: exige ao menos `limit` slugs publicados distintos com
 * views > 0. Abaixo disso (ou banco vazio / sem env / erro de rede), retorna
 * as matérias mais recentes com source 'recent'.
 *
 * A UI NUNCA exibe contagens: o retorno traz só os posts ordenados e a origem
 * (para decidir o título da seção). Nenhum número de views sai deste módulo.
 */

export interface MostReadResult {
  posts: Article[];
  source: MostReadSource;
}

const CLICK_TYPES = ['card_click', 'lead_click'] as const;
const QUERY_TIMEOUT_MS = 3000;
const EVENTS_ROW_LIMIT = 1000;

interface PostViewsRow {
  slug: unknown;
  views: unknown;
}

interface EventRow {
  slug: unknown;
  type: unknown;
}

/** Corrida com timeout: uma métrica lenta não pode travar a renderização da home. */
async function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function isValidViewsRow(row: PostViewsRow): row is { slug: string; views: number } {
  return (
    typeof row.slug === 'string' &&
    row.slug.length > 0 &&
    typeof row.views === 'number' &&
    Number.isFinite(row.views) &&
    row.views > 0
  );
}

/** Contagem de cliques recentes por slug, a partir das linhas de events. */
function countRecentClicks(rows: EventRow[] | null | undefined): Map<string, number> {
  const counts = new Map<string, number>();
  if (!rows) return counts;
  for (const row of rows) {
    if (typeof row.slug !== 'string' || row.slug.length === 0) continue;
    if (typeof row.type !== 'string' || !(CLICK_TYPES as readonly string[]).includes(row.type)) {
      continue;
    }
    counts.set(row.slug, (counts.get(row.slug) ?? 0) + 1);
  }
  return counts;
}

function mostRecent(published: Article[], limit: number): Article[] {
  return [...published]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, limit);
}

export async function getMostReadPosts(limit = 5, days = 30): Promise<MostReadResult> {
  const published = getPublishedPosts();
  const fallback = (): MostReadResult => ({ posts: mostRecent(published, limit), source: 'recent' });
  if (published.length === 0) return { posts: [], source: 'recent' };

  let supabase;
  try {
    supabase = getSupabaseClient();
  } catch {
    // Sem credenciais (ex.: ambiente de teste): fallback por recência.
    return fallback();
  }

  // Pede o dobro do limite: slugs fora do ar ou já usados em outros slots da
  // home são descartados depois; a folga mantém 5 itens no ranking final.
  let viewsRows: PostViewsRow[] | null = null;
  try {
    const { data, error } = await withTimeout(
      supabase
        .from('post_views')
        .select('slug,views')
        .gt('views', 0)
        .order('views', { ascending: false })
        .limit(Math.max(limit * 2, limit)),
      QUERY_TIMEOUT_MS,
    );
    if (error) throw new Error(error.message);
    viewsRows = (data ?? []) as PostViewsRow[];
  } catch {
    return fallback();
  }
  const rankedViews = (viewsRows ?? []).filter(isValidViewsRow);
  if (rankedViews.length < limit) {
    // Menos de `limit` posts com views: dados insuficientes, fallback por recência.
    return fallback();
  }

  // Sinal de frescor: cliques card/lead nos últimos `days` dias (best-effort).
  let recentClicks = new Map<string, number>();
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await withTimeout(
      supabase
        .from('events')
        .select('slug,type')
        .in('type', [...CLICK_TYPES])
        .gte('created_at', since)
        .limit(EVENTS_ROW_LIMIT),
      QUERY_TIMEOUT_MS,
    );
    if (error) throw new Error(error.message);
    recentClicks = countRecentClicks((data ?? []) as EventRow[]);
  } catch {
    // Sem events, o ranking segue só com post_views.
    recentClicks = new Map<string, number>();
  }

  const bySlug = new Map(published.map((p) => [p.slug, p]));
  const scored: Array<{ post: Article; score: number }> = [];
  for (const row of rankedViews) {
    const post = bySlug.get(row.slug);
    if (!post) continue; // slug com views mas fora do ar / não publicado
    scored.push({ post, score: row.views + 10 * (recentClicks.get(row.slug) ?? 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  const posts = scored.slice(0, limit).map((s) => s.post);

  if (posts.length < limit) return fallback();
  return { posts, source: 'views' };
}
