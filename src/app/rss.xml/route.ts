import { BRAND } from '@/lib/brand';
import { SITE_URL, ensurePostsLoaded, getPublishedPosts } from '@/lib/content';

export const revalidate = 3600;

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
  const items = posts
    .map(
      (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${SITE_URL}/materia/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/materia/${p.slug}</guid>
      <description>${escapeXml(p.subtitle)}</description>
      <category>${escapeXml(p.category)}</category>
      <author>${escapeXml(p.author)}</author>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BRAND.name)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(BRAND.description)}</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
