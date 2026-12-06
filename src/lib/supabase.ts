import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { HomeLayoutConfig } from './domain';
import { PostSchema, type Post } from './content';

/**
 * Cliente Supabase server-side do Éter Geek (adaptador de leitura).
 *
 * - Usa SEMPRE a service role key: a leitura acontece só no servidor
 *   (Server Components, Route Handlers e /api/muse). Nada deste módulo
 *   pode ser importado por Client Component — a service key nunca vai
 *   para o navegador.
 * - Nenhum valor real vive aqui: URL e chave vêm de variáveis de ambiente
 *   (SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY). Sem elas, o cliente
 *   falha na primeira chamada com erro claro — nunca com placeholder.
 * - Não há rede real neste repositório: os testes mockam o cliente
 *   (ver tests/unit/content-supabase.test.ts).
 */

export interface PostRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  editorias: unknown;
  tags: unknown;
  status: string;
  published_at: string;
  updated_at: string;
  read_time_minutes: number;
  is_hero: boolean;
  is_trending: boolean;
  is_featured_review: boolean;
  cover: unknown;
  sources: unknown;
  review: unknown;
  corrections: unknown;
  content_html: string;
  affiliate_links: unknown;
  /** Colunas opcionais (nem toda linha as tem): mapeadas quando presentes. */
  kicker?: string | null;
  date_rule?: string | null;
  ficha?: unknown;
  blocks?: unknown;
}

export interface HomeLayoutRow {
  edition_number: number;
  lead_slug?: string | null;
  column_slugs?: unknown;
  highlights_slugs?: unknown;
  secondary_slugs?: unknown;
  trending_slugs?: unknown;
  ticker_slugs?: unknown;
  featured_review_slug?: string | null;
}

let client: SupabaseClient | null = null;

/** Testes podem injetar um cliente mockado; em produção é sempre o real. */
export function __setSupabaseClientForTests(mock: SupabaseClient | null) {
  client = mock;
}

export function getSupabaseClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Supabase não configurado: defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente (Vercel → Project Settings → Environment Variables).',
    );
  }
  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

const FALLBACK_LAYOUT: HomeLayoutConfig = { editionNumber: 42 };

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((v): v is string => typeof v === 'string');
}

/**
 * Mapeia uma linha da tabela `posts` (snake_case, jsonb cru) para o
 * tipo Article do domínio (camelCase), validando com o PostSchema
 * existente. Retorna null quando a linha não passa na validação —
 * o chamador registra o erro e ignora a linha, em vez de derrubar
 * a home por causa de uma matéria inválida.
 */
export function mapPostRowToArticle(row: PostRow) {
  const parsed = PostSchema.safeParse({
    id: row.id,
    slug: row.slug,
    kicker: row.kicker ?? undefined,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    editorias: row.editorias,
    tags: row.tags ?? [],
    author: row.author,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    dateRule: row.date_rule ?? 'published',
    readTimeMinutes: row.read_time_minutes,
    cover: row.cover,
    isHero: row.is_hero ?? false,
    isTrending: row.is_trending ?? false,
    isFeaturedReview: row.is_featured_review ?? false,
    status: row.status,
    sources: row.sources,
    corrections: row.corrections ?? [],
    ficha: row.ficha ?? undefined,
    review: row.review ?? undefined,
    affiliateLinks: row.affiliate_links ?? undefined,
    blocks: row.blocks ?? undefined,
    contentHtml: row.content_html,
  });
  if (!parsed.success) {
    console.error(
      `[supabase] Linha inválida ignorada (posts.id=${row.id} slug=${row.slug}): ${parsed.error.message}`,
    );
    return null;
  }
  return parsed.data;
}

/**
 * Mapeia um Article do domínio (camelCase, já validado pelo PostSchema)
 * para uma linha da tabela `posts` (snake_case). Inverso de
 * mapPostRowToArticle — usado pelas escritas (/api/muse/posts).
 * Os campos opcionais do domínio viram null no banco; os defaults do
 * PostSchema (tags, corrections, dateRule, flags) já vêm aplicados
 * no Article validado.
 */
