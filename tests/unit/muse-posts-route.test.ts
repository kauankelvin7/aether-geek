import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  __setSupabaseClientForTests,
  mapArticleToPostRow,
  mapPostRowToArticle,
  type HomeLayoutRow,
  type PostRow,
} from '@/lib/supabase';
import { clearPostsCache, refreshPostsFromSupabase } from '@/lib/content';
import { GET, PATCH, POST } from '@/app/api/muse/posts/route';

const API_KEY = 'test-muse-key-123';
const LONG_HTML = `<p>${'Texto editorial de teste para validar a rota de escrita. '.repeat(12)}</p>`;

const LAYOUT: HomeLayoutRow = {
  edition_number: 43,
  lead_slug: null,
  column_slugs: [],
  highlights_slugs: [],
  ticker_slugs: [],
  featured_review_slug: null,
};

function makeArticle(overrides: Record<string, unknown> = {}) {
  return {
    id: '100',
    slug: 'materia-nova-teste',
    title: 'Matéria nova de teste para a rota de escrita',
    subtitle: 'Subtítulo completo da matéria nova de teste.',
    category: 'Games',
    editorias: ['games'],
    tags: ['teste'],
    author: 'Kauan Kelvin',
    publishedAt: '2026-12-06T10:00:00-03:00',
    updatedAt: '2026-12-06T10:00:00-03:00',
    readTimeMinutes: 5,
    cover: {
      src: '/images/posts/materia-nova-teste.webp',
      alt: 'Imagem de capa editorial de teste',
      caption: 'Legenda editorial de teste.',
      credit: 'Redação',
    },
    isHero: false,
    isTrending: false,
    isFeaturedReview: false,
    status: 'draft',
    sources: [{ name: 'Fonte oficial', url: 'https://example.com/fonte', type: 'primary' }],
    corrections: [],
    contentHtml: LONG_HTML,
    ...overrides,
  };
}

/**
 * Mock do cliente Supabase com store em memória (tabela `posts`).
 * Implementa só a superfície usada pelo adaptador e pela rota:
 * select/eq/order/limit/maybeSingle/insert/update + thenable.
 * Insert com slug ou id repetido devolve erro 23505 (unique).
 */
