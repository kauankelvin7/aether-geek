'use client';

import Image from 'next/image';
import React from 'react';
import type { BodyBlock } from '@/lib/domain';
import { VideoPlayer } from '../media/VideoPlayer';
import { LoopClip } from '../media/LoopClip';
import { Gallery } from '../media/Gallery';
import { EmbedFacade } from '../media/EmbedFacade';
import { ReviewScore } from './ReviewScore';
import { ProsCons } from './ProsCons';
import { AffiliateLinksRow } from './AffiliateLinksRow';

/**
 * Renderizador de blocos estruturados do corpo da matéria (Seção 9.2):
 * parágrafo, intertítulo, imagem, vídeo, clipe em loop (GIF), galeria,
 * citação, fontes, review, embed com facade, lista, tabela e aviso de spoiler.
 */
export function BodyBlocks({ blocks }: { blocks?: BodyBlock[] }) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="article-body mx-auto mt-8 max-w-reading space-y-6">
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
          case 'image':
            return (
              <figure key={index} className="my-6 border border-[var(--rule)]">
                <div className="dither-lqip relative aspect-video w-full overflow-hidden">
                  <Image
                    src={block.asset.src}
                    alt={block.asset.alt}
                    fill
                    sizes="(max-width: 900px) 100vw, 720px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
                  {block.asset.caption}{' '}
                  <strong className="text-[var(--ink)]">{block.asset.credit}</strong>
                </figcaption>
              </figure>
            );
          case 'video':
            return <VideoPlayer key={index} asset={block.asset} />;
          case 'loop':
            return <LoopClip key={index} asset={block.asset} />;
          case 'gallery':
            return <Gallery key={index} items={block.items} title={block.title} />;
          case 'quote':
            return (
              <blockquote key={index}>
                <p className="m-0">{block.text}</p>
                {block.attribution ? (
                  <footer className="mt-2 font-sans text-xs not-italic text-[var(--ink-3)]">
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
            return (
              <details
                key={index}
                className="border border-[var(--ember)] bg-[var(--paper-alt)] p-4 font-sans"
              >
                <summary className="cursor-pointer font-pixel text-xs uppercase tracking-[0.06em] text-[var(--ember)]">
                  ⚠ SPOILER — {block.warning}
                </summary>
                <p className="mt-3 mb-0 font-serif text-base text-[var(--ink)]">{block.content}</p>
              </details>
            );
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
