import { z } from 'zod';
import type { AccentName } from './accents';
import { BRAND } from './brand';
import { EDITORIA_SLUGS, EDITORIAS_LIST, type EditoriaSlug } from './editorias';
import type { Article, AuthorProfile, HomeEdition, HomeLayoutConfig } from './domain';
import { buildHomeEdition } from './cms/home-layout';
import { fetchHomeLayoutFromSupabase, fetchPostsFromSupabase } from './supabase';

export type { AccentName } from './accents';
export { accentVar, accentForEditorias } from './accents';
export { EDITORIA_MAP, EDITORIAS_LIST, EDITORIA_SLUGS, editoriaKicker, editoriaLabel } from './editorias';

/* ------------------------------------------------------------------ */
/* Schema editorial — validação estrita via Zod (PROMPT Seção 9.3)    */
/* Falha o build se faltar alt ou credit em qualquer mídia.            */
/* ------------------------------------------------------------------ */

export const SourceSchema = z.object({
  name: z.string().min(3),
  url: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'Fontes primárias devem usar https://'),
  type: z.enum(['primary', 'secondary']).default('primary'),
  publisher: z.string().min(2).optional(),
  publishedAt: z.string().optional(),
  accessedAt: z.string().optional(),
});

export const CorrectionSchema = z.object({
  date: z.string().datetime({ offset: true }),
  note: z.string().min(10),
});

export const FactSheetSchema = z.object({
  title: z.string().min(2).optional(),
  items: z
    .array(
      z.object({
        label: z.string().min(2),
        value: z.string().min(1),
      }),
    )
    .min(1),
});

export const AffiliateLinkSchema = z.object({
  label: z.string().min(2),
  url: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'Links de afiliado devem usar https://'),
  store: z.string().min(2),
  priceHint: z.string().min(1).optional(),
  verifiedAt: z.string().min(1).optional(),
});

export const ReviewSchema = z.object({
  score: z.number().min(0).max(10),
  subject: z.string().min(2).optional(),
  platform: z.string().min(2).optional(),
  verdict: z.string().min(20),
  pros: z.array(z.string().min(3)).min(1),
  cons: z.array(z.string().min(3)).min(1),
  affiliateLinks: z.array(AffiliateLinkSchema).optional(),
});

export const MediaAssetSchema = z.object({
  type: z.enum(['image', 'video', 'loop', 'embed']),
  src: z.string().min(1),
  alt: z.string().min(4, 'alt obrigatório em toda mídia'),
  caption: z.string().min(4, 'caption obrigatória em toda mídia'),
  credit: z.string().min(2, 'credit obrigatório em toda mídia'),
  license: z.string().optional(),
  aspectRatio: z.enum(['16/9', '4/3', '3/2', '1/1']).optional(),
  width: z.enum(['reading', 'wide', 'full']).optional(),
  durationSeconds: z.number().positive().optional(),
  captionsVttUrl: z.string().optional(),
  transcript: z.string().optional(),
  posterUrl: z.string().optional(),
  blurDataURL: z.string().optional(),
  lqip: z.string().optional(),
});

export const BodyBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({ type: z.literal('heading'), level: z.union([z.literal(2), z.literal(3)]), text: z.string().min(1) }),
  z.object({ type: z.literal('image'), asset: MediaAssetSchema }),
  z.object({ type: z.literal('video'), asset: MediaAssetSchema }),
  z.object({
    type: z.literal('heroVideo'),
    title: z.string().min(2),
    videoUrl: z.string().url(),
    posterUrl: z.string().min(1),
    alt: z.string().min(4, 'alt obrigatório no HeroVideo'),
    caption: z.string().optional(),
    credit: z.string().min(2, 'credit obrigatório no HeroVideo'),
    durationSeconds: z.number().positive().optional(),
  }),
  z.object({ type: z.literal('loop'), asset: MediaAssetSchema }),
  z.object({ type: z.literal('gallery'), items: z.array(MediaAssetSchema).min(1), title: z.string().optional() }),
  z.object({ type: z.literal('quote'), text: z.string().min(4), attribution: z.string().optional() }),
  z.object({ type: z.literal('sources'), items: z.array(SourceSchema).min(1) }),
  z.object({ type: z.literal('review'), review: ReviewSchema }),
  z.object({
    type: z.literal('embed'),
    url: z.string().url(),
    title: z.string().min(2),
    provider: z.string().optional(),
    credit: z.string().min(2, 'credit obrigatório em embeds'),
  }),
  z.object({ type: z.literal('list'), ordered: z.boolean().optional(), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal('table'), headers: z.array(z.string()), rows: z.array(z.array(z.string())) }),
  z.object({ type: z.literal('spoiler'), warning: z.string().min(3), content: z.string().min(3) }),
  z.object({ type: z.literal('context'), title: z.string().min(3), content: z.string().min(10) }),
  z.object({ type: z.literal('ficha'), ficha: FactSheetSchema }),
  z.object({
    type: z.literal('comparator'),
    before: z.object({ src: z.string().min(1), alt: z.string().min(4), label: z.string().min(1) }),
    after: z.object({ src: z.string().min(1), alt: z.string().min(4), label: z.string().min(1) }),
    caption: z.string().min(4),
    credit: z.string().min(2, 'credit obrigatório no Comparador'),
  }),
  z.object({
    type: z.literal('timeline'),
    title: z.string().optional(),
    items: z
      .array(
        z.object({
          date: z.string().min(2),
          title: z.string().min(2),
          description: z.string().min(4),
        }),
      )
      .min(2),
  }),
]);

