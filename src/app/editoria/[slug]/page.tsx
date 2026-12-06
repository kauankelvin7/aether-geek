import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EDITORIAS, SITE_URL, ensurePostsLoaded, getPostsByEditoria } from '@/lib/content';
import { SectionPageView } from '@/components/editorial/SectionPageView';

export const revalidate = 3600;

export function generateStaticParams() {
  return EDITORIAS.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const editoria = EDITORIAS.find((e) => e.slug === slug);
  if (!editoria) return {};
  return {
    title: editoria.name,
    description: editoria.description,
    alternates: {
      canonical: `${SITE_URL}/editoria/${editoria.slug}`,
      types: {
        'application/rss+xml': `${SITE_URL}/editoria/${editoria.slug}/rss.xml`,
      },
    },
    openGraph: {
      title: `${editoria.name} — Éter Geek`,
      description: editoria.description,
      url: `${SITE_URL}/editoria/${editoria.slug}`,
      type: 'website',
    },
  };
}

export default async function EditoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const editoria = EDITORIAS.find((e) => e.slug === slug);
  if (!editoria) notFound();
  await ensurePostsLoaded();
  const posts = getPostsByEditoria(slug);

  return (
    <SectionPageView
      slug={editoria.slug}
      editorialDescription={editoria.description}
      posts={posts}
    />
  );
}
