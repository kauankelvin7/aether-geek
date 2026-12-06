'use client';

import Link from 'next/link';
import React from 'react';
import type { Article } from '@/lib/domain';
import { IconArrowRight } from '@/design-system/icons';
import { Kicker } from '@/design-system/ui/Kicker';
import { useI18n } from '@/lib/i18n/I18nProvider';
import PostCover from './PostCover';
import { ReviewScore } from './editorial/ReviewScore';
import { ProsCons } from './editorial/ProsCons';

/**
 * Review da Semana em formato de caderno editorial (Seção 5.5):
 * imagem limpa em cor normal, ReviewScore com medidor de 10 segmentos,
 * veredito serifado, prós/contras em filete e link direto.
 */
export default function ReviewSpotlight({ post }: { post: Article }) {
  const { t } = useI18n();
  if (!post.review) return null;
  const { score, verdict, pros, cons, subject, platform } = post.review;

  return (
    <section
      id="review-verdict"
      aria-labelledby="review-semana-titulo"
      className="border-y-2 border-[var(--ink)] py-8"
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Kicker accent="ember">{t.home.reviewHeading}</Kicker>
          <h2
            id="review-semana-titulo"
            className="mt-2 font-display text-[var(--text-h2)] font-black leading-[1.08] tracking-[-0.025em] text-[var(--ink)]"
          >
            <Link href={`/materia/${post.slug}`} className="headline-link">
              {post.title}
            </Link>
          </h2>
          <div className="mt-5 relative aspect-video overflow-hidden border border-[var(--rule)]">
            <PostCover
              src={post.cover.src}
              alt={post.cover.alt}
              title={post.title}
              category={post.category}
              sizes="(max-width: 1200px) 100vw, 50vw"
            />
          </div>
          <p className="editorial-caption">
            {post.cover.caption}{' '}
            <span className="editorial-credit">— {post.cover.credit}</span>
          </p>
        </div>

        <div className="flex flex-col justify-between lg:col-span-6 lg:border-l lg:border-[var(--rule)] lg:pl-8">
          <div className="space-y-5">
            <ReviewScore score={score} subject={subject} platform={platform} />
            <p className="border-l-[3px] border-[var(--ember)] pl-4 font-serif text-lg leading-relaxed text-[var(--ink-2)]">
              {verdict}
            </p>
            <ProsCons pros={pros} cons={cons} />
          </div>

          <div className="mt-6 border-t border-[var(--rule)] pt-4">
            <Link
              href={`/materia/${post.slug}`}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
            >
              {t.home.readFullReview}
              <IconArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