export const PostSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug deve ser kebab-case'),
  kicker: z.string().min(2).max(40).optional(),
  title: z.string().min(10),
  subtitle: z.string().min(20),
  category: z.enum(['Games', 'Cinema', 'Séries', 'Tecnologia', 'Reviews']),
  editorias: z.array(z.enum(EDITORIA_SLUGS)).min(1).max(1),
  tags: z.array(z.string()).default([]),
  author: z.string().min(2),
  publishedAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
  dateRule: z.enum(['published', 'updated', 'revisited']).default('published'),
  readTimeMinutes: z.number().int().positive(),
  cover: z.object({
    // Capa local legada (/images/posts/<slug>.webp) ou URL pública do
    // bucket `covers` no Supabase Storage (pós-migração). Nada além disso.
    src: z
      .string()
      .refine(
        (v) =>
          /^\/images\/posts\/[a-z0-9-]+\.webp$/.test(v) ||
          /^https:\/\/[^/]+\/storage\/v1\/object\/public\/covers\/[a-z0-9-]+\.webp$/.test(v),
        'cover.src deve ser /images/posts/<slug>.webp ou a URL pública do bucket covers no Supabase Storage',
      ),
    alt: z.string().min(10, 'alt da capa é obrigatório (mín. 10 caracteres)'),
    caption: z.string().min(10),
    credit: z.string().min(2),
    license: z.string().optional(),
    // Capa em base64 no banco (12/12/2026): mime presente indica que
    // cover.base64 existe no jsonb e o front serve /api/covers/<slug>.
    // O base64 nunca passa pelo schema nem pelas listagens.
    mime: z
      .string()
      .regex(/^image\/(webp|jpeg|png|avif)$/, 'cover.mime deve ser um tipo de imagem')
      .optional(),
    sha: z
      .string()
      .regex(/^[a-f0-9]{8,64}$/, 'cover.sha deve ser hash hexadecimal curto')
      .optional(),
  }),
  isHero: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isFeaturedReview: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']),
  sources: z.array(SourceSchema).min(1, 'Toda matéria exige ao menos 1 fonte primária'),
  corrections: z.array(CorrectionSchema).default([]),
  ficha: FactSheetSchema.optional(),
  review: ReviewSchema.optional(),
  affiliateLinks: z.array(AffiliateLinkSchema).optional(),
  blocks: z.array(BodyBlockSchema).optional(),
  contentHtml: z.string().min(200),
});

export type Post = z.infer<typeof PostSchema>;
export type Review = z.infer<typeof ReviewSchema>;

/* ------------------------------------------------------------------ */
/* Editorias e Equipe                                                  */
/* ------------------------------------------------------------------ */

export interface Editoria {
  slug: EditoriaSlug;
  name: string;
  description: string;
  accent: AccentName;
}

export const EDITORIAS: Editoria[] = EDITORIAS_LIST.map((e) => ({
  slug: e.slug,
  name: e.label,
  accent: 'ember',
  description: e.description,
}));