export function mapArticleToPostRow(article: Post): PostRow {
  return {
    id: article.id,
    slug: article.slug,
    kicker: article.kicker ?? null,
    title: article.title,
    subtitle: article.subtitle,
    category: article.category,
    editorias: article.editorias,
    tags: article.tags ?? [],
    author: article.author,
    published_at: article.publishedAt,
    updated_at: article.updatedAt,
    date_rule: article.dateRule ?? 'published',
    read_time_minutes: article.readTimeMinutes,
    cover: article.cover,
    is_hero: article.isHero ?? false,
    is_trending: article.isTrending ?? false,
    is_featured_review: article.isFeaturedReview ?? false,
    status: article.status,
    sources: article.sources,
    corrections: article.corrections ?? [],
    ficha: article.ficha ?? null,
    review: article.review ?? null,
    affiliate_links: article.affiliateLinks ?? null,
    blocks: article.blocks ?? null,
    content_html: article.contentHtml,
  };
}

export function mapHomeLayoutRowToConfig(row: HomeLayoutRow): HomeLayoutConfig {
  return {
    editionNumber: row.edition_number,
    leadSlug: row.lead_slug ?? undefined,
    columnSlugs: asStringArray(row.column_slugs),
    highlightsSlugs: asStringArray(row.highlights_slugs),
    secondarySlugs: asStringArray(row.secondary_slugs),
    trendingSlugs: asStringArray(row.trending_slugs),
    tickerSlugs: asStringArray(row.ticker_slugs),
    featuredReviewSlug: row.featured_review_slug ?? undefined,
  };
}

/** Lê todos os posts da tabela `posts`, já ordenados por publishedAt desc. */
export async function fetchPostsFromSupabase(
  supabase: SupabaseClient = getSupabaseClient(),
) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('published_at', { ascending: false });
  if (error) throw new Error(`Falha ao ler posts do Supabase: ${error.message}`);
  const rows = (data ?? []) as PostRow[];
  const posts = rows
    .map((row) => mapPostRowToArticle(row))
    .filter((p): p is NonNullable<typeof p> => p !== null);
  // Ordenação garantida no adaptador (publishedAt desc), mesmo que o
  // banco devolva fora de ordem — é o contrato de loadAllPosts.
  posts.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  return posts;
}

/**
 * Lê a edição da capa da tabela `home_layout` (uma linha: a de maior
 * edition_number). Qualquer falha (tabela vazia, erro de rede) devolve
 * o fallback { editionNumber: 42 } — o mesmo fallback do arquivo
 * content/home-layout.json quando ele não existia.
 */
