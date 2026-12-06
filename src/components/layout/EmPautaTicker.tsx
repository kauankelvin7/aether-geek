'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import type { Article } from '@/lib/domain';
import { IconPause, IconPlay } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeKicker } from '@/lib/i18n/localize';
import { TICKER_PAUSE_STORAGE_KEY } from './PreferencesModal';

/**
 * Ticker "Em pauta" / "ON THE WIRE" (P0.3 / P3.1):
 * curadoria manual, pausa persistente em localStorage, pausa automática com
 * prefers-reduced-motion: reduce, botão de pausa 44x44px com aria-pressed acessível.
 */
export function EmPautaTicker({ posts }: { posts: Article[] }) {
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener?.('change', syncMotion);

    const syncPause = () => {
      try {
        setPaused(window.localStorage.getItem(TICKER_PAUSE_STORAGE_KEY) === 'true');
      } catch {
        // ignore
      }
    };
    syncPause();
    window.addEventListener('aether-ticker-change', syncPause);
    return () => {
      mq.removeEventListener?.('change', syncMotion);
      window.removeEventListener('aether-ticker-change', syncPause);
    };
  }, []);

  function togglePause() {
    const next = !paused;
    setPaused(next);
    try {
      window.localStorage.setItem(TICKER_PAUSE_STORAGE_KEY, String(next));
      window.dispatchEvent(new CustomEvent('aether-ticker-change', { detail: next }));
    } catch {
      // ignore
    }
  }

  if (posts.length === 0) return null;

  const effectivelyPaused = paused || reducedMotion;
  const items = reducedMotion ? posts : [...posts, ...posts];

  return (
    <div
      id="on-the-wire-ticker"
      className="border-b border-[var(--rule)] bg-[var(--surface-elevated)]"
      role="region"
      aria-label={t.ticker.ariaLabel}
    >
      <div className="wrap flex items-stretch gap-2">
        <span className="flex shrink-0 items-center gap-2 border-r border-[var(--rule)] py-2 pr-3 font-pixel text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-[var(--accent-editorial)]" />
          {t.ticker.label}
        </span>
        <div className="ticker-mask relative flex min-w-0 flex-1 items-center overflow-hidden py-1">
          <div
            data-paused={effectivelyPaused ? 'true' : 'false'}
            className={`ticker-track flex w-max items-center gap-8 whitespace-nowrap ${
              effectivelyPaused ? 'paused' : ''
            }`}
          >
            {items.map((p, i) => (
              <Link
                key={`${p.slug}-${i}`}
                href={`/materia/${p.slug}`}
                className="inline-flex min-h-[32px] items-center font-sans text-[0.8125rem] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                tabIndex={i >= posts.length ? -1 : 0}
                aria-hidden={i >= posts.length}
              >
                <span className="mr-2 font-mono text-[0.72rem] font-bold uppercase text-[var(--ink)]">
                  {localizeKicker(p.kicker, p.category, t)}
                </span>
                {p.title}
              </Link>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={effectivelyPaused}
          aria-label={effectivelyPaused ? t.ticker.resume : t.ticker.pause}
          className="relative z-10 grid min-h-[44px] min-w-[44px] shrink-0 place-items-center border-l border-[var(--rule)] bg-[var(--surface-elevated)] text-[var(--ink-2)] transition-[color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:text-[var(--ink)]"
        >
          {effectivelyPaused ? <IconPlay size={16} /> : <IconPause size={16} />}
        </button>
      </div>
    </div>
  );
}
