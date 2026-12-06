'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import type { Article } from '@/lib/domain';
import { partitionLatestStories } from '@/lib/editorial-rhythm';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { Kicker } from '@/design-system/ui/Kicker';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeKicker } from '@/lib/i18n/localize';
import { StoryCard } from './editorial/StoryCard';
import SaveButton from './SaveButton';

interface LatestGridProps {
  posts: Article[];
  inFeedSlot?: React.ReactNode;
}

/**
 * Grid de últimas matérias da capa com:
 * - Filtros horizontais roláveis com scroll-snap no mobile (< 768px) e alvos >= 44px (P0.3)
 * - Transições orgânicas (< 250ms) e feedback tátil active:scale-[0.97] (P1.1)
 * - Ritmo editorial NYT: bloco assimétrico (destaque + Notas Rápidas / Briefs) seguido da grade de 3 colunas (P1.2)
 * - Suporte a slot In-Feed opcional após a primeira faixa (P3.1)
 */
export default function LatestGrid({ posts, inFeedSlot }: LatestGridProps) {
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

  const partition = useMemo(() => partitionLatestStories(visible), [visible]);

  return (
    <div>
      <div
        className="scrollbar-none flex flex-nowrap gap-2 overflow-x-auto border-b border-[var(--rule)] pb-4 snap-x snap-mandatory min-[768px]:flex-wrap min-[768px]:overflow-visible"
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
              className={`min-h-[44px] shrink-0 snap-start border px-3.5 font-pixel text-[0.75rem] uppercase tracking-[0.05em] transition-[background-color,border-color,color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] ${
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
        <div className="mt-6 space-y-8">
          {partition.hasAsymmetricLead && partition.spotlight ? (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <StoryCard post={partition.spotlight} variant="media" showSave />
              </div>

              <aside
                aria-label={t.home.briefsHeading}
                className="border-t border-[var(--rule)] pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"
              >
                <div className="mb-3 flex items-baseline justify-between border-b border-[var(--ink)] pb-2">
                  <Kicker accent="ember">{t.home.briefsHeading}</Kicker>
                  <span className="font-mono text-[0.72rem] text-[var(--ink-3)]">
                    {partition.briefs.length}
                  </span>
                </div>
                <div className="divide-y divide-[var(--rule)]">
                  {partition.briefs.map((brief) => (
                    <article key={brief.id} className="flex items-start justify-between gap-3 py-4 first:pt-1">
                      <Link href={`/materia/${brief.slug}`} className="group min-w-0 flex-1">
                        <Kicker accent="muted">
                          {localizeKicker(brief.kicker, brief.category, t)}
                        </Kicker>
                        <h3 className="mt-1.5 font-display text-[1.125rem] font-bold leading-snug tracking-[-0.015em] text-[var(--ink)]">
                          <span className="headline-link">{brief.title}</span>
                        </h3>
                        <p className="mt-1.5 line-clamp-2 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
                          {brief.subtitle}
                        </p>
                        <p className="mt-2 font-mono text-[0.72rem] text-[var(--ink-3)]">
                          {brief.author} · {brief.readTimeMinutes} {t.home.minRead}
                        </p>
                      </Link>
                      <div className="shrink-0 pt-1">
                        <SaveButton slug={brief.slug} title={brief.title} />
                      </div>
                    </article>
                  ))}
                </div>
              </aside>
            </div>
          ) : null}

          {inFeedSlot ? <div>{inFeedSlot}</div> : null}

          {partition.grid.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {partition.grid.map((post) => (
                <StoryCard key={post.id} post={post} variant="secondary" showSave />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState title={t.home.latestHeading} description={t.home.noStoriesInSection} />
        </div>
      )}
    </div>
  );
}
