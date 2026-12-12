'use client';

import Link from 'next/link';
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { coverImageUrl } from '@/lib/cover';
import type { Article } from '@/lib/domain';
import { editoriaKicker } from '@/lib/editorias';
import { Kicker } from '@/design-system/ui/Kicker';
import PostCover from './PostCover';
import { ReviewScore } from './editorial/ReviewScore';
import { ProsCons } from './editorial/ProsCons';
import { AffiliateLinksRow } from './editorial/AffiliateLinksRow';

/**
 * C09 — Review da Semana (Protótipo v2):
 * - Painel em fundo --paper-sunk com régua superior grossa (2px --ink)
 * - Imagem à esquerda com dither sutil; à direita nota pixel + barra 20 blocos + prós/contras + CTA sublinhado
 */
export default function ReviewSpotlight({ post }: { post: Article }) {
  if (!post.review) return null;
  const { review } = post;
  const kicker = editoriaKicker(post.editorias[0]);

  return (
    <section
      id="review-verdict"
      aria-labelledby="review-semana"
      className="border-y-2 border-[var(--ink)] bg-[var(--paper-sunk)] px-5 py-7 sm:px-8 sm:py-9"
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule)] pb-3">
        <div className="flex items-center gap-3">
          <h2
            id="review-semana"
            className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]"
          >
            ▸ Review da Semana
          </h2>
          <Kicker>{kicker}</Kicker>
        </div>
        {review.platform ? (
          <span className="font-mono text-xs text-[var(--ink-3)]">{review.platform}</span>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <Link
          href={`/materia/${post.slug}`}
          className="group relative block aspect-[16/10] overflow-hidden border border-[var(--rule)] lg:col-span-5"
        >
          <PostCover
            src={coverImageUrl(post)}
            alt={post.cover.alt}
            title={post.title}
            category={post.category}
            sizes="(max-width: 1024px) 100vw, 480px"
          />
          <div aria-hidden="true" className="dither-overlay absolute inset-0" />
        </Link>

        <div className="space-y-5 lg:col-span-7">
          <div>
            <Link href={`/materia/${post.slug}`} className="group block">
              <h3 className="font-display text-[length:var(--text-h2)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink)]">
                <span className="headline-link">{post.title}</span>
              </h3>
            </Link>
            <p className="mt-2 font-serif text-base leading-relaxed text-[var(--ink-2)]">
              {review.verdict}
            </p>
          </div>

          <ReviewScore score={review.score} subject={review.subject} platform={review.platform} />

          <ProsCons pros={review.pros} cons={review.cons} />

          <AffiliateLinksRow links={review.affiliateLinks ?? post.affiliateLinks} />

          <div className="pt-1">
            <Link
              href={`/materia/${post.slug}`}
              className="inline-flex min-h-[44px] items-center gap-2 border-b-2 border-[var(--accent-editorial)] pb-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:text-[var(--accent-editorial)]"
            >
              Ler a review completa
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
