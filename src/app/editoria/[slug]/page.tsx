import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  EDITORIAS,
  SITE_URL,
  accentVar,
  getPostsByEditoria,
} from '@/lib/content';
import PostCard from '@/components/PostCard';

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
    openGraph: {
      title: `${editoria.name} — Aether Geek`,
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
  const posts = getPostsByEditoria(slug);

  return (
    <section className="mt-10">
      <p
        className="pixel-tag inline-block"
        style={{ '--c': accentVar(editoria.accent) } as React.CSSProperties}
      >
        [ EDITORIA ]
      </p>
      <h1
        className="mt-3 text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.03em]"
        style={{ color: accentVar(editoria.accent) }}
      >
        {editoria.name}
      </h1>
      <p className="mt-3 max-w-reading text-lg leading-relaxed text-secondary">
        {editoria.description}
      </p>
      <p className="mt-2 text-sm text-secondary" aria-live="polite">
        {posts.length === 1
          ? '1 matéria publicada nesta editoria'
          : `${posts.length} matérias publicadas nesta editoria`}
      </p>

      {posts.length > 0 ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="mt-8 border border-line p-6 text-secondary">
          Ainda não há matérias nesta editoria. As próximas entram na curadoria da semana.
        </p>
      )}
    </section>
  );
}