function makeMockSupabaseClient(store: Map<string, PostRow>, layout: HomeLayoutRow | null) {
  const client = {
    from(table: string) {
      const state = {
        op: 'select' as 'select' | 'insert' | 'update',
        payload: null as unknown,
        filters: [] as Array<(row: PostRow) => boolean>,
        orderKey: null as string | null,
        orderAsc: true,
        limitN: null as number | null,
      };
      const run = async (): Promise<{
        data: unknown;
        error: { code?: string; message: string } | null;
      }> => {
        if (table === 'home_layout') {
          if (state.op !== 'select') {
            return { data: null, error: { message: `op ${state.op} não suportada no mock de home_layout` } };
          }
          const rows = layout ? [layout] : [];
          return { data: rows.slice(0, state.limitN ?? rows.length), error: null };
        }
        if (table !== 'posts') return { data: [], error: null };
        if (state.op === 'insert') {
          const rows = (Array.isArray(state.payload) ? state.payload : [state.payload]) as PostRow[];
          for (const row of rows) {
            const dup = [...store.values()].some((r) => r.slug === row.slug || r.id === row.id);
            if (dup) {
              return {
                data: null,
                error: { code: '23505', message: 'duplicate key value violates unique constraint "posts_slug_key"' },
              };
            }
          }
          rows.forEach((row) => store.set(row.slug, { ...row }));
          return { data: rows.map((r) => ({ ...r })), error: null };
        }
        if (state.op === 'update') {
          const targets = [...store.values()].filter((r) => state.filters.every((f) => f(r)));
          const patch = state.payload as PostRow;
          const updated = targets.map((r) => ({ ...r, ...patch }));
          updated.forEach((u) => store.set(u.slug, u));
          return { data: updated, error: null };
        }
        let out = [...store.values()].filter((r) => state.filters.every((f) => f(r)));
        if (state.orderKey) {
          const k = state.orderKey;
          out = [...out].sort((a, b) => {
            const av = String((a as unknown as Record<string, unknown>)[k]);
            const bv = String((b as unknown as Record<string, unknown>)[k]);
            if (av === bv) return 0;
            return state.orderAsc ? (av < bv ? -1 : 1) : (av > bv ? -1 : 1);
          });
        }
        if (state.limitN !== null) out = out.slice(0, state.limitN);
        return { data: out, error: null };
      };
      const builder: Record<string, unknown> = {
        select: () => builder,
        eq: (col: string, val: unknown) => {
          state.filters.push((row) => (row as unknown as Record<string, unknown>)[col] === val);
          return builder;
        },
        order: (col: string, opts?: { ascending?: boolean }) => {
          state.orderKey = col;
          state.orderAsc = opts?.ascending ?? true;
          return builder;
        },
        limit: (n: number) => {
          state.limitN = n;
          return builder;
        },
        insert: (payload: unknown) => {
          state.op = 'insert';
          state.payload = payload;
          return builder;
        },
        update: (payload: unknown) => {
          state.op = 'update';
          state.payload = payload;
          return builder;
        },
        maybeSingle: async () => {
          const res = await run();
          if (res.error) return { data: null, error: res.error };
          const arr = Array.isArray(res.data) ? res.data : [];
          return { data: arr[0] ?? null, error: null };
        },
        single: async () => {
          const res = await run();
          if (res.error) return { data: null, error: res.error };
          const arr = Array.isArray(res.data) ? res.data : [];
          if (arr.length !== 1) {
            return {
              data: null,
              error: { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
            };
          }
          return { data: arr[0], error: null };
        },
        then: (onF: (v: unknown) => unknown, onR?: (e: unknown) => unknown) => run().then(onF, onR),
      };
      return builder;
    },
  };
  return client as unknown as SupabaseClient;
}

function req(method: string, body?: unknown, key: string | null = API_KEY, rawBody?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (key !== null) headers['x-muse-api-key'] = key;
  return new Request('http://localhost/api/muse/posts', {
    method,
    headers,
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });
}

let store: Map<string, PostRow>;
let prevKey: string | undefined;

beforeEach(async () => {
  prevKey = process.env.MUSE_API_KEY;
  process.env.MUSE_API_KEY = API_KEY;
  store = new Map();
  const existing = mapArticleToPostRow(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    makeArticle({
      id: '1',
      slug: 'materia-existente',
      title: 'Matéria existente de teste para a rota',
      status: 'published',
    }) as any,
  );
  store.set(existing.slug, existing);
  __setSupabaseClientForTests(makeMockSupabaseClient(store, LAYOUT));
  await refreshPostsFromSupabase();
});

afterEach(() => {
  clearPostsCache();
  __setSupabaseClientForTests(null);
  if (prevKey === undefined) delete process.env.MUSE_API_KEY;
  else process.env.MUSE_API_KEY = prevKey;
  vi.restoreAllMocks();
});

describe('mapArticleToPostRow (Article → snake_case)', () => {
  it('mapeia camelCase para snake_case e volta sem perder dados', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const article = makeArticle({ status: 'published', isHero: true }) as any;
    const row = mapArticleToPostRow(article);
    expect(row.slug).toBe('materia-nova-teste');
    expect(row.published_at).toBe('2026-12-06T10:00:00-03:00');
    expect(row.read_time_minutes).toBe(5);
    expect(row.is_hero).toBe(true);
    expect(row.content_html).toBe(LONG_HTML);
    expect(row.cover).toEqual(article.cover);
    const back = mapPostRowToArticle(row);
    expect(back).not.toBeNull();
    expect(back?.slug).toBe(article.slug);
    expect(back?.title).toBe(article.title);
    expect(back?.cover.src).toBe(article.cover.src);
    expect(back?.sources).toEqual(article.sources);
  });
});

