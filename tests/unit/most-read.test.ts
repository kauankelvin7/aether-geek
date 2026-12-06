import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { buildHomeEdition } from '@/lib/cms/home-layout';
import { getPublishedPosts, loadHomeLayoutConfig } from '@/lib/content';
import { getMostReadPosts } from '@/lib/most-read';
import { __setSupabaseClientForTests } from '@/lib/supabase';
import {
  clearSeededContentCache,
  seedContentCacheFromLocalJson,
} from './supabase-test-utils';

/**
 * Mock só das tabelas de métricas (post_views / events) para getMostReadPosts.
 * O conteúdo (posts + layout) vem do seed real via supabase-test-utils.
 */
function makeMetricsMock(opts: {
  views?: Array<{ slug: string; views: number }>;
  events?: Array<{ slug: string; type: string }>;
  failTables?: string[];
}): SupabaseClient {
  const failTables = new Set(opts.failTables ?? []);
  const client = {
    from(table: string) {
      const fail = failTables.has(table);
      const tableData = table === 'post_views' ? (opts.views ?? []) : (opts.events ?? []);
      const builder: Record<string, unknown> = {
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        gt: () => builder,
        gte: () => builder,
        in: () => builder,
        maybeSingle: async () => ({ data: null, error: null }),
        then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
          const result = fail
            ? { data: null, error: { message: 'mock error' } }
            : { data: tableData, error: null };
          return Promise.resolve(result).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
  };
  return client as unknown as SupabaseClient;
}

beforeAll(async () => {
  await seedContentCacheFromLocalJson();
});

afterAll(() => {
  clearSeededContentCache();
});

// Antes de cada teste, remove o cliente mockado do seed: cada teste injeta
// o seu próprio mock de métricas (ou nenhum, no caso do fallback sem credenciais).
beforeEach(() => {
  __setSupabaseClientForTests(null);
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
});

describe('Mais lidas — getMostReadPosts', () => {
  it('sem credenciais do Supabase, cai para as mais recentes sem expor contagens', async () => {
    const result = await getMostReadPosts(5, 30);
    expect(result.source).toBe('recent');
    expect(result.posts).toHaveLength(5);
    // Ordenado por recência e sem nenhum campo de contagem no retorno.
    const dates = result.posts.map((p) => +new Date(p.publishedAt));
    expect([...dates].sort((a, b) => b - a)).toEqual(dates);
    for (const post of result.posts) {
      expect(post).not.toHaveProperty('views');
    }
  });

  it('respeita o limite pedido', async () => {
    const result = await getMostReadPosts(3, 30);
    expect(result.posts).toHaveLength(3);
  });

  it('ordena por score = views + 10 × cliques recentes (card/lead), ignorando outros tipos', async () => {
    const published = getPublishedPosts();
    const [p0, , p2, , p4, , p6, , p8, p9] = published;
    __setSupabaseClientForTests(
      makeMetricsMock({
        views: [
          { slug: p0.slug, views: 200 },
          { slug: p2.slug, views: 100 },
          { slug: p4.slug, views: 50 },
          { slug: p6.slug, views: 30 },
          { slug: p8.slug, views: 10 },
          { slug: p9.slug, views: 5 },
          { slug: 'slug-fantasma', views: 999 },
        ],
        events: [
          ...Array.from({ length: 10 }, () => ({ slug: p4.slug, type: 'card_click' })),
          ...Array.from({ length: 3 }, () => ({ slug: p0.slug, type: 'lead_click' })),
          ...Array.from({ length: 2 }, () => ({ slug: p2.slug, type: 'page_view' })),
          { slug: 'slug-fantasma', type: 'card_click' },
        ],
      }),
    );

    const result = await getMostReadPosts(5, 30);
    expect(result.source).toBe('views');
    // p0: 200+30=230 · p4: 50+100=150 · p2: 100 · p6: 30 · p8: 10
    expect(result.posts.map((p) => p.slug)).toEqual([
      p0.slug,
      p4.slug,
      p2.slug,
      p6.slug,
      p8.slug,
    ]);
  });

  it('com menos de `limit` posts com views, cai para as mais recentes', async () => {
    const published = getPublishedPosts();
    __setSupabaseClientForTests(
      makeMetricsMock({
        views: [
          { slug: published[0].slug, views: 200 },
          { slug: published[1].slug, views: 100 },
        ],
        events: [],
      }),
    );

    const result = await getMostReadPosts(5, 30);
    expect(result.source).toBe('recent');
    expect(result.posts.map((p) => p.slug)).toEqual(published.slice(0, 5).map((p) => p.slug));
  });

  it('sem events (erro na consulta), o ranking segue só com post_views', async () => {
    const published = getPublishedPosts();
    const [p0, , p2, , p4, , p6, , p8] = published;
    __setSupabaseClientForTests(
      makeMetricsMock({
        views: [
          { slug: p0.slug, views: 200 },
          { slug: p2.slug, views: 100 },
          { slug: p4.slug, views: 50 },
          { slug: p6.slug, views: 30 },
          { slug: p8.slug, views: 10 },
        ],
        failTables: ['events'],
      }),
    );

    const result = await getMostReadPosts(5, 30);
    expect(result.source).toBe('views');
    expect(result.posts.map((p) => p.slug)).toEqual([
      p0.slug,
      p2.slug,
      p4.slug,
      p6.slug,
      p8.slug,
    ]);
  });

  it('com post_views fora do ar, cai para as mais recentes', async () => {
    const published = getPublishedPosts();
    __setSupabaseClientForTests(makeMetricsMock({ failTables: ['post_views'] }));

    const result = await getMostReadPosts(5, 30);
    expect(result.source).toBe('recent');
    expect(result.posts.map((p) => p.slug)).toEqual(published.slice(0, 5).map((p) => p.slug));
  });
});

describe('Mais lidas — buildHomeEdition', () => {
  it('consome o ranking resolvido com dedup estrita e mantém a origem views', () => {
    const published = getPublishedPosts();
    const config = loadHomeLayoutConfig();
    // Ranking invertido (mais antigas primeiro) para provar que a ordem vem da entrada.
    const ranking = [...published].reverse();
    const edition = buildHomeEdition(published, config, { posts: ranking, source: 'views' });

    expect(edition.mostReadSource).toBe('views');
    expect(edition.mostRead.length).toBeGreaterThan(0);
    expect(edition.mostRead.length).toBeLessThanOrEqual(5);

    const taken = new Set([
      edition.lead?.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      edition.featuredReview?.id,
    ]);
    for (const post of edition.mostRead) {
      expect(taken.has(post.id)).toBe(false);
    }
    // Ordem relativa do ranking preservada após a dedup.
    const order = ranking.map((p) => p.id);
    const picked = edition.mostRead.map((p) => order.indexOf(p.id));
    expect([...picked].sort((a, b) => a - b)).toEqual(picked);

    // Dedup global continua valendo com o novo slot incluído.
    const all = [
      edition.lead!.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      edition.featuredReview!.id,
      ...edition.mostRead.map((p) => p.id),
      ...edition.latest.map((p) => p.id),
    ];
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBe(edition.totalPublished);
  });

  it('sem entrada, preenche com as mais recentes e titula como fallback', () => {
    const published = getPublishedPosts();
    const edition = buildHomeEdition(published, loadHomeLayoutConfig());

    expect(edition.mostReadSource).toBe('recent');
    expect(edition.mostRead).toHaveLength(5);
    const used = new Set([
      edition.lead?.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      edition.featuredReview?.id,
    ]);
    for (const post of edition.mostRead) expect(used.has(post.id)).toBe(false);
  });

  it('se nada do ranking sobreviver à dedup, vira fallback por recência', () => {
    const published = getPublishedPosts();
    const config = loadHomeLayoutConfig();
    const editionWithout = buildHomeEdition(published, config);
    // Ranking composto só pelos posts que os outros slots já consomem.
    const consumed = [
      editionWithout.lead!,
      ...editionWithout.column,
      ...editionWithout.highlights,
      editionWithout.featuredReview!,
    ];
    const edition = buildHomeEdition(published, config, { posts: consumed, source: 'views' });

    expect(edition.mostReadSource).toBe('recent');
    expect(edition.mostRead).toHaveLength(5);
  });

  it('em densidade enxuta, o slot não quebra a dedup global', () => {
    const published = getPublishedPosts().slice(0, 4);
    const edition = buildHomeEdition(published, { editionNumber: 1 });

    const all = [
      edition.lead?.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      edition.featuredReview?.id,
      ...edition.mostRead.map((p) => p.id),
      ...edition.latest.map((p) => p.id),
    ].filter(Boolean);
    expect(new Set(all).size).toBe(all.length);
  });
});
