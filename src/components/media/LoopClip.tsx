'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { MediaAsset } from '@/lib/domain';
import { isMotionReduced } from '@/lib/motion';

/**
 * Bloco GifLoop (PROMPT Seção 9.3):
 * - Nunca entrega GIF bruto: MP4/WebM mudo, autoplay loop muted playsinline + poster
 * - Pausa automaticamente fora da viewport (IntersectionObserver) e em reduced-motion (2 camadas)
 */
export function LoopClip({ asset }: { asset: MediaAsset }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || isMotionReduced() || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && !userPaused && !isMotionReduced()) {
          v.play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
        } else {
          v.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(v);
    return () => observer.disconnect();
  }, [userPaused]);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      void v.play();
      setPlaying(true);
    } else {
      setUserPaused(true);
      v.pause();
      setPlaying(false);
    }
  }

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-sunk)]">
      <div className="relative aspect-video bg-[var(--ink)]">
        <video
          ref={videoRef}
          src={asset.src}
          poster={asset.posterUrl}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={asset.alt}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--ink)]">
          LOOP · MP4
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!playing}
          aria-label={playing ? 'Pausar clipe em loop' : 'Reproduzir clipe em loop'}
          className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
        >
          {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        </button>
      </div>
      <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
        {asset.caption} — <strong className="font-mono text-[var(--ink)]">{asset.credit}</strong>.
      </figcaption>
    </figure>
  );
}
