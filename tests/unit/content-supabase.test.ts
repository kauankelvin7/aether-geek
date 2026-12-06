import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  __setSupabaseClientForTests,
  fetchHomeLayoutFromSupabase,
  fetchPostsFromSupabase,
  getSupabaseClient,
  mapHomeLayoutRowToConfig,
  mapPostRowToArticle,
  type HomeLayoutRow,
  type PostRow,
} from '@/lib/supabase';
import {
  clearPostsCache,
  getHeroPost,
  getHomeEdition,
  getPostBySlug,
  getPostsByEditoria,
  getPublishedPosts,
  loadAllPosts,
  refreshPostsFromSupabase,
} from '@/lib/content';

const LONG_HTML = `<p>${'Texto editorial de teste para validar o adaptador. '.repeat(12)}</p>`;

function makeRow(overrides: Partial<PostRow> = {}): PostRow {
  return {
    id: '1',
    slug: 'materia-teste-um',
    title: 'Matéria de teste número um com título editorial',
    subtitle: 'Subtítulo completo da matéria de teste número um.',
    author: 'Kauan Kelvin',
    category: 'Games',
    editorias: ['games'],
    tags: ['teste'],
    status: 'published',
    published_at: '2026-12-06T10:00:00-03:00',
    updated_at: '2026-12-06T10:00:00-03:00',
    read_time_minutes: 5,
    is_hero: false,
    is_trending: false,
    is_featured_review: false,
    cover: {
      src: '/images/posts/gta-vi-vice-city-nova-era.webp',
      alt: 'Imagem de capa editorial de teste',
      caption: 'Legenda editorial de teste.',
      credit: 'Redação',
    },
    sources: [{ name: 'Fonte oficial', url: 'https://example.com/fonte', type: 'primary' }],
    review: null,
    corrections: [],
    content_html: LONG_HTML,
    affiliate_links: null,
    ...overrides,
  };
}

function makeLayoutRow(overrides: Partial<HomeLayoutRow> = {}): HomeLayoutRow {
  return {
    edition_number: 43,
    lead_slug: 'materia-teste-um',
    column_slugs: [],
    highlights_slugs: [],
    ticker_slugs: [],
    featured_review_slug: null,
    ...overrides,
  };
}

/** Query builder falso: thenable para `posts`, maybeSingle() para `home_layout`. */
function makeMockClient(opts: {
  posts?: PostRow[];
  layout?: HomeLayoutRow | null;
  fail?: boolean;
}): SupabaseClient {
  const client = {
    from(table: string) {
      const builder: Record<string, unknown> = {
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        maybeSingle: async () => {
          if (opts.fail) return { data: null, error: { message: 'network down' } };
          return { data: opts.layout ?? null, error: null };
        },
        then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
          const result = opts.fail
            ? { data: null, error: { message: 'network down' } }
            : { data: table === 'posts' ? (opts.posts ?? []) : (opts.layout ?? null), error: null };
          return Promise.resolve(result).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
  };
  return client as unknown as SupabaseClient;
}

afterEach(() => {
  clearPostsCache();
  __setSupabaseClientForTests(null);
  vi.restoreAllMocks();
});

describe('mapPostRowToArticle (snake_case → Article)', () => {
  it('mapeia colunas snake_case para camelCase validando com PostSchema', () => {
    const row = makeRow({
      is_hero: true,
      is_trending: true,
      read_time_minutes: 8,
      review: {
        score: 9.5,
        verdict: 'Veredito de teste completo e objetivo para validar review.',
        pros: ['Ponto positivo'],
        cons: ['Ponto negativo'],
      },
      affiliate_links: [{ label: 'Comprar', url: 'https://example.com/loja', store: 'Loja' }],
    });
    const article = mapPostRowToArticle(row);
    expect(article).not.toBeNull();
    expect(article?.slug).toBe('materia-teste-um');
    expect(article?.publishedAt).toBe('2026-12-06T10:00:00-03:00');
    expect(article?.readTimeMinutes).toBe(8);
    expect(article?.isHero).toBe(true);
    expect(article?.isTrending).toBe(true);
    expect(article?.review?.score).toBe(9.5);
    expect(article?.affiliateLinks?.[0].store).toBe('Loja');
    expect(article?.corrections).toEqual([]);
    expect(article?.dateRule).toBe('published');
    expect(article?.cover.src).toBe('/images/posts/gta-vi-vice-city-nova-era.webp');
  });

  it('retorna null (com log) quando a linha não passa no PostSchema', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bad = makeRow({ title: 'curto', content_html: '<p>curto</p>' });
    expect(mapPostRowToArticle(bad)).toBeNull();
    expect(spy).toHaveBeenCalled();
  });
});

describe('mapHomeLayoutRowToConfig', () => {
  it('mapeia edição e slugs snake_case para camelCase', () => {
    const config = mapHomeLayoutRowToConfig(
      makeLayoutRow({ lead_slug: 'materia-teste-um', ticker_slugs: ['a', 'b'] }),
    );
    expect(config.editionNumber).toBe(43);
    expect(config.leadSlug).toBe('materia-teste-um');
    expect(config.tickerSlugs).toEqual(['a', 'b']);
  });
});

describe('fetchPostsFromSupabase (mock, sem rede)', () => {
  it('ordena por publishedAt desc mesmo com linhas fora de ordem', async () => {
    const rows = [
      makeRow({ id: '2', slug: 'meio', published_at: '2026-12-04T10:00:00-03:00' }),
      makeRow({ id: '3', slug: 'mais-nova', published_at: '2026-12-06T12:00:00-03:00' }),
      makeRow({ id: '1', slug: 'mais-antiga', published_at: '2026-12-01T10:00:00-03:00' }),
    ];
    const posts = await fetchPostsFromSupabase(makeMockClient({ posts: rows }));
    expect(posts.map((p) => p.slug)).toEqual(['mais-nova', 'meio', 'mais-antiga']);
  });

  it('ignora linhas inválidas sem derrubar as válidas', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const rows = [makeRow(), makeRow({ id: '9', slug: 'invalida', title: 'x' })];
    const posts = await fetchPostsFromSupabase(makeMockClient({ posts: rows }));
    expect(posts).toHaveLength(1);
    expect(posts[0].slug).toBe('materia-teste-um');
    expect(spy).toHaveBeenCalled();
  });

  it('lança erro claro quando o Supabase retorna erro', async () => {
    await expect(fetchPostsFromSupabase(makeMockClient({ fail: true }))).rejects.toThrow(
      /Falha ao ler posts do Supabase/,
    );
  });
});

