import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { PostSchema, clearPostsCache, loadAllPosts } from '@/lib/content';
import { requireMuseKey } from '@/lib/muse-auth';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'posts');

function postPath(slug: string) {
  return path.join(CONTENT_DIR, `${slug}.json`);
}

/**
 * GET /api/muse/posts — lista posts (resumo). Requer x-muse-api-key.
 * Query: ?status=draft|published|archived filtra a lista;
 * ?slug=<slug> retorna o post COMPLETO (404 se não existir).
 */
export async function GET(request: Request) {
  const denied = requireMuseKey(request);
  if (denied) return denied;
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
  if (fs.existsSync(postPath(parsed.data.slug))) {
    return NextResponse.json({ error: 'Já existe um post com esse slug.' }, { status: 409 });
  }
  fs.writeFileSync(postPath(parsed.data.slug), JSON.stringify(parsed.data, null, 2) + '\n');
  clearPostsCache();
  return NextResponse.json({ ok: true, slug: parsed.data.slug }, { status: 201 });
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
  if (!fs.existsSync(postPath(slug))) {
    return NextResponse.json({ error: 'Post não encontrado.' }, { status: 404 });
  }
  const current = JSON.parse(fs.readFileSync(postPath(slug), 'utf-8'));
  const merged = { ...current, ...body, slug, updatedAt: new Date().toISOString() };
  const parsed = PostSchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Schema inválido.', issues: parsed.error.issues }, { status: 422 });
  }
  fs.writeFileSync(postPath(slug), JSON.stringify(parsed.data, null, 2) + '\n');
  clearPostsCache();
  return NextResponse.json({ ok: true, slug });
}