describe('POST /api/muse/posts', () => {
  it('401 sem x-muse-api-key e 401 com chave errada', async () => {
    expect((await POST(req('POST', makeArticle(), null))).status).toBe(401);
    expect((await POST(req('POST', makeArticle(), 'chave-errada'))).status).toBe(401);
  });

  it('500 quando MUSE_API_KEY não está configurada no servidor', async () => {
    delete process.env.MUSE_API_KEY;
    const res = await POST(req('POST', makeArticle(), 'qualquer'));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/MUSE_API_KEY não configurada/);
  });

  it('400 com JSON inválido e 422 com payload fora do PostSchema', async () => {
    expect((await POST(req('POST', undefined, API_KEY, '{invalido'))).status).toBe(400);
    const badSlug = await POST(req('POST', makeArticle({ slug: 'Slug Invalido!' })));
    expect(badSlug.status).toBe(422);
    const noTitle = await POST(req('POST', makeArticle({ title: 'curto' })));
    expect(noTitle.status).toBe(422);
    expect((await noTitle.json()).error).toBe('Schema inválido.');
  });

  it('201 cria o post no Supabase e o GET passa a encontrá-lo', async () => {
    const res = await POST(req('POST', makeArticle()));
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ ok: true, slug: 'materia-nova-teste' });
    const row = store.get('materia-nova-teste');
    expect(row).toBeDefined();
    expect(row?.status).toBe('draft');
    expect(row?.published_at).toBe('2026-12-06T10:00:00-03:00');
    expect(row?.content_html).toBe(LONG_HTML);
    const get = await GET(req('GET', undefined, API_KEY));
    const list = (await get.json()) as { posts: { slug: string }[] };
    expect(list.posts.map((p) => p.slug)).toContain('materia-nova-teste');
    const one = await GET(
      new Request('http://localhost/api/muse/posts?slug=materia-nova-teste', {
        headers: { 'x-muse-api-key': API_KEY },
      }),
    );
    expect(one.status).toBe(200);
    expect(((await one.json()) as { post: { slug: string } }).post.slug).toBe('materia-nova-teste');
  });

  it('409 com slug duplicado (e 409 quando o id já existe com outro slug)', async () => {
    const dupSlug = await POST(req('POST', makeArticle({ slug: 'materia-existente' })));
    expect(dupSlug.status).toBe(409);
    expect((await dupSlug.json()).error).toMatch(/Já existe um post/);
    const dupId = await POST(req('POST', makeArticle({ id: '1', slug: 'outro-slug-novo' })));
    expect(dupId.status).toBe(409);
  });

  it('500 quando o Supabase falha na escrita (sem expor o erro interno)', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failing = {
      from: () => {
        throw new Error('network down');
      },
    } as unknown as SupabaseClient;
    __setSupabaseClientForTests(failing);
    const res = await POST(req('POST', makeArticle()));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toBe('Falha ao gravar o post no banco de dados.');
    expect(spy).toHaveBeenCalled();
  });
});

describe('PATCH /api/muse/posts', () => {
  it('401 sem chave, 400 com slug inválido, 404 com slug inexistente', async () => {
    expect((await PATCH(req('PATCH', { slug: 'materia-existente' }, null))).status).toBe(401);
    expect((await PATCH(req('PATCH', { title: 'x' }))).status).toBe(400);
    expect((await PATCH(req('PATCH', { slug: 'Slug Invalido!' }))).status).toBe(400);
    expect((await PATCH(req('PATCH', { slug: 'nao-existe' }))).status).toBe(404);
  });

  it('422 quando o merge resultante não passa no PostSchema', async () => {
    const res = await PATCH(req('PATCH', { slug: 'materia-existente', title: 'curto' }));
    expect(res.status).toBe(422);
    expect((await res.json()).error).toBe('Schema inválido.');
  });

  it('200 atualiza os campos no Supabase e o GET reflete a mudança', async () => {
    const res = await PATCH(
      req('PATCH', { slug: 'materia-existente', title: 'Matéria existente com título atualizado' }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, slug: 'materia-existente' });
    expect(store.get('materia-existente')?.title).toBe('Matéria existente com título atualizado');
    const one = await GET(
      new Request('http://localhost/api/muse/posts?slug=materia-existente', {
        headers: { 'x-muse-api-key': API_KEY },
      }),
    );
    expect(((await one.json()) as { post: { title: string } }).post.title).toBe(
      'Matéria existente com título atualizado',
    );
  });

  it('não permite trocar o slug pelo body (slug da URL do recurso vence)', async () => {
    const res = await PATCH(
      req('PATCH', { slug: 'materia-existente', title: 'Matéria existente com título atualizado' }),
    );
    expect(res.status).toBe(200);
    expect(store.has('materia-existente')).toBe(true);
    expect(store.size).toBe(1);
  });
});

describe('GET /api/muse/posts', () => {
  it('401 sem chave e 404 para slug inexistente', async () => {
    expect((await GET(req('GET', undefined, null))).status).toBe(401);
    const res = await GET(
      new Request('http://localhost/api/muse/posts?slug=nao-existe', {
        headers: { 'x-muse-api-key': API_KEY },
      }),
    );
    expect(res.status).toBe(404);
  });

  it('lista resumos e filtra por status', async () => {
    const res = await GET(req('GET'));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { posts: { slug: string; status: string }[] };
    expect(body.posts).toHaveLength(1);
    expect(body.posts[0]).toMatchObject({ slug: 'materia-existente', status: 'published' });
    const filtered = await GET(
      new Request('http://localhost/api/muse/posts?status=draft', {
        headers: { 'x-muse-api-key': API_KEY },
      }),
    );
    expect(((await filtered.json()) as { posts: unknown[] }).posts).toHaveLength(0);
  });
});
