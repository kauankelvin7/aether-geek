'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Post } from '@/lib/content';
import { accentForEditorias, accentVar } from '@/lib/accents';

/**
 * Ticker "Em Pauta" (DS v1.0, seção 3.5.1): faixa de destaques com
 * botão de pausar (aria-pressed), pausa em hover/foco e respeito a
 * prefers-reduced-motion (CSS). Adaptado do protótipo auditado.
 */
export default function BreakingTicker({ posts }: { posts: Post[] }) {
  const [paused, setPaused] = useState(false);
  const items = [...posts, ...posts];
  return (
    <div className="border-b border-line bg-panel" aria-label="Em pauta agora">
      <div className="mx-auto flex max-w-shell items-stretch">
        <span className="flex shrink-0 items-center gap-2 px-3 py-2 font-pixel text-[0.7rem] text-ember">
          <span aria-hidden="true" className="blink inline-block h-2 w-2 bg-ember" />
          EM PAUTA
        </span>
        <div className="ticker-mask flex items-center">
          <div className={`ticker-track flex w-max items-center gap-9 whitespace-nowrap ${paused ? 'paused' : ''}`}>
            {items.map((p, i) => (
              <Link
                key={`${p.slug}-${i}`}
                href={`/materia/${p.slug}`}
                className="font-mono text-[0.78rem] text-secondary transition-colors hover:text-primary"
                tabIndex={i >= posts.length ? -1 : 0}
                aria-hidden={i >= posts.length}
              >
                <span
                  className="mr-2 font-bold"
                  style={{ color: accentVar(accentForEditorias(p.editorias)) }}
                >
                  {p.category}
                </span>
                {p.title}
              </Link>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          aria-label={paused ? 'Retomar ticker' : 'Pausar ticker'}
          className="grid min-h-[36px] min-w-[44px] shrink-0 place-items-center px-3 font-mono text-sm font-bold text-secondary transition-colors hover:text-primary"
        >
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
        </button>
      </div>
    </div>
  );
}
