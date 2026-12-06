import { BRAND } from '@/lib/brand';
import { EDITORIAS, SITE_URL, ensurePostsLoaded, getPostsByEditoria } from '@/lib/content';

export const revalidate = 300;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const editoria = EDITORIAS.find((e) => e.slug === slug);
  if (!editoria) {
    return new Response('Editoria não encontrada', { status: 404 });
  }

  await ensurePostsLoaded();
  const posts = getPostsByEditoria(slug);
  const items = posts
    .map(
      (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${SITE_URL}/materia/${p.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/materia/${p.slug}</guid>
      <description>${escapeXml(p.subtitle)}</description>
      <category>${escapeXml(editoria.name)}</category>
      <author>${escapeXml(p.author)}</author>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BRAND.name)} — ${escapeXml(editoria.name)}</title>
    <link>${SITE_URL}/editoria/${editoria.slug}</link>
    <description>${escapeXml(editoria.description)}</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/editoria/${editoria.slug}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
