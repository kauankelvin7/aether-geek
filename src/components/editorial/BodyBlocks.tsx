'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import type { BodyBlock } from '@/lib/domain';
import { resolveSafeEmbed } from '@/lib/sanitize';
import { VideoPlayer } from '../media/VideoPlayer';
import { HeroVideoDialog } from '../media/HeroVideoDialog';
import { LoopClip } from '../media/LoopClip';
import { Gallery } from '../media/Gallery';
import { EmbedFacade } from '../media/EmbedFacade';
import { ImageComparator } from '../media/ImageComparator';
import { EditorialTimeline } from '../media/EditorialTimeline';
import { Contexto, Ficha } from './CredibilityBlocks';
import { ReviewScore } from './ReviewScore';
import { ProsCons } from './ProsCons';
import { AffiliateLinksRow } from './AffiliateLinksRow';

function SpoilerReveal({ warning, content }: { warning: string; content: string }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="my-7 border border-[var(--accent-editorial)] bg-[var(--paper-sunk)] p-4 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
          [ SPOILER ] {warning}
        </span>
        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed((v) => !v)}
          className="border border-[var(--ink)] bg-[var(--paper)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
        >
          {revealed ? 'Ocultar spoiler' : 'Revelar spoiler'}
        </button>
      </div>
      <p
        onClick={() => !revealed && setRevealed(true)}
        className={`mt-3 mb-0 font-serif text-base leading-relaxed text-[var(--ink)] transition-[filter] duration-[var(--dur-2)] ${
          revealed ? 'blur-0' : 'cursor-pointer select-none blur-sm'
        }`}
      >
        {content}
      </p>
    </div>
  );
}

/**
 * Renderizador completo de blocos estruturados de matéria (PROMPT Seção 9.2 e 9.3):
 * Figure (com quebra wide/full), Gallery (lightbox), Video (YouTube facade ou HTML5),
 * HeroVideo, GifLoop, Embed, PullQuote, Comparador, Spoiler, Timeline, Contexto, Ficha, Review, Sources.
 */
export function BodyBlocks({ blocks }: { blocks?: BodyBlock[] }) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="article-body mt-8 space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'paragraph':
            return <p key={index}>{block.text}</p>;
          case 'heading':
            return block.level === 2 ? (
              <h2 key={index}>{block.text}</h2>
            ) : (
              <h3 key={index}>{block.text}</h3>
            );
          case 'image': {
            const aspect =
              block.asset.aspectRatio === '4/3'
                ? 'aspect-[4/3]'
                : block.asset.aspectRatio === '3/2'
                  ? 'aspect-[3/2]'
                  : block.asset.aspectRatio === '1/1'
                    ? 'aspect-square'
                    : 'aspect-video';
            const widthClass =
              block.asset.width === 'full'
                ? 'lg:-mx-20'
                : block.asset.width === 'wide'
                  ? 'lg:-mx-10'
                  : '';
            return (
              <figure key={index} className={`my-8 border border-[var(--rule)] ${widthClass}`}>
                <div className={`dither-lqip relative w-full overflow-hidden ${aspect}`}>
                  <Image
                    src={block.asset.src}
                    alt={block.asset.alt}
                    fill
                    placeholder={block.asset.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={block.asset.blurDataURL}
                    sizes="(max-width: 900px) 100vw, 840px"
                    className="object-cover"
                  />
                  <div aria-hidden="true" className="dither-overlay absolute inset-0" />
                </div>
                <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
                  {block.asset.caption} —{' '}
                  <strong className="font-mono text-[var(--ink)]">{block.asset.credit}</strong>
                  {block.asset.license ? ` (${block.asset.license})` : ''}.
                </figcaption>
              </figure>
            );
          }
          case 'video': {
            // Se URL for YouTube/Vimeo, renderiza facade sem iframe imediato
            const embed = resolveSafeEmbed(block.asset.src);
            if (embed) {
              return (
                <EmbedFacade
                  key={index}
                  url={block.asset.src}
                  title={block.asset.caption}
                  credit={block.asset.credit}
                />
              );
            }
            return <VideoPlayer key={index} asset={block.asset} />;
          }
          case 'heroVideo':
            return (
              <HeroVideoDialog
                key={index}
                title={block.title}
                videoUrl={block.videoUrl}
                posterUrl={block.posterUrl}
                alt={block.alt}
                caption={block.caption}
                credit={block.credit}
                durationSeconds={block.durationSeconds}
              />
            );
          case 'loop':
            return <LoopClip key={index} asset={block.asset} />;
          case 'gallery':
            return <Gallery key={index} items={block.items} title={block.title} />;
          case 'quote':
            return (
              <blockquote key={index}>
                <p className="m-0">&ldquo;{block.text}&rdquo;</p>
                {block.attribution ? (
                  <footer className="mt-2 font-mono text-xs not-italic text-[var(--ink-3)]">
                    — {block.attribution}
                  </footer>
                ) : null}
              </blockquote>
            );
          case 'embed':
            return (
              <EmbedFacade
                key={index}
                url={block.url}
                title={block.title}
                credit={block.credit}
              />
            );
          case 'list':
            return block.ordered ? (
              <ol key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul key={index}>
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            );
          case 'table':
            return (
              <div key={index} className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      {block.headers.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'spoiler':
            return <SpoilerReveal key={index} warning={block.warning} content={block.content} />;
          case 'context':
            return (
              <Contexto key={index} title={block.title}>
                {block.content}
              </Contexto>
            );
          case 'ficha':
            return <Ficha key={index} ficha={block.ficha} />;
          case 'comparator':
            return (
              <ImageComparator
                key={index}
                before={block.before}
                after={block.after}
                caption={block.caption}
                credit={block.credit}
              />
            );
          case 'timeline':
            return <EditorialTimeline key={index} title={block.title} items={block.items} />;
          case 'sources':
            return (
              <aside key={index} className="border-y border-[var(--rule)] py-4 font-sans text-sm">
                <ul className="m-0 list-none space-y-1.5 pl-0">
                  {block.items.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            );
          case 'review':
            return (
              <div key={index} className="my-6 space-y-4">
                <ReviewScore
                  score={block.review.score}
                  subject={block.review.subject}
                  platform={block.review.platform}
                />
                <p>{block.review.verdict}</p>
                <ProsCons pros={block.review.pros} cons={block.review.cons} />
                <AffiliateLinksRow links={block.review.affiliateLinks} />
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
