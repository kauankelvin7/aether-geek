'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { MediaAsset } from '@/lib/domain';
import { IconGif, IconPause, IconPlay } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

/**
 * LoopClip (GIF convertido em MP4/WebM mudo em loop — Seção 11.4):
 * nunca serve .gif bruto; só inicia reprodução se prefers-reduced-motion não estiver ativo,
 * garantindo quadro inicial estático com botão de play para quem prefere menos movimento.
 */
export function LoopClip({ asset }: { asset: MediaAsset }) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const v = videoRef.current;
    if (!reduced && v) {
      v.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }, []);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-alt)]">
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
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-[var(--ink)] bg-[var(--paper)] px-2 py-1 font-pixel text-[0.6875rem] text-[var(--ink)]">
          <IconGif size={16} />
          {t.media.loopBadge}
        </span>
        <button
          type="button"
          onClick={toggle}
          aria-pressed={!playing}
          aria-label={playing ? t.media.pauseClip : t.media.playClip}
          className="absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]"
        >
          {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
        </button>
      </div>
      <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
        {asset.caption}{' '}
        <span className="font-semibold text-[var(--ink)]">
          {t.article.coverPhoto}: {asset.credit}.
        </span>
      </figcaption>
    </figure>
  );
}
