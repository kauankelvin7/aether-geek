import { NextResponse } from 'next/server';
import {
  PostSchema,
  clearPostsCache,
  ensurePostsLoaded,
  loadAllPosts,
  refreshPostsFromSupabase,
} from '@/lib/content';
import { requireMuseKey } from '@/lib/muse-auth';
import {
  fetchPostRowBySlug,
  insertPostRow,
  isUniqueViolation,
  mapArticleToPostRow,
  mapPostRowToArticle,
  updatePostRowBySlug,
} from '@/lib/supabase';

/**
 * /api/muse/posts — CRUD dos posts no Supabase (tabela `posts`).
 *
 * A leitura (GET) já vinha do cache Supabase via loadAllPosts(); a
 * escrita (POST/PATCH) migrou de content/posts/*.json para a tabela —
 * um post criado aqui aparece no site após a revalidação do cache.
 * Contratos preservados: métodos, payloads, códigos de retorno e
 * autenticação x-muse-api-key. O `updated_at` é automático (trigger
 * set_updated_at); o valor enviado é ignorado pelo banco.
 *
 * GET /api/muse/posts — lista posts (resumo). Requer x-muse-api-key.
 * Query: ?status=draft|published|archived filtra a lista;
 * ?slug=<slug> retorna o post COMPLETO (404 se não existir).
 */
export async function GET(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
  await ensurePostsLoaded();
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  if (slug) {
    const post = loadAllPosts().find((p) => p.slug === slug);
    if (!post) return NextResponse.json({ error: 'Post não encontrado.' }, { status: 404 });
    return NextResponse.json({ post });
  }
  const status = searchParams.get('status');
  const posts = loadAllPosts()
    .filter((p) => !status || p.status === status)
    .map((p) => ({
      slug: p.slug, title: p.title, status: p.status, category: p.category,
      editorias: p.editorias, publishedAt: p.publishedAt, review: p.review?.score ?? null,
    }));
  return NextResponse.json({ posts });
}

/** POST /api/muse/posts — cria um post (nasce como rascunho por padrão). */
export async function POST(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }
  const parsed = PostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Schema inválido.', issues: parsed.error.issues }, { status: 422 });
  }
  const article = parsed.data;
  try {
    const existing = await fetchPostRowBySlug(article.slug);
    if (existing) {
      return NextResponse.json({ error: 'Já existe um post com esse slug.' }, { status: 409 });
    }
    await insertPostRow(mapArticleToPostRow(article));
  } catch (err) {
    if (isUniqueViolation(err)) {
      return NextResponse.json({ error: 'Já existe um post com esse slug.' }, { status: 409 });
    }
    console.error(`[api/muse/posts] Falha ao criar post ${article.slug}:`, err);
    return NextResponse.json(
      { error: 'Falha ao gravar o post no banco de dados.' },
      { status: 500 },
    );
  }
  // O post já está no banco; aquece o cache para a próxima leitura
  // encontrá-lo sem esperar o refresh sob demanda.
  clearPostsCache();
  await refreshPostsFromSupabase();
  return NextResponse.json({ ok: true, slug: article.slug }, { status: 201 });
}

/** PATCH /api/muse/posts — edita campos de um post existente (body: { slug, ...campos }). */
export async function PATCH(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }
  const slug = typeof body.slug === 'string' ? body.slug : undefined;
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ error: 'Slug inválido.' }, { status: 400 });
  }
  try {
    const currentRow = await fetchPostRowBySlug(slug);
    if (!currentRow) {
      return NextResponse.json({ error: 'Post não encontrado.' }, { status: 404 });
    }
    const current = mapPostRowToArticle(currentRow);
    if (!current) {
      return NextResponse.json({ error: 'Post armazenado inválido.' }, { status: 500 });
    }
    const merged = { ...current, ...body, slug, updatedAt: new Date().toISOString() };
    const parsed = PostSchema.safeParse(merged);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Schema inválido.', issues: parsed.error.issues }, { status: 422 });
    }
    const updated = await updatePostRowBySlug(slug, mapArticleToPostRow(parsed.data));
    if (!updated) {
      return NextResponse.json({ error: 'Post não encontrado.' }, { status: 404 });
    }
  } catch (err) {
    console.error(`[api/muse/posts] Falha ao atualizar post ${slug}:`, err);
    return NextResponse.json(
      { error: 'Falha ao gravar o post no banco de dados.' },
      { status: 500 },
    );
  }
  clearPostsCache();
  await refreshPostsFromSupabase();
  return NextResponse.json({ ok: true, slug });
}
