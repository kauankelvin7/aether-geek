import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Schema editorial — validação estrita via Zod                        */
/* ------------------------------------------------------------------ */

export const SourceSchema = z.object({
  name: z.string().min(3),
  url: z.string().url().refine((u) => u.startsWith('https://'), 'Fontes primárias devem usar https://'),
});

export const ReviewSchema = z.object({
  score: z.number().min(0).max(10),
  verdict: z.string().min(20),
  pros: z.array(z.string().min(3)).min(1),
  cons: z.array(z.string().min(3)).min(1),
});

export const PostSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug deve ser kebab-case'),
  title: z.string().min(10),
  subtitle: z.string().min(20),
  category: z.enum(['Games', 'Cinema & Séries', 'Tech', 'Reviews']),
  editorias: z.array(z.enum(['games', 'cinema', 'series', 'tecnologia', 'reviews'])).min(1),
  tags: z.array(z.string()).default([]),
  author: z.string().min(2),
  publishedAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
  readTimeMinutes: z.number().int().positive(),
  cover: z.object({
    src: z.string().startsWith('/images/posts/').endsWith('.webp'),
    alt: z.string().min(10, 'alt da capa é obrigatório (mín. 10 caracteres)'),
    caption: z.string().min(10),
    credit: z.string().min(2),
  }),
  isHero: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isFeaturedReview: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']),
  sources: z.array(SourceSchema).min(1, 'Toda matéria exige ao menos 1 fonte primária'),
  review: ReviewSchema.optional(),
  contentHtml: z.string().min(200),
});

export type Post = z.infer<typeof PostSchema>;
export type Review = z.infer<typeof ReviewSchema>;

/* ------------------------------------------------------------------ */
/* Editorias                                                           */
/* ------------------------------------------------------------------ */

import type { AccentName } from './accents';

export type { AccentName } from './accents';
export { accentVar, accentForEditorias } from './accents';

export interface Editoria {
  slug: 'games' | 'cinema' | 'series' | 'tecnologia' | 'reviews';
  name: string;
  description: string;
  /** Acento por editoria (Design System Neo-Retrô v1.0, seção 3.2). */
  accent: AccentName;
}

export const EDITORIAS: Editoria[] = [
  { slug: 'games', name: 'Games', accent: 'ember', description: 'Lançamentos, hardware de consoles e a indústria de jogos — sem hype vazio.' },
  { slug: 'cinema', name: 'Cinema', accent: 'gilt', description: 'Filmes, diretores e bilheteria com contexto, direto das fontes primárias.' },
  { slug: 'series', name: 'Séries', accent: 'ether', description: 'Séries e streaming analisados como obra, não como algoritmo.' },
  { slug: 'tecnologia', name: 'Tecnologia', accent: 'sky', description: 'Hardware, computação espacial e produtos que mudam o uso real.' },
  { slug: 'reviews', name: 'Reviews', accent: 'gilt', description: 'Análises com nota, prós, contras e veredito. Sem nota comprada.' },
];

/** Anime = mint está reservado para a editoria futura (DS v1.0, seção 3.2). */
export const RESERVED_ACCENTS: Record<string, AccentName> = { anime: 'mint' };

/** Acento dominante de um post: o da sua primeira editoria. */
export function postAccent(post: Post): AccentName {
  return EDITORIAS.find((e) => e.slug === post.editorias[0])?.accent ?? 'ether';
}

/* ------------------------------------------------------------------ */
/* Leitura do conteúdo (somente servidor)                              */
/* ------------------------------------------------------------------ */

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

let cache: Post[] | null = null;

export function loadAllPosts(): Post[] {
  if (cache) return cache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.json'));
  const posts = files.map((file) => {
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

export function getPublishedPosts(): Post[] {
  return loadAllPosts().filter((p) => p.status === 'published');
}

export function getPostBySlug(slug: string): Post | undefined {
  return getPublishedPosts().find((p) => p.slug === slug);
}

export function getPostsByEditoria(slug: string): Post[] {
  if (slug === 'reviews') return getPublishedPosts().filter((p) => Boolean(p.review));
  return getPublishedPosts().filter((p) => p.editorias.includes(slug as Post['editorias'][number]));
}

export function getHeroPost(): Post {
  return getPublishedPosts().find((p) => p.isHero) ?? getPublishedPosts()[0];
}

export function getTrendingPosts(limit = 4): Post[] {
  const trending = getPublishedPosts().filter((p) => p.isTrending && !p.isHero);
  return (trending.length ? trending : getPublishedPosts().slice(1)).slice(0, limit);
}

export function getFeaturedReview(): Post | undefined {
  return getPublishedPosts().find((p) => p.isFeaturedReview && p.review)
    ?? getPublishedPosts().find((p) => p.review);
}

export function getRelatedPosts(post: Post, limit = 3): Post[] {
  return getPublishedPosts()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const score = (x: Post) =>
        x.editorias.filter((e) => post.editorias.includes(e)).length * 2 +
        x.tags.filter((t) => post.tags.includes(t)).length;
      return score(b) - score(a);
    })
    .slice(0, limit);
}

export interface SearchItem {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
}

export function getSearchIndex(): SearchItem[] {
  return getPublishedPosts().map((p) => ({
    slug: p.slug, title: p.title, subtitle: p.subtitle, category: p.category,
  }));
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aether-geek.vercel.app';

export { formatDate, scoreLabel } from './format';
