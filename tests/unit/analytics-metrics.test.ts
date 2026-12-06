import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { POST as viewsPOST } from '@/app/api/views/route';
import { POST as eventsPOST } from '@/app/api/events/route';
import {
  clearPostsCache,
  getPostBySlug,
  refreshPostsFromSupabase,
} from '@/lib/content';
import {
  __setSupabaseClientForTests,
  type HomeLayoutRow,
  type PostRow,
} from '@/lib/supabase';

const SUPABASE_URL = 'https://placeholder.supabase.co';
const REAL_SLUG = 'materia-teste-um';

/**
 * A rota /api/views valida o slug contra `getPostBySlug` (adaptador de
 * leitura do `content.ts`, hoje via Supabase). Nos testes, o cache de
 * posts é aquecido com um cliente Supabase mockado (mesmo padrão de
 * tests/unit/content-supabase.test.ts) — sem rede e sem credenciais.
 */
function makePostRow(): PostRow {
  return {
    id: '1',
    slug: REAL_SLUG,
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
    content_html: `<p>${'Texto editorial de teste para validar o adaptador. '.repeat(12)}</p>`,
    affiliate_links: null,
  };
}

function makeMockSupabaseClient(): SupabaseClient {
  const layoutRow: HomeLayoutRow = {
    edition_number: 43,
    lead_slug: REAL_SLUG,
    column_slugs: [],
    highlights_slugs: [],
    ticker_slugs: [],
    featured_review_slug: null,
  };
  const client = {
    from(table: string) {
      const builder: Record<string, unknown> = {
        select: () => builder,
        order: () => builder,
        limit: () => builder,
        maybeSingle: async () => ({ data: layoutRow, error: null }),
        then(onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) {
          const result =
            table === 'posts'
              ? { data: [makePostRow()], error: null }
              : { data: layoutRow, error: null };
          return Promise.resolve(result).then(onFulfilled, onRejected);
        },
      };
      return builder;
    },
  };
  return client as unknown as SupabaseClient;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

interface FetchCall {
  url: string;
  method: string;
  body: string | null;
}

describe('métricas — rotas /api/views e /api/events (Supabase mockado, sem rede)', () => {
  const calls: FetchCall[] = [];
  let fetchImpl: (url: string, init?: RequestInit) => Promise<Response>;
  const realSlug = REAL_SLUG;

  beforeEach(async () => {
    calls.length = 0;
    process.env.SUPABASE_URL = SUPABASE_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'placeholder-service-role-key';
    __setSupabaseClientForTests(makeMockSupabaseClient());
    await refreshPostsFromSupabase();
    expect(getPostBySlug(realSlug)?.slug).toBe(realSlug);
    fetchImpl = async () => jsonResponse({});
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        calls.push({
          url,
          method: init?.method ?? 'GET',
          body: typeof init?.body === 'string' ? init.body : null,
        });
        return fetchImpl(url, init);
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearPostsCache();
    __setSupabaseClientForTests(null);
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  function viewsFetchBehavior(currentViews: number) {
    fetchImpl = async (url: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      if (method === 'POST' && url.includes('/post_views')) return new Response(null, { status: 201 });
      if (method === 'GET' && url.includes('/post_views'))
        return jsonResponse([{ slug: realSlug, views: currentViews }]);
      if (method === 'PATCH' && url.includes('/post_views')) {
        const expected = `views=eq.${currentViews}`;
        if (!url.includes(expected)) return jsonResponse([]);
        return jsonResponse([{ slug: realSlug, views: currentViews + 1 }]);
      }
      return jsonResponse({}, 404);
    };
  }

  it('views: incrementa com PATCH condicional views=eq.N e responde ok:true', async () => {
    viewsFetchBehavior(41);
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const patch = calls.find((c) => c.method === 'PATCH');
    expect(patch).toBeDefined();
    expect(patch?.url).toContain('views=eq.41');
    expect(JSON.parse(patch?.body ?? '{}')).toEqual(
      expect.objectContaining({ views: 42 }),
    );
  });

  it('views: repete o compare-and-swap quando perde a corrida (PATCH vazio)', async () => {
    let views = 41;
    fetchImpl = async (url: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET';
      if (method === 'POST') return new Response(null, { status: 201 });
      if (method === 'GET') return jsonResponse([{ slug: realSlug, views }]);
      if (method === 'PATCH') {
        // Primeira tentativa perde a corrida; a segunda vence.
        if (url.includes('views=eq.41')) {
          views = 42;
          return jsonResponse([]);
        }
        return jsonResponse([{ slug: realSlug, views: 43 }]);
      }
      return jsonResponse({}, 404);
    };
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls.filter((c) => c.method === 'PATCH').length).toBe(2);
  });

  it('views: rejeita slug com formato inválido sem chamar o Supabase', async () => {
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'Slug Com Espaço!' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
    expect(calls.length).toBe(0);
  });

  it('views: rejeita slug válido que não é um post existente', async () => {
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: 'materia-que-nao-existe-123' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
    expect(calls.length).toBe(0);
  });

  it('views: erro de rede no Supabase responde 200 ok:false (nunca 500)', async () => {
    fetchImpl = async () => {
      throw new Error('rede fora');
    };
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
  });

  it('views: sem env do Supabase responde 200 ok:false sem chamar fetch', async () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const res = await viewsPOST(
      new Request('http://localhost/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
    expect(calls.length).toBe(0);
  });

  it('events: insere evento válido e responde ok:true', async () => {
    fetchImpl = async (url: string, init?: RequestInit) => {
      if ((init?.method ?? 'GET') === 'POST' && url.includes('/events')) {
        return new Response(null, { status: 201 });
      }
      return jsonResponse({}, 404);
    };
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'card_click', slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe(`${SUPABASE_URL}/rest/v1/events`);
    expect(JSON.parse(calls[0].body ?? '{}')).toEqual({
      type: 'card_click',
      slug: realSlug,
      target: null,
    });
  });

  it('events: rejeita type fora da lista fechada sem chamar o Supabase', async () => {
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'scroll_depth', slug: realSlug }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
    expect(calls.length).toBe(0);
  });

  it('events: rejeita campo extra (ip, userAgent, cookie) — sem PII', async () => {
    for (const extra of [{ ip: '1.2.3.4' }, { userAgent: 'Mozilla' }, { cookie: 'x=1' }]) {
      calls.length = 0;
      const res = await eventsPOST(
        new Request('http://localhost/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'card_click', slug: realSlug, ...extra }),
        }),
      );
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: false });
      expect(calls.length).toBe(0);
    }
  });

  it('events: erro do Supabase (500) responde 200 ok:false', async () => {
    fetchImpl = async () => jsonResponse({ message: 'boom' }, 500);
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'nav_click', target: '/editoria/games' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
  });

  it('events: erro de rede responde 200 ok:false (nunca 500)', async () => {
    fetchImpl = async () => {
      throw new Error('rede fora');
    };
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'share_click', slug: realSlug, target: 'whatsapp' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: false });
  });

  it("events: aceita home_view (CTR da home) com slug NULL e target '/'", async () => {
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'home_view', target: '/' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls.length).toBe(1);
    expect(JSON.parse(calls[0].body ?? '{}')).toEqual({
      type: 'home_view',
      slug: null,
      target: '/',
    });
  });

  it('events: aceita page_view (fallback documentado) com target = caminho da página', async () => {
    const res = await eventsPOST(
      new Request('http://localhost/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'page_view', target: '/editoria/games' }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(calls.length).toBe(1);
    expect(JSON.parse(calls[0].body ?? '{}')).toEqual({
      type: 'page_view',
      slug: null,
      target: '/editoria/games',
    });
  });
});
