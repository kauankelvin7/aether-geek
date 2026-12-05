import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

/**
 * POST /api/revalidate — invalida o cache ISR das rotas públicas.
 * Proteção: header x-muse-api-key == MUSE_API_KEY ou x-revalidate-secret == REVALIDATE_SECRET.
 * Body opcional: { "paths": ["/", "/materia/slug"] } — sem body, revalida tudo.
 */
export async function POST(request: Request) {
  const museKey = process.env.MUSE_API_KEY;
  const secret = process.env.REVALIDATE_SECRET;
  const okMuse = museKey && request.headers.get('x-muse-api-key') === museKey;
  const okSecret = secret && request.headers.get('x-revalidate-secret') === secret;
  if (!okMuse && !okSecret) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }
  let paths: string[] = ['/', '/sitemap.xml', '/rss.xml'];
  try {
    const body = (await request.json()) as { paths?: string[] };
    if (Array.isArray(body.paths) && body.paths.length) paths = body.paths;
  } catch {
    // sem body: usa o padrão
  }
  for (const p of paths) revalidatePath(p);
  return NextResponse.json({ ok: true, revalidated: paths });
}
