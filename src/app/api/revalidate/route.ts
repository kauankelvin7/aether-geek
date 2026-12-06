import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { affectedRevalidationTargets } from '@/lib/cache';
import { clearPostsCache, refreshPostsFromSupabase } from '@/lib/content';
import { safeEqual } from '@/lib/muse-auth';

const RevalidateBodySchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  editorias: z.array(z.enum(['games', 'cinema', 'series', 'tecnologia', 'reviews'])).optional(),
  paths: z
    .array(z.string().startsWith('/').max(200))
    .max(50)
    .optional(),
  tags: z
    .array(z.string().min(1).max(100))
    .max(50)
    .optional(),
});

/**
 * POST /api/revalidate — limpa cache em memória de conteúdo e invalida ISR por tags/paths.
 * Proteção: x-muse-api-key == MUSE_API_KEY ou x-revalidate-secret == REVALIDATE_SECRET.
 */
export async function POST(request: Request) {
  const museKey = process.env.MUSE_API_KEY;
  const secret = process.env.REVALIDATE_SECRET;
  const headerMuse = request.headers.get('x-muse-api-key');
  const headerSecret = request.headers.get('x-revalidate-secret');

  const okMuse = Boolean(museKey && headerMuse && safeEqual(headerMuse, museKey));
  const okSecret = Boolean(secret && headerSecret && safeEqual(headerSecret, secret));

  if (!okMuse && !okSecret) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  let paths: string[] = ['/', '/sitemap.xml', '/news-sitemap.xml', '/rss.xml'];
  let tags: string[] = ['home', 'rss'];

  const rawText = await request.text().catch(() => '');
  if (rawText.trim().length > 0) {
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
    }
    const parsed = RevalidateBodySchema.safeParse(rawJson);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Parâmetros de revalidação inválidos.', issues: parsed.error.issues },
        { status: 422 },
      );
    }
    const body = parsed.data;
    if (body.slug) {
      const computed = affectedRevalidationTargets(body.slug, body.editorias ?? []);
      paths = computed.paths;
      tags = computed.tags;
    } else {
      if (body.paths && body.paths.length > 0) paths = body.paths;
      if (body.tags && body.tags.length > 0) tags = body.tags;
    }
  }

  clearPostsCache();
  // Repovoa o cache a partir do Supabase em background: o próximo
  // request após a revalidação ISR já encontra o conteúdo novo.
  // Se o Supabase falhar, o refresh mantém o último cache bom (que
  // aqui foi limpo) e os getters retornam lista vazia com log de erro.
  await refreshPostsFromSupabase();
  for (const t of tags) revalidateTag(t);
  for (const p of paths) revalidatePath(p);

  console.info(`[revalidate] tags=${tags.join(',')} paths=${paths.join(',')}`);
  return NextResponse.json({ ok: true, revalidatedTags: tags, revalidated: paths });
}
