'use client';

import React from 'react';
import type { Article } from '@/lib/domain';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { IconRss, SectionIcon } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { StoryCard } from './StoryCard';

interface SectionPageViewProps {
  slug: 'games' | 'cinema' | 'series' | 'tecnologia' | 'reviews';
  editorialDescription: string;
  posts: Article[];
}

/**
 * Cabeçalho e listagem de editoria com 100% dos rótulos de UI no dicionário i18n,
 * preservando a descrição editorial original.
 */
export function SectionPageView({
  slug,
  editorialDescription,
  posts,
}: SectionPageViewProps) {
  const { t } = useI18n();
  const localizedName = t.nav[slug];

  return (
    <section className="py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker accent="ember">
            <SectionIcon slug={slug} size={16} />
            {t.section.kicker}
          </Kicker>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-black leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
            {localizedName}
          </h1>
          <p className="mt-3 max-w-reading font-serif text-lg leading-relaxed text-[var(--ink-2)]">
            {editorialDescription}
          </p>
        </div>

        <a
          href={`/editoria/${slug}/rss.xml`}
          className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--rule)] px-3.5 py-2 font-mono text-xs text-[var(--ink-2)] transition-colors duration-[var(--dur-fast)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          <IconRss size={16} className="text-[var(--ember)]" />
          RSS · {localizedName}
        </a>
      </div>

      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]" aria-live="polite">
        {posts.length}{' '}
        {posts.length === 1 ? t.section.storySingular : t.section.storyPlural}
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
            title={`${t.section.emptyTitlePrefix} ${localizedName}`}
            description={t.home.noStoriesInSection}
          />
        </div>
      )}
    </section>
  );
}
