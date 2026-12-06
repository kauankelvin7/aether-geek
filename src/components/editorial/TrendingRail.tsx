'use client';

import Link from 'next/link';
import React from 'react';
import type { Article } from '@/lib/domain';
import { Kicker } from '@/design-system/ui/Kicker';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeKicker } from '@/lib/i18n/localize';

/**
 * Trilha numerada "Em Alta" (Seção 5.4):
 * hierarquia editorial por numeração pixelada discreta e filetes finos verticais.
 */
export function TrendingRail({ posts }: { posts: Article[] }) {
  const { t } = useI18n();
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="em-alta" className="border-t-2 border-[var(--ink)] pt-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="em-alta"
          className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]"
        >
          {t.home.trendingHeading}
        </h2>
        <Kicker accent="ember">TOP {posts.length}</Kicker>
      </div>

      <ol
        className={`mt-5 grid gap-6 sm:grid-cols-2 ${
          posts.length >= 4 ? 'lg:grid-cols-4' : posts.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        }`}
      >
        {posts.map((post, index) => (
          <li
            key={post.id}
            className="border-t border-[var(--rule)] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0 lg:first:border-l-0 lg:first:pl-0"
          >
            <Link href={`/materia/${post.slug}`} className="group flex gap-3.5">
              <span
                aria-hidden="true"
                className="font-mono text-[1.45rem] font-semibold leading-none tracking-[-0.02em] text-[var(--ember)] tabular-nums"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[0.72rem] uppercase tracking-[0.06em] text-[var(--ink-3)]">
                  {localizeKicker(post.kicker, post.category, t)}
                </span>
                <span className="mt-1 block font-display text-[1.08rem] font-bold leading-snug text-[var(--ink)]">
                  <span className="headline-link">{post.title}</span>
                </span>
                <span className="mt-1.5 line-clamp-2 block font-serif text-sm text-[var(--ink-2)]">
                  {post.subtitle}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
