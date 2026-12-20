'use client';

import Link from 'next/link';
import React, { Suspense } from 'react';
import type { HomeEdition } from '@/lib/domain';
import { editoriaKicker } from '@/lib/editorias';
import { Kicker } from '@/design-system/ui/Kicker';
import { Rule } from '@/design-system/ui/Rule';
import { SectionErrorBoundary } from '@/design-system/ui/ErrorState';
import { StoryCard } from '../editorial/StoryCard';
import { RevealBelowFold } from '../editorial/RevealBelowFold';
import { SplitHeadline } from '../text/SplitHeadline';
import ReviewSpotlight from '../ReviewSpotlight';
import LatestGrid from '../LatestGrid';
import NewsletterForm from '../NewsletterForm';
import { AdSlot } from '../ads/AdSlot';
import { SkeletonReviewScore, SkeletonStoryCard } from '../skeletons';

/**
 * HomeLayout — Redesign "Edição Diária" (Protótipo v2 + ADENDO-01 D6 & D12):
 * 1. Capa 8/4: Lead 16:9 com dither resolve + Fontes ▸ à esquerda | "▸ Na edição" (01–03) à direita
 * 2. ▸ Destaques: 3 colunas separadas por réguas verticais com thumb 4:3
 * 3. Review da Semana: painel --paper-sunk com placar 20 blocos e Prós/Contras
 * 4. ▸ Mais lidas / Em alta: índice numerado 01–05 (views do Supabase; "Em alta" em fallback por recência)
 * 5. ▸ Últimas Matérias: abas de texto + contador de dedup + cards reais + Carregar mais
 * 6. Newsletter em bloco escuro de largura total (C12)
 */
