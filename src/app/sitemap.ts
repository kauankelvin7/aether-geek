import type { MetadataRoute } from 'next';
import { EDITORIAS, SITE_URL, ensurePostsLoaded, getPublishedPosts } from '@/lib/content';

// ISR: sem isto o sitemap nasce estático no deploy e matéria nova publicada
// via upsert no Supabase nunca entra até o próximo deploy. 300s é a rede de
// segurança; a publicação também chama revalidatePath('/sitemap.xml').
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensurePostsLoaded();
  const posts = getPublishedPosts();
  const latestPostDate = posts.reduce(
    (acc, p) => (p.updatedAt > acc ? p.updatedAt : acc),
    '2026-12-06T00:00:00-03:00',
  );
  const staticRoutes = [
    '',
    '/busca',
    '/sobre',
    '/equipe',
    '/correcoes',
    '/acessibilidade',
    '/contato',
    '/privacidade',
    '/cookies',
    '/termos',
    '/jardim',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(route === '' ? latestPostDate : '2026-12-06T00:00:00-03:00'),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.6,
  }));

  const editorias = EDITORIAS.map((e) => ({
    url: `${SITE_URL}/editoria/${e.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  const materias = posts.map((p) => ({
    url: `${SITE_URL}/materia/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...editorias, ...materias];
}
