'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Article } from '@/lib/domain';
import { editoriaKicker } from '@/lib/editorias';
import { isMotionReduced } from '@/lib/motion';
import { useLenis } from './SmoothScroll';

export const TICKER_PAUSE_STORAGE_KEY = 'aether-ticker-paused';

/**
 * C02 — Teletipo "EM PAUTA" (Momento Assinatura C):
 * - Posicionado no topo da página (Protótipo v2)
 * - Itens `[ EDITORIA ] manchete ▪` usando o mapa canônico EDITORIA_MAP (D5)
 * - Velocidade reage suavemente a `lenis.velocity` (suavizada e limitada)
 * - Botão pausar/retomar (WCAG 2.2.2), pausa no hover/foco e estático em reduced-motion
 */
export function EmPautaTicker({ posts }: { posts: Article[] }) {
  const lenis = useLenis();
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TICKER_PAUSE_STORAGE_KEY);
      if (saved === 'true' || isMotionReduced()) {
        setPaused(true);
      }
    } catch {
      // ignore
    }
  }, []);

  // Momento Assinatura C: modula suavemente playbackRate via lenis.velocity
  useEffect(() => {
    if (!lenis || paused || isMotionReduced()) return;
    let rafId = 0;
    let smoothed = 1;

    const onScroll = () => {
      const target = Math.min(2.4, 1 + Math.abs(lenis.velocity) * 0.045);
      smoothed += (target - smoothed) * 0.18;
      const track = trackRef.current;
      if (track && typeof track.getAnimations === 'function') {
        for (const anim of track.getAnimations()) {
          anim.playbackRate = smoothed;
        }
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          if (Math.abs(lenis.velocity) < 0.05) {
            smoothed = 1;
            const t = trackRef.current;
            if (t && typeof t.getAnimations === 'function') {
              for (const anim of t.getAnimations()) {
                anim.playbackRate = 1;
              }
            }
          }
        });
      }
    };

    lenis.on('scroll', onScroll);
    return () => {
      lenis.off('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lenis, paused]);

  if (posts.length === 0) return null;

  function togglePause() {
    setPaused((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(TICKER_PAUSE_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  return (
    <div
      id="on-the-wire-ticker"
      role="region"
      aria-label="Em pauta agora"
      className="relative z-10 border-b border-[var(--rule)] bg-[var(--paper-sunk)]"
    >
      <div className="wrap flex min-h-[44px] items-center gap-3">
        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-editorial)]">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-[var(--accent-editorial)]" />
          EM PAUTA
        </span>

        <div className="ticker-mask min-w-0">
          <div
            ref={trackRef}
            data-paused={String(paused)}
            className={`ticker-track flex w-max items-center gap-5 whitespace-nowrap ${
              paused ? 'paused' : ''
            }`}
          >
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1 ? true : undefined}
                className="flex items-center gap-5"
              >
                {posts.map((p) => {
                  const kicker = editoriaKicker(p.editorias[0]);
                  return (
                    <React.Fragment key={`${dup}-${p.id}`}>
                      <Link
                        href={`/materia/${p.slug}`}
                        tabIndex={dup === 1 ? -1 : undefined}
                        data-track-type="ticker_click"
                        data-slug={p.slug}
                        className="inline-flex min-h-[36px] items-center gap-2 py-1.5 font-sans text-xs text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
                      >
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)]">
                          <span className="text-[var(--accent-editorial)]">[</span> {kicker}{' '}
                          <span className="text-[var(--accent-editorial)]">]</span>
                        </span>
                        <span className="underline-offset-4 hover:underline">{p.title}</span>
                      </Link>
                      <span aria-hidden="true" className="font-mono text-[10px] text-[var(--accent-editorial)]">
                        ▪
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={togglePause}
          aria-pressed={paused}
          aria-label={paused ? 'Retomar pauta' : 'Pausar pauta'}
          title={paused ? 'Retomar pauta' : 'Pausar pauta'}
          className="relative z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
