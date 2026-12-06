import fs from 'node:fs';
import path from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  __setSupabaseClientForTests,
  type HomeLayoutRow,
  type PostRow,
} from '@/lib/supabase';
import { clearPostsCache, refreshPostsFromSupabase } from '@/lib/content';

/**
 * Helper de teste: aquece o cache de conteúdo com as matérias REAIS dos
 * fixtures locais (content/posts/*.json + content/home-layout.json),
 * através do mesmo cliente Supabase mockado usado nas outras suítes.
 * Sem rede e sem credenciais.
 *
 * Uso: testes que validam o conteúdo real (ex.: redesign-edicao-diaria)
 * chamam `await seedContentCacheFromLocalJson()` num beforeAll e
 * `clearSeededContentCache()` num afterAll. É o substituto, no mundo
 * pós-Supabase, da antiga leitura direta de content/ via fs.
 */

function postJsonToRow(raw: Record<string, unknown>): PostRow {
  return {
    id: String(raw.id),
    slug: String(raw.slug),
    title: String(raw.title),
    subtitle: String(raw.subtitle),
    author: String(raw.author),
    category: String(raw.category),
    editorias: raw.editorias,
    tags: raw.tags,
    status: String(raw.status),
    published_at: String(raw.publishedAt),
    updated_at: String(raw.updatedAt),
    read_time_minutes: Number(raw.readTimeMinutes),
    is_hero: Boolean(raw.isHero),
    is_trending: Boolean(raw.isTrending),
    is_featured_review: Boolean(raw.isFeaturedReview),
    cover: raw.cover,
    sources: raw.sources,
    review: (raw.review as unknown) ?? null,
    corrections: (raw.corrections as unknown) ?? [],
    content_html: String(raw.contentHtml),
    affiliate_links: (raw.affiliateLinks as unknown) ?? null,
    kicker: (raw.kicker as string | undefined) ?? null,
    date_rule: (raw.dateRule as string | undefined) ?? null,
    ficha: raw.ficha,
    blocks: raw.blocks,
  };
}

function layoutJsonToRow(raw: Record<string, unknown>): HomeLayoutRow {
  return {
    edition_number: Number(raw.editionNumber),
    lead_slug: (raw.leadSlug as string | undefined) ?? null,
    column_slugs: raw.columnSlugs,
    highlights_slugs: raw.highlightsSlugs,
    secondary_slugs: raw.secondarySlugs,
    trending_slugs: raw.trendingSlugs,
    ticker_slugs: raw.tickerSlugs,
    featured_review_slug: (raw.featuredReviewSlug as string | undefined) ?? null,
  };
}

function makeMockClient(posts: PostRow[], layout: HomeLayoutRow): SupabaseClient {
  const client = {
    from(table: string) {
      const builder: Record<string, unknown> = {
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        maybeSingle: async () => ({ data: layout, error: null }),
        then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
          const result =
            table === 'posts' ? { data: posts, error: null } : { data: layout, error: null };
          return Promise.resolve(result).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
  };
  return client as unknown as SupabaseClient;
}

export async function seedContentCacheFromLocalJson(): Promise<void> {
  const postsDir = path.join(process.cwd(), 'content', 'posts');
  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.json'));
  const posts = files.map((file) =>
    postJsonToRow(JSON.parse(fs.readFileSync(path.join(postsDir, file), 'utf-8'))),
  );
  const layoutRaw = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'home-layout.json'), 'utf-8'),
  ) as Record<string, unknown>;
  __setSupabaseClientForTests(makeMockClient(posts, layoutJsonToRow(layoutRaw)));
  await refreshPostsFromSupabase();
}

export function clearSeededContentCache(): void {
  clearPostsCache();
  __setSupabaseClientForTests(null);
}
