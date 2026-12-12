import { BRAND } from './brand';
import type { Article } from './domain';

/**
 * URL da capa de uma matéria (decisão de 12/12/2026: imagem oficial
 * sempre, guardada em base64 no banco e retornada pelo front).
 *
 * - Com `cover.mime` presente, os bytes vivem em base64 no Supabase
 *   (cover.base64 no jsonb `posts.cover`) e a imagem é servida pela
 *   rota /api/covers/<slug>, versionada pelo hash curto da capa para
 *   o cache immutable nunca servir imagem trocada.
 * - Sem mime (matéria antiga ainda sem backfill ou seed local), cai
 *   para `cover.src`: URL pública do bucket `covers` ou caminho local
 *   legado /images/posts/<slug>.webp.
 *
 * Módulo puro e client-safe: usado por cards (client) e páginas
 * (server). Nunca devolve data URI.
 */
type CoverPost = Pick<Article, 'slug' | 'cover'>;

export function coverImageUrl(post: CoverPost): string {
  if (post.cover.mime) {
    const version = post.cover.sha ? `?v=${post.cover.sha}` : '';
    return `/api/covers/${post.slug}${version}`;
  }
  return post.cover.src;
}

/** Versão absoluta (https) para og:image, twitter card e JSON-LD. */
export function absoluteCoverImageUrl(post: CoverPost): string {
  const url = coverImageUrl(post);
  return url.startsWith('http') ? url : `${BRAND.url}${url}`;
}