describe('fetchHomeLayoutFromSupabase (mock, sem rede)', () => {
  it('retorna o fallback editionNumber=42 quando a leitura falha', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const config = await fetchHomeLayoutFromSupabase(makeMockClient({ fail: true }));
    expect(config).toEqual({ editionNumber: 42 });
    expect(spy).toHaveBeenCalled();
  });

  it('retorna fallback quando a tabela está vazia', async () => {
    const config = await fetchHomeLayoutFromSupabase(makeMockClient({ layout: null }));
    expect(config).toEqual({ editionNumber: 42 });
  });
});

describe('getSupabaseClient sem credenciais', () => {
  it('falha com erro claro quando SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY faltam', () => {
    const prevUrl = process.env.SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    try {
      expect(() => getSupabaseClient()).toThrow(/SUPABASE_URL.*SUPABASE_SERVICE_ROLE_KEY/);
    } finally {
      if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
    }
  });
});

describe('content.ts sobre o Supabase (getters síncronos + cache)', () => {
  const rows = [
    makeRow({
      id: '1',
      slug: 'hero-games',
      title: 'Matéria hero de games com título editorial',
      published_at: '2026-12-06T12:00:00-03:00',
      is_hero: true,
      is_trending: true,
      editorias: ['games'],
    }),
    makeRow({
      id: '2',
      slug: 'review-cinema',
      title: 'Review de cinema com título editorial longo',
      subtitle: 'Subtítulo completo da review de cinema de teste.',
      category: 'Cinema',
      editorias: ['cinema'],
      published_at: '2026-12-05T10:00:00-03:00',
      is_featured_review: true,
      review: {
        score: 8.5,
        verdict: 'Veredito de teste completo e objetivo para validar review.',
        pros: ['Ponto positivo'],
        cons: ['Ponto negativo'],
      },
    }),
    makeRow({
      id: '3',
      slug: 'rascunho-games',
      title: 'Rascunho de games com título editorial longo',
      published_at: '2026-12-06T11:00:00-03:00',
      status: 'draft',
      editorias: ['games'],
    }),
  ];

  it('getPublishedPosts/getPostBySlug/getHeroPost/getPostsByEditoria leem do cache', async () => {
    __setSupabaseClientForTests(
      makeMockClient({ posts: rows, layout: makeLayoutRow({ lead_slug: 'hero-games' }) }),
    );
    await refreshPostsFromSupabase();

    expect(getPublishedPosts().map((p) => p.slug)).toEqual(['hero-games', 'review-cinema']);
    expect(getPostBySlug('review-cinema')?.title).toContain('Review de cinema');
    expect(getPostBySlug('rascunho-games')).toBeUndefined();
    expect(getHeroPost().slug).toBe('hero-games');
    expect(getPostsByEditoria('games').map((p) => p.slug)).toEqual(['hero-games']);
    expect(getPostsByEditoria('cinema').map((p) => p.slug)).toEqual(['review-cinema']);
  });

  it('getHomeEdition usa o layout do Supabase (editionNumber e lead)', async () => {
    __setSupabaseClientForTests(
      makeMockClient({ posts: rows, layout: makeLayoutRow({ lead_slug: 'review-cinema' }) }),
    );
    await refreshPostsFromSupabase();
    const edition = getHomeEdition();
    expect(edition.editionNumber).toBe(43);
    expect(edition.lead?.slug).toBe('review-cinema');
    expect(edition.totalPublished).toBe(2);
  });

  it('fallback: Supabase fora mantém o último cache bom', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    __setSupabaseClientForTests(makeMockClient({ posts: rows, layout: makeLayoutRow() }));
    await refreshPostsFromSupabase();
    expect(getPublishedPosts()).toHaveLength(2);

    // Supabase cai: o refresh falha, o erro é logado e o cache bom
    // permanece — a home segue servindo o conteúdo anterior.
    __setSupabaseClientForTests(makeMockClient({ fail: true }));
    await refreshPostsFromSupabase();
    expect(getPublishedPosts()).toHaveLength(2);
    expect(getPostBySlug('hero-games')).toBeDefined();
    expect(spy).toHaveBeenCalled();
  });

  it('fallback: cache frio + Supabase fora → edição vazia, sem 500', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    __setSupabaseClientForTests(makeMockClient({ fail: true }));
    await refreshPostsFromSupabase();
    expect(loadAllPosts()).toEqual([]);
    const edition = getHomeEdition();
    expect(edition.lead).toBeNull();
    expect(edition.totalPublished).toBe(0);
    expect(edition.allPublished).toEqual([]);
    expect(spy).toHaveBeenCalled();
  });
});
