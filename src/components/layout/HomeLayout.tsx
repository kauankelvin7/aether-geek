'use client';

import React, { Suspense } from 'react';
import type { HomeEdition } from '@/lib/domain';
import { Kicker } from '@/design-system/ui/Kicker';
import { SectionErrorBoundary } from '@/design-system/ui/ErrorState';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { StoryCard } from '../editorial/StoryCard';
import { TrendingRail } from '../editorial/TrendingRail';
import { ServiceModules } from '../editorial/ServiceModules';
import { RevealBelowFold } from '../editorial/RevealBelowFold';
import ReviewSpotlight from '../ReviewSpotlight';
import LatestGrid from '../LatestGrid';
import NewsletterForm from '../NewsletterForm';
import { AdSlot } from '../ads/AdSlot';
import { NewsletterTopographicBg } from '../fx/NewsletterTopographicBg';
import { SkeletonRail, SkeletonReviewScore, SkeletonStoryCard } from '../skeletons';

/**
 * HomeLayout (Seção 2 / 5.6 / 8):
 * Capa de densidade variável estilo jornal (Rica >=12, Média 6–11, Enxuta <6),
 * separada por filetes finos de 1px, deduplicada por ID no servidor e
 * com boundaries independentes de Suspense + ErrorBoundary para módulos secundários.
 */
export function HomeLayout({ edition }: { edition: HomeEdition }) {
  const { t } = useI18n();
  const { density, lead, column, secondary, featuredReview, trending, latest } = edition;

  return (
    <div data-density={density} className="space-y-12 py-6 sm:py-8">
      {/* Zona 1 — Abertura editorial (Hero envia imediatamente, sem atraso de animação) */}
      {lead ? (
        <section id="hero-section" aria-label={t.home.leadLabel}>
          {density === 'lean' ? (
            /* Modo Enxuto (< 6 matérias): sem coluna lateral, lead maior */
            <div className="mx-auto max-w-4xl">
              <StoryCard post={lead} variant="lead" priority headingAs="h1" />
            </div>
          ) : density === 'rich' && secondary.length > 0 ? (
            /* Modo Rico (>= 12 matérias): 3 colunas estilo NYT (coluna texto | lead | coluna visual) */
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="order-2 border-t border-[var(--rule)] pt-6 lg:order-1 lg:col-span-3 lg:border-r lg:border-t-0 lg:pr-6 lg:pt-0">
                <p className="mb-3 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink-3)]">
                  {t.home.columnHeading}
                </p>
                <div className="divide-y divide-[var(--rule)]">
                  {column.map((post) => (
                    <StoryCard key={post.id} post={post} variant="textOnly" headingAs="h2" />
                  ))}
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <StoryCard post={lead} variant="lead" priority headingAs="h1" />
              </div>

              <div className="order-3 border-t border-[var(--rule)] pt-6 lg:col-span-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <p className="mb-3 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink-3)]">
                  {t.home.secondaryHeading}
                </p>
                <div className="divide-y divide-[var(--rule)]">
                  {secondary.map((post) => (
                    <StoryCard key={post.id} post={post} variant="compact" headingAs="h2" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Modo Médio (6 a 11 matérias): lead em 8 cols + coluna editorial em 4 cols com filete vertical */
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <StoryCard post={lead} variant="lead" priority headingAs="h1" />
              </div>

              <aside
                aria-label={t.home.columnHeading}
                className="border-t border-[var(--rule)] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"
              >
                <div className="mb-3 flex items-baseline justify-between border-b border-[var(--ink)] pb-2">
                  <h2 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)]">
                    {t.home.columnHeading}
                  </h2>
                  <span className="font-mono text-[0.7rem] text-[var(--ink-3)]">
                    {t.home.densityLabel[density]}
                  </span>
                </div>
                <SectionErrorBoundary
                  fallbackTitle={t.states.errorTitle}
                  fallbackDescription={t.states.errorDesc}
                  retryLabel={t.states.retry}
                >
                  <Suspense fallback={<SkeletonStoryCard variant="textOnly" />}>
                    <div className="divide-y divide-[var(--rule)]">
                      {column.map((post) => (
                        <StoryCard key={post.id} post={post} variant="textOnly" headingAs="h3" />
                      ))}
                    </div>
                  </Suspense>
                </SectionErrorBoundary>
              </aside>
            </div>
          )}
        </section>
      ) : null}

      {/* Zona 2 — Em Alta (trilha numerada com filetes) */}
      {trending.length > 0 ? (
        <RevealBelowFold>
          <SectionErrorBoundary
            fallbackTitle={t.states.errorTitle}
            fallbackDescription={t.states.errorDesc}
            retryLabel={t.states.retry}
          >
            <Suspense fallback={<SkeletonRail count={trending.length} />}>
              <TrendingRail posts={trending} />
            </Suspense>
          </SectionErrorBoundary>
        </RevealBelowFold>
      ) : null}

      {/* Slot horizontal responsivo entre Hero/Em Alta e Review da Semana (P3.1) */}
      <AdSlot placement="home-mid" />

      {/* Zona 3 — Review da Semana */}
      {featuredReview ? (
        <RevealBelowFold delayMs={40}>
          <SectionErrorBoundary
            fallbackTitle={t.states.errorTitle}
            fallbackDescription={t.states.errorDesc}
            retryLabel={t.states.retry}
          >
            <Suspense fallback={<SkeletonReviewScore />}>
              <ReviewSpotlight post={featuredReview} />
            </Suspense>
          </SectionErrorBoundary>
        </RevealBelowFold>
      ) : null}

      {/* Zona 4 — Módulos de serviço no meio da página (Seção 2 / 14.8) */}
      <RevealBelowFold delayMs={80}>
        <SectionErrorBoundary
          fallbackTitle={t.states.errorTitle}
          fallbackDescription={t.states.errorDesc}
          retryLabel={t.states.retry}
        >
          <ServiceModules />
        </SectionErrorBoundary>
      </RevealBelowFold>

      {/* Zona 5 — Últimas Matérias (restante deduplicado + filtro por editoria) */}
      {latest.length > 0 ? (
        <RevealBelowFold delayMs={80}>
          <section aria-labelledby="ultimas" className="border-t-2 border-[var(--ink)] pt-5">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="ultimas"
                className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink)]"
              >
                {t.home.latestHeading}
              </h2>
              <span className="font-mono text-xs text-[var(--ink-3)]">
                {edition.totalPublished} {t.home.editionCountSuffix}
              </span>
            </div>
            <LatestGrid posts={latest} inFeedSlot={<AdSlot placement="in-feed" />} />
          </section>
        </RevealBelowFold>
      ) : null}

      {/* Zona 6 — Módulo de Newsletter acima do Footer (double opt-in + Topographic Flow ultra-sutil) */}
      <section
        id="newsletter-box"
        aria-labelledby="newsletter-titulo"
        className="relative overflow-hidden border-y-2 border-[var(--ink)] bg-[var(--surface-elevated)] px-5 py-8 sm:px-10 sm:py-10"
      >
        <NewsletterTopographicBg />
        <div id="newsletter" className="relative z-10 mx-auto max-w-2xl">
          <Kicker accent="ember">{t.home.newsletterKicker}</Kicker>
          <h2
            id="newsletter-titulo"
            className="mt-2 font-display text-[var(--text-h2)] font-black leading-[1.1] tracking-[-0.02em] text-[var(--ink)]"
          >
            {t.newsletter.title}
          </h2>
          <p className="mt-2.5 font-serif text-base leading-relaxed text-[var(--ink-2)]">
            {t.newsletter.description}
          </p>
          <div className="mt-5">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
