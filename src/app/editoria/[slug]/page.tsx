import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EDITORIAS, SITE_URL, getPostsByEditoria } from '@/lib/content';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { IconRss, SectionIcon } from '@/design-system/icons';
import { StoryCard } from '@/components/editorial/StoryCard';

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
    <section className="py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker accent="ember">
            <SectionIcon slug={editoria.slug} size={16} />
            EDITORIA
          </Kicker>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-black leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
            {editoria.name}
          </h1>
          <p className="mt-3 max-w-reading font-serif text-lg leading-relaxed text-[var(--ink-2)]">
            {editoria.description}
          </p>
        </div>

        <a
          href={`/editoria/${editoria.slug}/rss.xml`}
          className="inline-flex min-h-[38px] items-center gap-2 border border-[var(--rule)] px-3 py-1.5 font-mono text-xs text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <IconRss size={16} className="text-[var(--ember)]" />
          RSS · {editoria.name}
        </a>
      </div>

      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]" aria-live="polite">
        {posts.length === 1
          ? '1 matéria publicada nesta editoria'
          : `${posts.length} matérias publicadas nesta editoria`}
      </p>

      <Rule variant="double" className="mt-5" />

      {posts.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => (
            <StoryCard key={p.id} post={p} variant="secondary" priority={i === 0} showSave />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title={`Nenhuma matéria em ${editoria.name}`}
            description="Ainda não há matérias nesta editoria. As próximas entram na curadoria semanal."
          />
        </div>
      )}
    </section>
  );
}
