'use client';

import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { resolveSafeEmbed } from '@/lib/sanitize';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { useLenis } from '../layout/SmoothScroll';

export interface HeroVideoDialogProps {
  title: string;
  videoUrl: string;
  posterUrl: string;
  alt: string;
  caption?: string;
  credit: string;
  durationSeconds?: number;
}

function formatDuration(sec?: number): string | null {
  if (!sec || !Number.isFinite(sec)) return null;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Bloco HeroVideo (PROMPT Seção 9.3 — inspirado no Magic UI Hero Video Dialog, sem `motion`):
 * Exibe thumbnail + play button; só carrega youtube-nocookie / player modal no clique explícito.
 */
export function HeroVideoDialog({
  title,
  videoUrl,
  posterUrl,
  alt,
  caption,
  credit,
  durationSeconds,
}: HeroVideoDialogProps) {
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const safe = resolveSafeEmbed(videoUrl);
  const duration = formatDuration(durationSeconds);

  useDialogAccessibility({
    open,
    onClose: () => setOpen(false),
    containerRef: dialogRef,
    initialFocusRef: closeRef,
  });

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => {
      lenis.start();
    };
  }, [open, lenis]);

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-sunk)]">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Reproduzir vídeo em modal: ${title}`}
        className="group relative block aspect-video w-full overflow-hidden text-left"
      >
        <Image
          src={posterUrl}
          alt={alt}
          fill
          sizes="(max-width: 900px) 100vw, 800px"
          className="media-zoom object-cover"
        />
        <div aria-hidden="true" className="dither-overlay absolute inset-0" />
        <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/45">
          <span className="inline-flex items-center gap-2.5 border-2 border-[var(--paper)] bg-[var(--ink)] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)]">
            <Play size={16} aria-hidden="true" fill="currentColor" />
            <span>Assistir{duration ? ` (${duration})` : ''}</span>
          </span>
        </div>
      </button>

      <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
        {caption ?? title} — <strong className="font-mono text-[var(--ink)]">{credit}</strong>.
      </figcaption>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-lenis-prevent
            className="modal-surface-enter w-full max-w-4xl border-2 border-[var(--ink)] bg-[var(--surface-paper)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-2.5">
              <span className="truncate font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink)]">
                [ VÍDEO ] {title}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar vídeo"
                className="grid h-9 w-9 place-items-center border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              {safe ? (
                <iframe
                  src={`${safe.embedUrl}${safe.embedUrl.includes('?') ? '&' : '?'}autoplay=1`}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="h-full w-full border-0"
                />
              ) : (
                <video
                  src={videoUrl}
                  poster={posterUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full"
                />
              )}
            </div>
          </div>
        </div>,
            document.body,
          )
        : null}
    </figure>
  );
}
