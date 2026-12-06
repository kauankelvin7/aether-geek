'use client';

import Link from 'next/link';
import React from 'react';
import type { Article } from '@/lib/domain';
import { formatDate, scoreLabel } from '@/lib/format';
import { Kicker } from '@/design-system/ui/Kicker';
import { IconPlay } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeKicker } from '@/lib/i18n/localize';
import PostCover from '../PostCover';
import SaveButton from '../SaveButton';
import type { StoryCardVariant } from '../skeletons';

export interface StoryCardProps {
  post: Article;
  variant?: StoryCardVariant;
  priority?: boolean;
  showSave?: boolean;
  headingAs?: 'h1' | 'h2' | 'h3';
}

/**
 * StoryCard Aether DS (Seção 5.4):
 * variantes Lead, Secondary, Compact, TextOnly, Media e Video.
 * Sem sombras, sem border-radius, hierarquia por tipografia serifada e filetes.
 */
export function StoryCard({
  post,
  variant = 'secondary',
  priority = false,
  showSave = false,
  headingAs,
}: StoryCardProps) {
  const { locale, t } = useI18n();
  const kickerText = localizeKicker(post.kicker, post.category, t);
  const Heading = headingAs ?? (variant === 'lead' ? 'h1' : 'h3');

  if (variant === 'textOnly') {
    return (
      <article className="py-4 first:pt-0">
        <Link href={`/materia/${post.slug}`} className="group block">
          <Kicker accent="ember">{kickerText}</Kicker>
          <Heading className="mt-2 font-display text-[1.2rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink)]">
            <span className="headline-link">{post.title}</span>
          </Heading>
          <p className="mt-2 line-clamp-2 font-serif text-[0.9375rem] leading-relaxed text-[var(--ink-2)]">
            {post.subtitle}
          </p>
          <p className="mt-2.5 font-mono text-[0.72rem] text-[var(--ink-3)]">
            {post.author} · {post.readTimeMinutes} {t.home.minRead}
          </p>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="py-4 first:pt-0">
        <Link href={`/materia/${post.slug}`} className="group flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <Kicker accent="muted">{kickerText}</Kicker>
            <Heading className="mt-1.5 font-display text-[1.0625rem] font-bold leading-[1.22] text-[var(--ink)]">
              <span className="headline-link">{post.title}</span>
            </Heading>
            <p className="mt-2 font-mono text-[0.72rem] text-[var(--ink-3)]">
              {formatDate(post.publishedAt, locale)}
            </p>
          </div>
          <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden border border-[var(--rule)] sm:w-28">
            <PostCover
              src={post.cover.src}
              alt={post.cover.alt}
              title={post.title}
              category={post.category}
              sizes="112px"
            />
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'lead') {
    return (
      <article className="relative">
        <Link href={`/materia/${post.slug}`} className="group block">
          <div className="relative aspect-video w-full overflow-hidden border border-[var(--rule)]">
            <PostCover
              src={post.cover.src}
              alt={post.cover.alt}
              title={post.title}
              category={post.category}
              priority={priority}
              sizes="(max-width: 900px) 100vw, 66vw"
            />
          </div>
          <div className="mt-4">
            <Kicker accent="ember">{kickerText}</Kicker>
            <Heading className="mt-2.5 font-display text-[var(--text-h1)] font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--ink)]">
              <span className="headline-link">{post.title}</span>
            </Heading>
            <p className="mt-3 max-w-reading font-serif text-[var(--text-lead)] leading-[1.5] text-[var(--ink-2)]">
              {post.subtitle}
            </p>
            <p className="mt-4 font-mono text-xs text-[var(--ink-3)]">
              {t.home.byAuthor} {post.author} · {formatDate(post.publishedAt, locale)} ·{' '}
              {post.readTimeMinutes} {t.home.minRead}
            </p>
          </div>
        </Link>
      </article>
    );
  }

  const isVideo = variant === 'video';
  const isMedia = variant === 'media' || isVideo;

  return (
    <article className="group relative flex h-full flex-col border-t border-[var(--rule)] pt-4">
      {showSave ? (
        <div className="absolute right-2 top-6 z-[3]">
          <SaveButton slug={post.slug} title={post.title} />
        </div>
      ) : null}
      <Link href={`/materia/${post.slug}`} className="flex flex-1 flex-col">
        <div
          className={`relative w-full overflow-hidden border border-[var(--rule)] ${
            isMedia ? 'aspect-video' : 'aspect-[3/2]'
          }`}
        >
          <PostCover
            src={post.cover.src}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {isVideo ? (
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 border border-[var(--ink)] bg-[var(--paper)] px-2 py-1 font-pixel text-[0.7rem] text-[var(--ink)]"
            >
              <IconPlay size={16} />
              {t.home.videoBadge}
            </span>
          ) : null}
          {post.review ? (
            <span className="absolute bottom-2.5 right-2.5 border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-pixel text-[0.75rem] font-bold text-[var(--ember)]">
              {scoreLabel(post.review.score, locale)}/10
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-1 flex-col">
          <Kicker accent="muted">{kickerText}</Kicker>
          <Heading className="mt-1.5 font-display text-[1.22rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink)]">
            <span className="headline-link">{post.title}</span>
          </Heading>
          <p className="mt-2 line-clamp-3 font-serif text-[0.95rem] leading-relaxed text-[var(--ink-2)]">
            {post.subtitle}
          </p>
          <p className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-3 font-mono text-[0.72rem] text-[var(--ink-3)]">
            <span>{post.author}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.publishedAt, locale)}</span>
            <span className="ml-auto">
              {post.readTimeMinutes} {t.home.minShort}
            </span>
          </p>
        </div>
      </Link>
    </article>
  );
}
