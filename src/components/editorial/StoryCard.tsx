'use client';

import Link from 'next/link';
import React from 'react';
import { coverImageUrl } from '@/lib/cover';
import type { Article } from '@/lib/domain';
import { editoriaKicker } from '@/lib/editorias';
import { formatDate } from '@/lib/format';
import { Kicker } from '@/design-system/ui/Kicker';
import PostCover from '../PostCover';
import SaveButton from '../SaveButton';

export type StoryCardVariant = 'lead' | 'standard' | 'highlight' | 'compact' | 'textOnly' | 'secondary' | 'media';

export interface StoryCardProps {
  post: Article;
  variant?: StoryCardVariant;
  priority?: boolean;
  headingAs?: 'h1' | 'h2' | 'h3';
  showSave?: boolean;
  /** Exibe linha "Fontes ▸ [ PRIMÁRIA ] ..." na capa (Protótipo v2). */
  showSourcesStrip?: boolean;
}

/**
 * C06 / C11 — ArticleCard ("Edição Diária"):
 * Variantes: lead (capa 16:9 + dither resolve), highlight (Destaques thumb 4:3),
 * standard/secondary/media (grade 16:9), compact e textOnly.
 */
export function StoryCard({
  post,
  variant = 'standard',
  priority = false,
  headingAs = 'h2',
  showSave = false,
  showSourcesStrip = false,
}: StoryCardProps) {
  const Heading = headingAs;
  const href = `/materia/${post.slug}`;
  // Métricas (delegação em <Analytics />): lead da home usa `lead_click`,
  // demais variantes usam `card_click`. Ver src/components/analytics/Track.tsx.
  const trackType = variant === 'lead' ? 'lead_click' : 'card_click';
  const kickerLabel = editoriaKicker(post.editorias[0]);
  const formattedDate = formatDate(post.publishedAt, 'pt-BR');

  if (variant === 'lead') {
    return (
      <article className="group">
        <Link href={href} className="block" data-track-type={trackType} data-slug={post.slug}>
          <div className="relative aspect-video overflow-hidden border border-[var(--rule)] bg-[var(--paper-sunk)]">
            <PostCover
              src={coverImageUrl(post)}
              alt={post.cover.alt}
              title={post.title}
              category={post.category}
              priority={priority}
              sizes="(max-width: 1024px) 100vw, 800px"
            />
            {/* Momento Assinatura B: overlay dither que resolve <= 540ms (nunca oculta <img> LCP) */}
            <div aria-hidden="true" className="dither-overlay cover-dither-resolve absolute inset-0" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Kicker>{kickerLabel}</Kicker>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-3)]">
              CAPA DA EDIÇÃO
            </span>
          </div>

          <Heading className="mt-2.5 font-display text-[length:var(--text-h1)] font-bold leading-[1.06] tracking-[-0.02em] text-[var(--ink)]">
            <span className="headline-link">{post.title}</span>
          </Heading>

          <p className="mt-3 max-w-2xl font-serif text-[length:var(--text-lead)] leading-[1.48] text-[var(--ink-2)]">
            {post.subtitle}
          </p>

          <p className="mt-3.5 font-mono text-xs text-[var(--ink-3)]">
            Por <strong className="font-semibold text-[var(--ink)]">{post.author}</strong> ·{' '}
            <time dateTime={post.publishedAt}>{formattedDate}</time> · {post.readTimeMinutes} min de
            leitura
          </p>
        </Link>

        {/* Protótipo v2: Credibilidade visível direto na capa */}
        {showSourcesStrip && post.sources.length > 0 ? (
          <div className="mt-4 flex flex-col items-start gap-x-4 gap-y-1 border-t border-[var(--rule)] pt-3 font-mono text-[11px] text-[var(--ink-3)] sm:flex-row sm:flex-wrap sm:items-center">
            <span className="font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
              Fontes ▸
            </span>
            {post.sources.slice(0, 2).map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 py-1 text-[var(--ink-2)] underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)] hover:decoration-[var(--accent-editorial)]"
              >
                <span className="text-[10px] font-semibold uppercase text-[var(--accent-editorial)]">
                  [ {src.type === 'secondary' ? 'SECUNDÁRIA' : 'PRIMÁRIA'} ]
                </span>
                <span className="min-w-0 break-words">{src.name}</span>
              </a>
            ))}
          </div>
        ) : null}
      </article>
    );
  }

  if (variant === 'highlight') {
    return (
      <article className="group flex h-full min-w-0 flex-col justify-between gap-3">
        <Link href={href} className="block space-y-2.5" data-track-type={trackType} data-slug={post.slug}>
          <div className="relative aspect-[16/10] overflow-hidden border border-[var(--rule)] bg-[var(--paper-sunk)] min-[700px]:aspect-[4/3]">
            <PostCover
              src={coverImageUrl(post)}
              alt={post.cover.alt}
              title={post.title}
              category={post.category}
              sizes="(max-width: 900px) 100vw, 380px"
            />
            <div aria-hidden="true" className="dither-overlay absolute inset-0" />
          </div>

          <Kicker>{kickerLabel}</Kicker>

          <Heading className="font-display text-lg font-bold leading-[1.18] tracking-[-0.015em] text-[var(--ink)] sm:text-xl">
            <span className="headline-link">{post.title}</span>
          </Heading>

          <p className="line-clamp-3 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
            {post.subtitle}
          </p>
        </Link>

        <p className="font-mono text-[11px] text-[var(--ink-3)]">
          Por {post.author} · {post.readTimeMinutes} min
        </p>
      </article>
    );
  }

  if (variant === 'textOnly') {
    return (
      <article className="group py-4 first:pt-1 last:pb-1">
        <Link href={href} className="block" data-track-type={trackType} data-slug={post.slug}>
          <Kicker>{kickerLabel}</Kicker>
          <Heading className="mt-1.5 font-display text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink)]">
            <span className="headline-link">{post.title}</span>
          </Heading>
          <p className="mt-1.5 line-clamp-2 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
            {post.subtitle}
          </p>
          <p className="mt-2 font-mono text-[11px] text-[var(--ink-3)]">
            {post.author} · {post.readTimeMinutes} min de leitura
          </p>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group flex items-start gap-3 py-3.5 first:pt-1">
        <Link href={href} className="min-w-0 flex-1" data-track-type={trackType} data-slug={post.slug}>
          <Kicker>{kickerLabel}</Kicker>
          <Heading className="mt-1 font-display text-base font-bold leading-snug text-[var(--ink)]">
            <span className="headline-link">{post.title}</span>
          </Heading>
          <p className="mt-1 font-mono text-[11px] text-[var(--ink-3)]">
            {post.readTimeMinutes} min
          </p>
        </Link>
        <Link
          href={href}
          aria-hidden="true"
          tabIndex={-1}
          data-track-type={trackType}
          data-slug={post.slug}
          className="relative h-16 w-20 shrink-0 overflow-hidden border border-[var(--rule)]"
        >
          <PostCover
            src={coverImageUrl(post)}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            sizes="80px"
          />
        </Link>
      </article>
    );
  }

  // standard / secondary / media
  return (
    <article className="story-card group flex h-full min-w-0 flex-col justify-between border border-[var(--rule)] bg-[var(--paper-raised)]">
      <Link href={href} className="block" data-track-type={trackType} data-slug={post.slug}>
        <div className="relative aspect-video overflow-hidden border-b border-[var(--rule)] bg-[var(--paper-sunk)]">
          <PostCover
            src={coverImageUrl(post)}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            priority={priority}
            sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 390px"
          />
          <div aria-hidden="true" className="dither-overlay absolute inset-0" />
          {post.review ? (
            <span className="absolute right-2.5 top-2.5 border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-pixel text-xs font-bold text-[var(--accent-editorial)]">
              {post.review.score.toFixed(1).replace('.', ',')}/10
            </span>
          ) : null}
        </div>

        <div className="min-w-0 p-4 sm:p-5">
          <Kicker>{kickerLabel}</Kicker>
          <Heading className="mt-2 font-display text-lg font-bold leading-[1.18] tracking-[-0.015em] text-[var(--ink)] sm:text-xl">
            <span className="headline-link">{post.title}</span>
          </Heading>
          <p className="mt-2 line-clamp-3 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
            {post.subtitle}
          </p>
        </div>
      </Link>

      <div className="flex min-h-[48px] items-center justify-between gap-2 border-t border-[var(--rule)] px-4 py-2 sm:px-5">
        <p className="font-mono text-[11px] text-[var(--ink-3)]">
          {post.author} · {post.readTimeMinutes} min
        </p>
        {showSave ? <SaveButton slug={post.slug} title={post.title} /> : null}
      </div>
    </article>
  );
}
