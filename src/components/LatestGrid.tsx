'use client';

import { useMemo, useState } from 'react';
import type { Post } from '@/lib/content';
import PostCard from './PostCard';

const FILTERS = [
  { slug: 'todas', name: 'Todas', accent: 'var(--accent-ether)' },
  { slug: 'games', name: 'Games', accent: 'var(--accent-ember)' },
  { slug: 'cinema', name: 'Cinema', accent: 'var(--accent-gilt)' },
  { slug: 'series', name: 'Séries', accent: 'var(--accent-ether)' },
  { slug: 'tecnologia', name: 'Tecnologia', accent: 'var(--accent-sky)' },
  { slug: 'reviews', name: 'Reviews', accent: 'var(--accent-gilt)' },
] as const;

/** Grid de últimas matérias com filtro rápido por editoria (chips pixel, aria-pressed). */
export default function LatestGrid({ posts }: { posts: Post[] }) {
  const [filter, setFilter] = useState<string>('todas');
  const visible = useMemo(() => {
    if (filter === 'todas') return posts;
    if (filter === 'reviews') return posts.filter((p) => p.review);
    return posts.filter((p) => p.editorias.includes(filter as Post['editorias'][number]));
  }, [filter, posts]);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por editoria">
        {FILTERS.map((f) => {
          const active = filter === f.slug;
          return (
            <button
              key={f.slug}
              type="button"
              onClick={() => setFilter(f.slug)}
              aria-pressed={active}
              style={{ '--c': f.accent } as React.CSSProperties}
              className={`inline-flex min-h-[36px] items-center border px-3 font-pixel text-[0.68rem] transition-colors ${
                active
                  ? 'border-[var(--c)] bg-[var(--c)] text-onAccent'
                  : 'border-line bg-panel text-secondary hover:text-primary'
              }`}
            >
              {f.name}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? 'matéria exibida' : 'matérias exibidas'}
      </p>
      {visible.length > 0 ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      ) : (
        <p className="mt-6 border border-dashed border-line p-6 text-sm text-secondary">
          Ainda não há matérias nesta editoria. As próximas entram na curadoria da semana.
        </p>
      )}
    </div>
  );
}