export const AUTHORS: AuthorProfile[] = [
  {
    id: 'kauan',
    name: 'Kauan Kelvin',
    role: 'Editor-chefe e curadoria editorial',
    type: 'human',
    bio: `Define a pauta semanal, revisa todas as matérias, aprova publicações e responde pela política editorial e correções do ${BRAND.name}.`,
  },
  {
    id: 'atlas',
    name: 'Atlas (Muse)',
    role: 'Assistente editorial de pesquisa e estruturação',
    type: 'ai-assisted',
    bio: 'Agente editorial do repositório Muse que coleta comunicados oficiais, organiza fontes primárias e prepara rascunhos sempre revisados e aprovados por edição humana antes de ir ao ar.',
  },
];

export const RESERVED_ACCENTS: Record<string, AccentName> = { anime: 'mint' };

export function postAccent(post: Post): AccentName {
  return EDITORIAS.find((e) => e.slug === post.editorias[0])?.accent ?? 'ember';
}

/* ------------------------------------------------------------------ */
/* Leitura do conteúdo — Supabase (adaptador, somente servidor)        */
/*                                                                     */
/* Fonte de verdade: tabelas `posts` e `home_layout` no Supabase,     */
/* lidas com a service role key (server-side only — nunca exposta      */
/* ao cliente). As funções abaixo mantêm as MESMAS assinaturas         */
/* síncronas de antes: elas leem de um cache em memória; o refresh    */
/* é assíncrono e roda em background.                                  */
/*                                                                     */
/* Warm-up do cache:                                                   */
/* - src/instrumentation.ts chama refreshPostsFromSupabase() na        */
/*   subida do servidor;                                              */
/* - POST /api/revalidate chama refreshPostsFromSupabase() após        */
/*   limpar o cache;                                                   */
/* - qualquer getter com cache vazio agenda um refresh (fire-and-     */
/*   forget, com dedupe de refresh em andamento).                     */
/*                                                                     */
/* REGRA DE OURO (serverless): os getters são síncronos e leem o      */
/* cache em memória, mas cada render no Vercel pode acontecer numa     */
/* instância nova, com o cache vazio — e o refresh em background pode  */
/* não concluir antes da resposta (a instância é congelada). Por      */
/* isso TODA rota/página que lê conteúdo chama primeiro               */
/* `await ensurePostsLoaded()`: com o cache vazio, ela AGUARDA o      */
/* refresh antes de renderizar; com o cache quente, retorna na hora.  */
/* Sem esse await, a home e as matérias renderizam vazias em produção. */
/*                                                                     */
/* FALLBACK (a home nunca quebra em branco com 500 seco):              */
/* - Supabase fora / erro de rede / sem credenciais → o erro é         */
/*   logado e o ÚLTIMO cache bom é mantido; a página segue servindo   */
/*   o conteúdo anterior até o próximo refresh.                        */
/* - Se nunca houve uma leitura bem-sucedida, os getters retornam     */
/*   lista vazia (com log de erro) e getHomeEdition monta uma edição  */
/*   vazia (lead null, densidade lean) — a página renderiza o estado  */
/*   vazio amigável, nunca 500.                                        */
/* - Linhas inválidas na tabela são ignoradas com log (ver            */
/*   mapPostRowToArticle em ./supabase) em vez de derrubar a home.    */
/*                                                                     */
/* Nota sobre o import circular com ./supabase: ele é seguro porque    */
/* ./supabase só usa PostSchema dentro de funções (em tempo de         */
/* chamada), nunca na avaliação do módulo.                             */
/* ------------------------------------------------------------------ */

let cache: Article[] | null = null;
let layoutCache: HomeLayoutConfig | null = null;
let refreshPromise: Promise<void> | null = null;
// TTL do cache em memória. Sem expiração, uma instância serverless
// quente que carregou os posts antes de uma publicação servia a lista
// antiga para sempre: o POST /api/revalidate só limpa o cache da
// instância que atende o POST, e a regeneração ISR do sitemap numa
// instância quente antiga produzia sitemap novo com lista velha
// (incidente de 16/12/2026: 34 matérias no sitemap contra 36 no banco).
// Com TTL curto, qualquer instância relê o Supabase em no máximo 60s.
const CACHE_TTL_MS = 60_000;
let cacheLoadedAt = 0;

export function clearPostsCache() {
  cache = null;
  layoutCache = null;
  cacheLoadedAt = 0;
}

/**
 * Atualiza o cache em memória a partir do Supabase (posts + layout).
 * Refresh em andamento é reaproveitado (dedupe). Em caso de erro,
 * mantém o último cache bom e registra o erro — nunca limpa o cache.
 */