export async function fetchHomeLayoutFromSupabase(
  supabase: SupabaseClient = getSupabaseClient(),
): Promise<HomeLayoutConfig> {
  try {
    const { data, error } = await supabase
      .from('home_layout')
      .select('*')
      .order('edition_number', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return FALLBACK_LAYOUT;
    const row = data as HomeLayoutRow;
    if (typeof row.edition_number !== 'number') return FALLBACK_LAYOUT;
    return mapHomeLayoutRowToConfig(row);
  } catch (err) {
    console.error(
      `[supabase] Falha ao ler home_layout, usando fallback editionNumber=42: ${err instanceof Error ? err.message : String(err)}`,
    );
    return FALLBACK_LAYOUT;
  }
}

/* ------------------------------------------------------------------ */
/* Storage (bucket `covers`) — usado por /api/muse/media/upload.      */
/* Nenhuma escrita aqui toca o filesystem local: no Vercel serverless */
/* o disco é efêmero, então a capa só persiste no Storage.            */
/* ------------------------------------------------------------------ */

export const COVERS_BUCKET = 'covers';

/** URL pública de um objeto do bucket `covers` (CDN do Storage). */
export function getCoverPublicUrl(
  path: string,
  supabase: SupabaseClient = getSupabaseClient(),
): string {
  return supabase.storage.from(COVERS_BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Sobe um arquivo para o bucket `covers` (upsert: reenviar o mesmo
 * caminho sobrescreve, como o fs.writeFileSync fazia) e devolve a URL
 * pública. Lança erro quando o Storage falha — o chamador converte em
 * 500 genérico (o detalhe real vai só para o log do servidor).
 */
export async function uploadCoverToStorage(
  path: string,
  bytes: ArrayBuffer | Uint8Array,
  contentType: string,
  supabase: SupabaseClient = getSupabaseClient(),
): Promise<string> {
  const { error } = await supabase.storage
    .from(COVERS_BUCKET)
    .upload(path, bytes, { contentType, upsert: true });
  if (error) {
    throw new Error(`Falha ao subir ${path} para o Storage: ${error.message}`);
  }
  return getCoverPublicUrl(path, supabase);
}

/* ------------------------------------------------------------------ */
/* Escritas (usadas por /api/muse/posts). Nenhuma delas lê ou grava   */
/* arquivos locais: o `content/` do repo é só espelho/seed.           */
/* ------------------------------------------------------------------ */

type SupabaseWriteError = { code?: string; message: string };

function asWriteError(error: unknown): SupabaseWriteError {
  if (error && typeof error === 'object' && 'message' in error) {
    const e = error as { code?: unknown; message: unknown };
    return {
      code: typeof e.code === 'string' ? e.code : undefined,
      message: String(e.message),
    };
  }
  return { message: String(error) };
}

/** Erro 23505 do Postgres = violação de unique (slug ou id já existe). */
export function isUniqueViolation(error: unknown): boolean {
  return asWriteError(error).code === '23505';
}

/** Lê uma linha de `posts` por slug (null quando não existe). */
export async function fetchPostRowBySlug(
  slug: string,
  supabase: SupabaseClient = getSupabaseClient(),
): Promise<PostRow | null> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) {
    throw new Error(
      `Falha ao ler post ${slug} do Supabase: ${asWriteError(error).message}`,
    );
  }
  return (data ?? null) as PostRow | null;
}

/**
 * Insere uma linha em `posts`. Lança erro com code 23505 quando o slug
 * (ou o id) já existe — o chamador converte em 409.
 */
export async function insertPostRow(
  row: PostRow,
  supabase: SupabaseClient = getSupabaseClient(),
): Promise<PostRow> {
  const { data, error } = await supabase.from('posts').insert(row).select();
  if (error) {
    const e = asWriteError(error);
    const err = new Error(`Falha ao inserir post no Supabase: ${e.message}`);
    if (e.code) (err as { code?: string }).code = e.code;
    throw err;
  }
  const inserted = (data ?? []) as PostRow[];
  if (inserted.length !== 1) {
    throw new Error('Insert em posts não retornou exatamente 1 linha.');
  }
  return inserted[0];
}

/**
 * Atualiza a linha de `posts` com o slug (upsert parcial por coluna:
 * a linha enviada substitui a anterior por completo). Retorna null
 * quando nenhuma linha tem esse slug. O `updated_at` é automático
 * (trigger set_updated_at em 0001_schema.sql) — o valor enviado é
 * ignorado pelo banco.
 */
export async function updatePostRowBySlug(
  slug: string,
  row: PostRow,
  supabase: SupabaseClient = getSupabaseClient(),
): Promise<PostRow | null> {
  const { data, error } = await supabase
    .from('posts')
    .update(row)
    .eq('slug', slug)
    .select();
  if (error) {
    throw new Error(
      `Falha ao atualizar post no Supabase: ${asWriteError(error).message}`,
    );
  }
  const updated = (data ?? []) as PostRow[];
  if (updated.length === 0) return null;
  if (updated.length !== 1) {
    throw new Error(`Update em posts afetou ${updated.length} linhas (slug=${slug}).`);
  }
  return updated[0];
}
