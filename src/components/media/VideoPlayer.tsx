'use client';

import React, { useRef, useState } from 'react';
import type { MediaAsset } from '@/lib/domain';
import { IconPause, IconPlay, IconVideo, IconVolume, IconVolumeMute } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

function formatDuration(sec?: number): string | null {
  if (!sec || !Number.isFinite(sec)) return null;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * VideoPlayer editorial leve sobre <video> (Seção 11.3):
 * poster visível antes do play, nunca autoplay com som, teclado completo
 * (Espaço/K play/pause, M mudo, F tela cheia), legendas WebVTT, velocidade e PiP.
 */
export function VideoPlayer({ asset }: { asset: MediaAsset }) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);

  const duration = formatDuration(asset.durationSeconds);

  function togglePlay() {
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

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }

  function cycleSpeed() {
    const v = videoRef.current;
    if (!v) return;
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(rate) + 1) % speeds.length];
    v.playbackRate = next;
    setRate(next);
  }

  function enterFullscreen() {
    const v = videoRef.current;
    if (!v) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void v.requestFullscreen?.();
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === ' ' || e.key.toLowerCase() === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key.toLowerCase() === 'm') {
      e.preventDefault();
      toggleMute();
    } else if (e.key.toLowerCase() === 'f') {
      e.preventDefault();
      enterFullscreen();
    }
  }

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-alt)]">
      <div
        className="relative aspect-video bg-[var(--ink)]"
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label={asset.alt}
      >
        <video
          ref={videoRef}
          src={asset.src}
          poster={asset.posterUrl}
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-cover"
        >
          {asset.captionsVttUrl ? (
            <track kind="captions" src={asset.captionsVttUrl} label={t.media.captions} default />
          ) : null}
        </video>

        {!playing ? (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={t.media.playVideo}
            className="absolute inset-0 flex items-center justify-center bg-black/35 text-white transition-opacity hover:bg-black/45"
          >
            <span className="flex items-center gap-2 border border-white bg-[var(--ink)] px-4 py-3 font-pixel text-xs uppercase tracking-[0.06em] text-[var(--paper)]">
              <IconPlay size={20} />
              {duration ? <span>{duration}</span> : null}
            </span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rule)] px-3 py-2 font-mono text-xs text-[var(--ink-2)]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? t.media.pauseVideo : t.media.playVideo}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? t.media.unmute : t.media.mute}
            className="inline-flex h-8 w-8 items-center justify-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            {muted ? <IconVolumeMute size={16} /> : <IconVolume size={16} />}
          </button>
          <button
            type="button"
            onClick={cycleSpeed}
            aria-label={t.media.speed}
            className="inline-flex h-8 items-center border border-[var(--rule)] bg-[var(--paper)] px-2 text-[var(--ink)] hover:border-[var(--ink)]"
          >
            {rate}x
          </button>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[var(--ink-3)]">
            <IconVideo size={16} />
            {duration ?? 'HLS'}
          </span>
          <button
            type="button"
            onClick={enterFullscreen}
            className="border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--ink)]"
          >
            {t.media.fullscreen}
          </button>
        </div>
      </div>

      <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
        {asset.caption}{' '}
        <span className="font-semibold text-[var(--ink)]">
          {t.article.coverPhoto}: {asset.credit}
          {asset.license ? ` (${asset.license})` : ''}.
        </span>
      </figcaption>
      {asset.transcript ? (
        <details className="border-t border-[var(--rule)] px-4 py-2 font-sans text-xs text-[var(--ink-2)]">
          <summary className="cursor-pointer font-semibold text-[var(--ink)]">
            Transcrição do vídeo
          </summary>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{asset.transcript}</p>
        </details>
      ) : null}
    </figure>
  );
}
