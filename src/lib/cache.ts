/**
 * Camada de tags de cache e revalidação (Seção 10.1 / 10.2).
 * Permite invalidar seletivamente home, matéria, editoria e feeds RSS.
 */

export const CACHE_TAGS = {
  home: 'home',
  rss: 'rss',
  article: (slug: string) => `article:${slug}`,
  section: (slug: string) => `section:${slug}`,
} as const;

export const REVALIDATE_SECONDS = {
  /** Home com janela curta de segurança (60s) caso o webhook falhe (Seção 10.2) */
  home: 60,
  article: 3600,
  section: 3600,
  feed: 300,
} as const;

/** Calcula os paths e tags afetados quando uma matéria é publicada ou editada. */
export function affectedRevalidationTargets(slug: string, editorias: readonly string[]) {
  const tags = new Set<string>([
    CACHE_TAGS.home,
    CACHE_TAGS.rss,
    CACHE_TAGS.article(slug),
    ...editorias.map((e) => CACHE_TAGS.section(e)),
  ]);
  const paths = new Set<string>([
    '/',
    `/materia/${slug}`,
    '/sitemap.xml',
    '/news-sitemap.xml',
    '/rss.xml',
    ...editorias.flatMap((e) => [`/editoria/${e}`, `/editoria/${e}/rss.xml`]),
  ]);
  return { tags: Array.from(tags), paths: Array.from(paths) };
}