export function HomeLayout({ edition }: { edition: HomeEdition }) {
  const {
    density,
    lead,
    column,
    highlights,
    featuredReview,
    mostRead,
    mostReadSource,
    latest,
    allPublished,
    totalPublished,
  } = edition;
  const shownAboveCount =
    (lead ? 1 : 0) + column.length + highlights.length + (featuredReview ? 1 : 0) + mostRead.length;

  return (
    <div data-density={density} className="space-y-10 py-5 sm:space-y-14 sm:py-8">
      {/* 1. Capa 8/4 + "▸ Na edição" (numerais pixel 01–03, absorve "Em Alta" por D12) */}
      {lead ? (
        <section id="hero-section" aria-label="Capa da edição">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <StoryCard
                post={lead}
                variant="lead"
                priority
                headingAs="h1"
                showSourcesStrip
              />
            </div>

            {column.length > 0 ? (
              <aside
                aria-labelledby="na-edicao-titulo"
                className="min-w-0 border-t-2 border-[var(--ink)] pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:border-[var(--rule)] lg:pl-7 lg:pt-0"
              >
                <div className="mb-3 flex items-baseline justify-between border-b-2 border-[var(--ink)] pb-2">
                  <h2
                    id="na-edicao-titulo"
                    className="font-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm"
                  >
                    ▸ Na edição
                  </h2>
                  <span className="font-mono text-[11px] text-[var(--ink-3)]">
                    01–0{column.length}
                  </span>
                </div>

                {/* Mobile: trilha horizontal com scroll-snap; Desktop: lista vertical separada por réguas */}
                <ol className="rail-fade scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 lg:block lg:divide-y lg:divide-[var(--rule)] lg:overflow-visible lg:pb-0">
                  {column.map((post, idx) => {
                    const num = String(idx + 1).padStart(2, '0');
                    const kicker = editoriaKicker(post.editorias[0]);
                    return (
                      <li
                        key={post.id}
                        className="story-card w-[78vw] max-w-[320px] shrink-0 snap-start border border-[var(--rule)] bg-[var(--paper-raised)] p-4 min-[700px]:w-[44%] lg:w-auto lg:max-w-none lg:border-0 lg:bg-transparent lg:px-0 lg:py-4 lg:shadow-none lg:first:pt-2 lg:last:pb-0"
                      >
                        <article className="group flex items-start gap-3.5">
                          <span
                            aria-hidden="true"
                            className="shrink-0 font-pixel text-3xl font-bold leading-none text-[var(--phosphor)]"
                          >
                            {num}
                          </span>
                          <Link href={`/materia/${post.slug}`} className="min-w-0 flex-1">
                            <Kicker>{kicker}</Kicker>
                            <h3 className="mt-1.5 font-display text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink)]">
                              <span className="headline-link">{post.title}</span>
                            </h3>
                            <p className="mt-1.5 line-clamp-3 font-serif text-sm leading-relaxed text-[var(--ink-2)]">
                              {post.subtitle}
                            </p>
                            <p className="mt-2 font-mono text-[11px] text-[var(--ink-3)]">
                              Por {post.author} · {post.readTimeMinutes} min
                            </p>
                          </Link>
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </aside>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 2. ▸ Destaques (C07): 3 colunas separadas por réguas verticais com thumb 4:3 */}
      {highlights.length > 0 ? (
        <RevealBelowFold>
          <section aria-labelledby="destaques-titulo">
            <Rule variant="double" />
            <div className="mt-4 mb-6 flex items-baseline justify-between gap-2">
              <SplitHeadline
                as="h2"
                id="destaques-titulo"
                className="font-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm"
              >
                ▸ Destaques
              </SplitHeadline>
              <span className="font-mono text-[11px] text-[var(--ink-3)]">
                Curadoria da redação
              </span>
            </div>

            <div className="grid gap-8 min-[700px]:grid-cols-3 min-[700px]:gap-6 lg:gap-0 lg:divide-x lg:divide-[var(--rule)]">
              {highlights.map((post) => (
                <div key={post.id} className="min-w-0 lg:px-6 lg:first:pl-0 lg:last:pr-0">
                  <StoryCard post={post} variant="highlight" headingAs="h3" />
                </div>
              ))}
            </div>
          </section>
        </RevealBelowFold>
      ) : null}

      {/* Slot opcional de publicidade (desligado por padrão, CLS = 0) */}
      <AdSlot placement="home-mid" />

      {/* 3. Jogo da Semana (C09) */}
      {featuredReview ? (
        <RevealBelowFold delayMs={40}>
          <SectionErrorBoundary
            fallbackTitle="Bloco indisponível"
            fallbackDescription="Não foi possível exibir o jogo da semana agora."
            retryLabel="Tentar novamente"
          >
            <Suspense fallback={<SkeletonReviewScore />}>
              <ReviewSpotlight post={featuredReview} />
            </Suspense>
          </SectionErrorBoundary>
        </RevealBelowFold>
      ) : null}

      {/* 4. ▸ Mais lidas / Em alta: índice numerado 01–05, mesmo vocabulário de "Na edição"
          (numeral pixel, kicker, título, autor/min). Título "Mais lidas" só com dados reais
          de views (mostReadSource 'views'); em fallback por recência, "Em alta" — nunca
          exibe contagens de views. Posição: após a Review, antes de "Últimas", para não
          quebrar a sequência editorial Destaques → Review nem deslocar o AdSlot home-mid,
          e para parear os dois blocos de descoberta (ranqueado → cronológico). */}
      {mostRead.length > 0 ? (
        <RevealBelowFold delayMs={50}>
          <section aria-labelledby="mais-lidas-titulo">
            <Rule variant="double" />
            <div className="mt-4 mb-6 flex items-baseline justify-between gap-2">
              <SplitHeadline
                as="h2"
                id="mais-lidas-titulo"
                className="font-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm"
              >
                ▸ {mostReadSource === 'views' ? 'Mais lidas' : 'Em alta'}
              </SplitHeadline>
              <span className="font-mono text-[11px] text-[var(--ink-3)]">
                01–0{mostRead.length}
              </span>
            </div>

            <ol className="grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-[var(--rule)]">
              {mostRead.map((post, idx) => {
                const num = String(idx + 1).padStart(2, '0');
                const kicker = editoriaKicker(post.editorias[0]);
                return (
                  <li key={post.id} className="min-w-0 border-t border-[var(--rule)] pt-4 first:border-t-0 first:pt-0 sm:[&:nth-child(2)]:border-t-0 sm:[&:nth-child(2)]:pt-0 lg:border-t-0 lg:px-5 lg:pt-0 lg:first:pl-0 lg:last:pr-0">
                    <article className="group flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="shrink-0 font-pixel text-3xl font-bold leading-none text-[var(--phosphor)]"
                      >
                        {num}
                      </span>
                      <Link href={`/materia/${post.slug}`} className="min-w-0 flex-1">
                        <Kicker>{kicker}</Kicker>
                        <h3 className="mt-1.5 font-display text-base font-bold leading-snug tracking-[-0.015em] text-[var(--ink)]">
                          <span className="headline-link">{post.title}</span>
                        </h3>
                        <p className="mt-2 font-mono text-[11px] text-[var(--ink-3)]">
                          Por {post.author} · {post.readTimeMinutes} min
                        </p>
                      </Link>
                    </article>
                  </li>
                );
              })}
            </ol>
          </section>
        </RevealBelowFold>
      ) : null}

      {/* 5. ▸ Últimas Matérias (C10): abas de texto com contagem + dedup transparente */}
      <RevealBelowFold delayMs={60}>
        <section aria-labelledby="ultimas-titulo" className="border-t-2 border-[var(--ink)] pt-5">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <SplitHeadline
              as="h2"
              id="ultimas-titulo"
              className="font-mono text-[13px] font-bold uppercase tracking-[0.12em] text-[var(--ink)] sm:text-sm"
            >
              ▸ Últimas Matérias
            </SplitHeadline>
            <p className="font-mono text-xs text-[var(--ink-3)]">
              {totalPublished} matérias · {shownAboveCount} já exibidas acima
            </p>
          </div>
          <Suspense fallback={<SkeletonStoryCard variant="secondary" />}>
            <LatestGrid
              posts={latest}
              allPosts={allPublished}
              inFeedSlot={<AdSlot placement="in-feed" />}
            />
          </Suspense>
        </section>
      </RevealBelowFold>

      {/* 6. Newsletter em bloco escuro editorial (C12 — Protótipo v2) */}
      <section
        id="newsletter-box"
        aria-labelledby="newsletter-titulo"
        className="panel-depth border-2 border-[var(--ink)] bg-[var(--newsletter-bg)] px-5 py-8 text-[var(--newsletter-fg)] sm:px-10 sm:py-12"
      >
        <div id="newsletter" className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--newsletter-accent)]">
              [ NEWSLETTER ]
            </span>
            <SplitHeadline
              as="h2"
              id="newsletter-titulo"
              className="mt-2 font-display text-[length:var(--text-h2)] font-bold leading-[1.1] tracking-[-0.02em]"
            >
              O resumo geek da semana, sem ruído
            </SplitHeadline>
            <p className="mt-2.5 font-serif text-base leading-relaxed opacity-85">
              Todo sábado, as matérias essenciais com contexto, fontes primárias e zero clickbait
              direto na sua caixa de entrada.
            </p>
          </div>

          <div className="lg:col-span-6">
            <NewsletterForm inverted />
          </div>
        </div>
      </section>
    </div>
  );
}
