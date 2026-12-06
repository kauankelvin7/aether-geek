import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { AccentName } from './accents';
import type { Article, AuthorProfile, HomeEdition, HomeLayoutConfig } from './domain';
import { buildHomeEdition } from './cms/home-layout';

export type { AccentName } from './accents';
export { accentVar, accentForEditorias } from './accents';

/* ------------------------------------------------------------------ */
/* Schema editorial — validação estrita via Zod                        */
/* Retrocompatível com todos os posts existentes em content/posts/     */
/* ------------------------------------------------------------------ */

export const SourceSchema = z.object({
  name: z.string().min(3),
  url: z.string().url().refine((u) => u.startsWith('https://'), 'Fontes primárias devem usar https://'),
  type: z.enum(['primary', 'secondary']).default('primary'),
});

export const CorrectionSchema = z.object({
  date: z.string().datetime({ offset: true }),
  note: z.string().min(10),
});

export const AffiliateLinkSchema = z.object({
  label: z.string().min(2),
  url: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'Links de afiliado devem usar https://'),
  store: z.string().min(2),
  priceHint: z.string().min(1).optional(),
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
  alt: z.string().min(4),
  caption: z.string().min(4),
  credit: z.string().min(2),
  license: z.string().optional(),
  durationSeconds: z.number().positive().optional(),
  captionsVttUrl: z.string().optional(),
  transcript: z.string().optional(),
  posterUrl: z.string().optional(),
  lqip: z.string().optional(),
});

export const BodyBlockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: z.string().min(1) }),
  z.object({ type: z.literal('heading'), level: z.union([z.literal(2), z.literal(3)]), text: z.string().min(1) }),
  z.object({ type: z.literal('image'), asset: MediaAssetSchema }),
  z.object({ type: z.literal('video'), asset: MediaAssetSchema }),
  z.object({ type: z.literal('loop'), asset: MediaAssetSchema }),
  z.object({ type: z.literal('gallery'), items: z.array(MediaAssetSchema).min(1), title: z.string().optional() }),
  z.object({ type: z.literal('quote'), text: z.string().min(4), attribution: z.string().optional() }),
  z.object({ type: z.literal('sources'), items: z.array(SourceSchema).min(1) }),
  z.object({ type: z.literal('review'), review: ReviewSchema }),
  z.object({ type: z.literal('embed'), url: z.string().url(), title: z.string().min(2), credit: z.string().optional() }),
  z.object({ type: z.literal('list'), ordered: z.boolean().optional(), items: z.array(z.string().min(1)).min(1) }),
  z.object({ type: z.literal('table'), headers: z.array(z.string()), rows: z.array(z.array(z.string())) }),
  z.object({ type: z.literal('spoiler'), warning: z.string().min(3), content: z.string().min(3) }),
]);

export const PostSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug deve ser kebab-case'),
  kicker: z.string().min(2).max(40).optional(),
  title: z.string().min(10),
  subtitle: z.string().min(20),
  category: z.enum(['Games', 'Cinema & Séries', 'Tech', 'Reviews']),
  editorias: z.array(z.enum(['games', 'cinema', 'series', 'tecnologia', 'reviews'])).min(1),
  tags: z.array(z.string()).default([]),
  author: z.string().min(2),
  publishedAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
  dateRule: z.enum(['published', 'updated', 'revisited']).default('published'),
  readTimeMinutes: z.number().int().positive(),
  cover: z.object({
    src: z.string().startsWith('/images/posts/').endsWith('.webp'),
    alt: z.string().min(10, 'alt da capa é obrigatório (mín. 10 caracteres)'),
    caption: z.string().min(10),
    credit: z.string().min(2),
    license: z.string().optional(),
  }),
  isHero: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isFeaturedReview: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']),
  sources: z.array(SourceSchema).min(1, 'Toda matéria exige ao menos 1 fonte primária'),
  corrections: z.array(CorrectionSchema).default([]),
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
  slug: 'games' | 'cinema' | 'series' | 'tecnologia' | 'reviews';
  name: string;
  description: string;
  accent: AccentName;
}

export const EDITORIAS: Editoria[] = [
  {
    slug: 'games',
    name: 'Games',
    accent: 'ember',
    description: 'Lançamentos, hardware de consoles e a indústria de jogos — sem hype vazio.',
  },
  {
    slug: 'cinema',
    name: 'Cinema',
    accent: 'ember',
    description: 'Filmes, diretores e bilheteria com contexto, direto das fontes primárias.',
  },
  {
    slug: 'series',
    name: 'Séries',
    accent: 'ember',
    description: 'Séries e streaming analisados como obra, não como algoritmo.',
  },
  {
    slug: 'tecnologia',
    name: 'Tecnologia',
    accent: 'ember',
    description: 'Hardware, computação espacial e produtos que mudam o uso real.',
  },
  {
    slug: 'reviews',
    name: 'Reviews',
    accent: 'ember',
    description: 'Análises com nota, prós, contras e veredito. Sem nota comprada.',
  },
];

export const AUTHORS: AuthorProfile[] = [
  {
    id: 'kauan',
    name: 'Kauan Kelvin',
    role: 'Editor-chefe e curadoria editorial',
    type: 'human',
    bio: 'Define a pauta semanal, revisa todas as matérias, aprova publicações e responde pela política editorial e correções do Éter Geek.',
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
/* Leitura do conteúdo (adaptador CMS -> Domínio, somente servidor)    */
/* ------------------------------------------------------------------ */

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');
const HOME_LAYOUT_FILE = path.join(process.cwd(), 'content', 'home-layout.json');

let cache: Article[] | null = null;

export function clearPostsCache() {
  cache = null;
}

export function loadAllPosts(): Article[] {
  if (cache) return cache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.json'));
  const posts: Article[] = files.map((file) => {
    const raw = JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf-8'));
    const parsed = PostSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Post inválido em content/posts/${file}: ${parsed.error.message}`);
    }
    return parsed.data;
  });
  posts.sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
  cache = posts;
  return posts;
}

export function loadHomeLayoutConfig(): HomeLayoutConfig {
  try {
    if (fs.existsSync(HOME_LAYOUT_FILE)) {
      const raw = JSON.parse(fs.readFileSync(HOME_LAYOUT_FILE, 'utf-8')) as HomeLayoutConfig;
      if (raw && typeof raw.editionNumber === 'number') return raw;
    }
  } catch {
    // fallback seguro
  }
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
  if (slug === 'reviews') return getPublishedPosts().filter((p) => Boolean(p.review));
  return getPublishedPosts().filter((p) => p.editorias.includes(slug as Article['editorias'][number]));
}

export function getHeroPost(): Article {
  return getPublishedPosts().find((p) => p.isHero) ?? getPublishedPosts()[0];
}

export function getTrendingPosts(limit = 4): Article[] {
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
  editorias: string[];
  publishedAt: string;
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
    reviewScore: p.review?.score,
  }));
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://eter-geek.vercel.app';

export { formatDate, scoreLabel } from './format';
