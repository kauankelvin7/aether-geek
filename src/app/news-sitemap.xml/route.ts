import { BRAND } from '@/lib/brand';
import { SITE_URL, ensurePostsLoaded, getPublishedPosts } from '@/lib/content';

export const revalidate = 300;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET() {
  await ensurePostsLoaded();
  const posts = getPublishedPosts();
  const urls = posts
    .map(
      (p) => `  <url>
    <loc>${SITE_URL}/materia/${p.slug}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(BRAND.name)}</news:name>
        <news:language>pt</news:language>
      </news:publication>
      <news:publication_date>${p.publishedAt}</news:publication_date>
      <news:title>${escapeXml(p.title)}</news:title>
    </news:news>
  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
