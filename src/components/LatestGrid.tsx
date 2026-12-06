'use client';

import React, { useMemo, useState } from 'react';
import type { Article } from '@/lib/domain';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { StoryCard } from './editorial/StoryCard';

/**
 * Grid de últimas matérias da capa com filtro editorial acessível (aria-pressed).
 * Recebe apenas matérias deduplicadas pelo servidor.
 */
export default function LatestGrid({ posts }: { posts: Article[] }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState<string>('todas');

  const filters = useMemo(
    () => [
      { slug: 'todas', name: t.home.allSections },
      { slug: 'games', name: t.nav.games },
      { slug: 'cinema', name: t.nav.cinema },
      { slug: 'series', name: t.nav.series },
      { slug: 'tecnologia', name: t.nav.tecnologia },
      { slug: 'reviews', name: t.nav.reviews },
    ],
    [t],
  );

  const visible = useMemo(() => {
    if (filter === 'todas') return posts;
    if (filter === 'reviews') return posts.filter((p) => Boolean(p.review));
    return posts.filter((p) => p.editorias.includes(filter as Article['editorias'][number]));
  }, [filter, posts]);

  return (
    <div>
      <div
        className="flex flex-wrap gap-1.5 border-b border-[var(--rule)] pb-4"
        role="group"
        aria-label={t.footer.sectionsTitle}
      >
        {filters.map((f) => {
          const active = filter === f.slug;
          return (
            <button
              key={f.slug}
              type="button"
              onClick={() => setFilter(f.slug)}
              aria-pressed={active}
              className={`min-h-[36px] border px-3 font-pixel text-[0.75rem] uppercase tracking-[0.05em] transition-colors ${
                active
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]'
                  : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
            >
              {f.name}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {visible.length}
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <StoryCard key={post.id} post={post} variant="secondary" showSave />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState title={t.home.latestHeading} description={t.home.noStoriesInSection} />
        </div>
      )}
    </div>
  );
}