export async function refreshPostsFromSupabase(): Promise<void> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const [posts, layout] = await Promise.all([
        fetchPostsFromSupabase(),
        fetchHomeLayoutFromSupabase(),
      ]);
      cache = posts;
      layoutCache = layout;
      cacheLoadedAt = Date.now();
    } catch (err) {
      console.error(
        `[content] Supabase fora do ar ou sem credenciais — mantendo o último cache bom: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

function ensureRefreshScheduled() {
  if (cache === null || layoutCache === null) {
    void refreshPostsFromSupabase();
  }
}

/**
 * Garante o conteúdo carregado antes de renderizar: com o cache vazio
 * ou vencido (TTL de 60s), AGUARDA o refresh do Supabase; com o cache
 * quente e dentro do TTL, retorna na hora. Toda rota/página que lê
 * conteúdo chama isso primeiro — sem ele, uma instância serverless
 * nova renderiza a página vazia (ver o cabeçalho), e sem o TTL uma
 * instância quente antiga regenera páginas e sitemap com lista velha.
 */
export async function ensurePostsLoaded(): Promise<void> {
  if (
    cache === null ||
    layoutCache === null ||
    Date.now() - cacheLoadedAt > CACHE_TTL_MS
  ) {
    await refreshPostsFromSupabase();
  }
}

export function loadAllPosts(): Article[] {
  if (cache) return cache;
  ensureRefreshScheduled();
  console.error(
    '[content] Cache de posts vazio (Supabase ainda não respondeu ou falhou) — retornando lista vazia.',
  );
  return [];
}

export function loadHomeLayoutConfig(): HomeLayoutConfig {
  if (layoutCache) return layoutCache;
  ensureRefreshScheduled();
  return { editionNumber: 42 };
}

export function getPublishedPosts(): Article[] {
  return loadAllPosts().filter((p) => p.status === 'published');
}

export function getHomeEdition(): HomeEdition {
  return buildHomeEdition(getPublishedPosts(), loadHomeLayoutConfig());
}

export function getPostBySlug(slug: string): Article | undefined {
  return getPublishedPosts().find((p) => p.slug === slug);
}

export function getPostsByEditoria(slug: string): Article[] {
  if (slug === 'reviews') return getPublishedPosts().filter((p) => Boolean(p.review) || p.editorias.includes('reviews'));
  return getPublishedPosts().filter((p) => p.editorias.includes(slug as EditoriaSlug));
}

export function getHeroPost(): Article {
  return getPublishedPosts().find((p) => p.isHero) ?? getPublishedPosts()[0];
}

export function getTrendingPosts(limit = 3): Article[] {
  const trending = getPublishedPosts().filter((p) => p.isTrending && !p.isHero);
  return (trending.length ? trending : getPublishedPosts().slice(1)).slice(0, limit);
}

export function getFeaturedReview(): Article | undefined {
  return (
    getPublishedPosts().find((p) => p.isFeaturedReview && p.review) ??
    getPublishedPosts().find((p) => p.review)
  );
}

export function getRelatedPosts(post: Article, limit = 3): Article[] {
  return getPublishedPosts()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const score = (x: Article) =>
        x.editorias.filter((e) => post.editorias.includes(e)).length * 2 +
        x.tags.filter((t) => post.tags.includes(t)).length;
      return score(b) - score(a);
    })
    .slice(0, limit);
}

export function getAllCorrections(): Array<{ slug: string; title: string; date: string; note: string }> {
  const entries: Array<{ slug: string; title: string; date: string; note: string }> = [];
  for (const post of getPublishedPosts()) {
    for (const c of post.corrections ?? []) {
      entries.push({ slug: post.slug, title: post.title, date: c.date, note: c.note });
    }
  }
  entries.sort((a, b) => +new Date(b.date) - +new Date(a.date));
  return entries;
}

export interface SearchItem {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  editorias: EditoriaSlug[];
  publishedAt: string;
  readTimeMinutes: number;
  reviewScore?: number;
}

export function getSearchIndex(): SearchItem[] {
  return getPublishedPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    category: p.category,
    editorias: p.editorias,
    publishedAt: p.publishedAt,
    readTimeMinutes: p.readTimeMinutes,
    reviewScore: p.review?.score,
  }));
}

export const SITE_URL = BRAND.url;

export { formatDate, scoreLabel } from './format';
