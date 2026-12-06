'use client';

import Link from 'next/link';
import React, { useMemo } from 'react';
import type { Article } from '@/lib/domain';
import { formatDate, scoreLabel } from '@/lib/format';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { Button } from '@/design-system/ui/Button';
import { IconArrowRight, IconClose } from '@/design-system/icons';
import { useToast } from '@/design-system/ui/Toast';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeKicker } from '@/lib/i18n/localize';
import { useSavedArticles } from './useSavedArticles';

export function SavedListClient({ posts }: { posts: Article[] }) {
  const { locale, t } = useI18n();
  const { notify } = useToast();
  const { slugs, remove, clear } = useSavedArticles();

  const savedPosts = useMemo(() => {
    const map = new Map(posts.map((p) => [p.slug, p]));
    return slugs
      .map((s) => map.get(s))
      .filter((p): p is Article => Boolean(p));
  }, [posts, slugs]);

  function handleRemove(slug: string) {
    remove(slug);
    notify(t.article.removedToast, 2500);
  }

  return (
    <section className="mx-auto max-w-4xl py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Kicker accent="ember">{t.savedPage.kicker}</Kicker>
          <h1 className="mt-2 font-display text-[length:var(--text-h1)] font-black leading-[1.06] tracking-[-0.025em] text-[var(--ink)]">
            {t.savedPage.title}
          </h1>
          <p className="mt-3 max-w-reading font-serif text-lg leading-relaxed text-[var(--ink-2)]">
            {t.savedPage.subtitle}
          </p>
        </div>

        {savedPosts.length > 0 ? (
          <Button variant="secondary" size="sm" onClick={clear}>
            {t.savedPage.clearAll}
          </Button>
        ) : null}
      </div>

      <p className="mt-3 font-mono text-xs text-[var(--ink-3)]" aria-live="polite">
        {savedPosts.length}{' '}
        {savedPosts.length === 1 ? t.savedPage.countSingular : t.savedPage.countPlural} ·{' '}
        {t.savedPage.localNote}
      </p>

      <Rule variant="double" className="mt-5" />

      {savedPosts.length > 0 ? (
        <ul className="mt-6 divide-y divide-[var(--rule)] border-b border-[var(--rule)]">
          {savedPosts.map((post) => (
            <li
              key={post.slug}
              data-saved-item={post.slug}
              className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Kicker accent="ember">
                    {localizeKicker(post.kicker, post.category, t)}
                  </Kicker>
                  {post.review ? (
                    <span className="font-pixel text-xs font-bold text-[var(--accent-editorial)]">
                      {scoreLabel(post.review.score, locale)}/10
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold leading-snug text-[var(--ink)]">
                  <Link href={`/materia/${post.slug}`} className="headline-link">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-1.5 font-serif text-base leading-relaxed text-[var(--ink-2)]">
                  {post.subtitle}
                </p>
                <p className="mt-2 font-mono text-xs text-[var(--ink-3)]">
                  {post.author} · {formatDate(post.publishedAt, locale)} · {post.readTimeMinutes}{' '}
                  {t.home.minRead}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/materia/${post.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--ink)] bg-[var(--ink)] px-4 py-2 font-sans text-xs font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
                >
                  {t.savedPage.openStory}
                  <IconArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemove(post.slug)}
                  aria-label={`${t.article.removeSaved}: ${post.title}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[var(--rule)] bg-[var(--surface-paper)] px-3 font-sans text-xs font-semibold text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <IconClose size={16} />
                  <span>{t.savedPage.removeStory}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState
            title={t.savedPage.emptyTitle}
            description={t.savedPage.emptyDesc}
            action={
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-[var(--ink)] px-5 py-2 font-sans text-sm font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
              >
                {t.states.backHome}
              </Link>
            }
          />
        </div>
      )}
    </section>
  );
}
