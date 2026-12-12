import { createHash } from 'node:crypto';
import { fetchCoverBase64BySlug } from '@/lib/supabase';

/**
 * GET /api/covers/<slug> — serve a capa oficial da matéria a partir
 * dos bytes em base64 guardados no banco (cover.base64 no jsonb
 * `posts.cover`, decisão de 12/12/2026: imagem oficial sempre, em
 * base64 no Supabase, retornada corretamente pelo front).
 *
 * - Content-Type vem de cover.mime (image/webp nas capas atuais).
 * - Cache longo e immutable: a URL é versionada pelo hash curto da
 *   capa (?v=<cover.sha>, ver src/lib/cover.ts), então trocar a
 *   imagem troca a URL e nenhum cache serve a capa antiga.
 * - ETag com o hash dos bytes para revalidação barata quando a URL
 *   vem sem versão.
 * - 404 quando a matéria não existe, não está publicada ou ainda não
 *   tem capa em base64 — nesse caso o front nem aponta para cá
 *   (cover.mime ausente cai para cover.src).
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) {
    return new Response('Not found', { status: 404 });
  }

  let cover: Awaited<ReturnType<typeof fetchCoverBase64BySlug>>;
  try {
    cover = await fetchCoverBase64BySlug(slug);
  } catch (err) {
    console.error(
      `[covers] Falha ao ler capa de ${slug}: ${err instanceof Error ? err.message : String(err)}`,
    );
    return new Response('Cover unavailable', { status: 502 });
  }
  if (!cover) {
    return new Response('Not found', { status: 404 });
  }

  const bytes = Buffer.from(cover.base64, 'base64');
  const etag = `"${cover.sha ?? createHash('sha256').update(bytes).digest('hex').slice(0, 16)}"`;
  const headers = {
    'Content-Type': cover.mime,
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag,
  };

  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: { ...headers, 'Content-Length': String(bytes.length) },
  });
}
