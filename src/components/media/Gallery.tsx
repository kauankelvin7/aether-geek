'use client';

import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { MediaAsset } from '@/lib/domain';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { useLenis } from '../layout/SmoothScroll';

/**
 * Bloco Gallery (PROMPT Seção 9.3):
 * Grade de imagens + Lightbox acessível (focus trap, Esc, setas ←/→, créditos obrigatórios).
 */
export function Gallery({ items, title }: { items: MediaAsset[]; title?: string }) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useDialogAccessibility({
    open: lightboxOpen,
    onClose: () => setLightboxOpen(false),
    containerRef: dialogRef,
    initialFocusRef: closeRef,
  });

  useEffect(() => {
    if (!lenis) return;
    if (lightboxOpen) lenis.stop();
    else lenis.start();
    return () => {
      lenis.start();
    };
  }, [lightboxOpen, lenis]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + items.length) % items.length);
      else if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, items.length]);

  if (items.length === 0) return null;
  const current = items[index];

  return (
    <section
      aria-label={title ?? 'Galeria de imagens'}
      className="my-8 border border-[var(--rule)] bg-[var(--paper-sunk)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-2.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)]">
          [ GALERIA ] {title ?? 'Imagens'}
        </span>
        <span className="font-mono text-xs text-[var(--ink-3)]">
          {index + 1} / {items.length}
        </span>
      </div>

      {/* Imagem principal clicável para abrir Lightbox */}
      <div className="dither-lqip relative aspect-video w-full overflow-hidden">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          sizes="(max-width: 900px) 100vw, 760px"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Ampliar imagem em tela cheia"
          className="absolute right-3 top-3 inline-flex h-9 items-center gap-1.5 border border-[var(--ink)] bg-[var(--paper)] px-2.5 font-mono text-[11px] uppercase text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--on-ink)]"
        >
          <Expand size={13} aria-hidden="true" />
          Ampliar
        </button>
      </div>

      {/* Miniaturas em grade */}
      {items.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 border-t border-[var(--rule)] p-3 sm:grid-cols-6">
          {items.map((item, idx) => (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Ver imagem ${idx + 1} de ${items.length}: ${item.alt}`}
              aria-pressed={idx === index}
              className={`relative aspect-video overflow-hidden border-2 ${
                idx === index ? 'border-[var(--accent-editorial)]' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <Image src={item.src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] px-4 py-3">
        <p className="min-w-0 flex-1 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
          {current.caption} — <strong className="font-mono text-[var(--ink)]">{current.credit}</strong>.
        </p>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            aria-label="Imagem anterior"
            onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
            className="grid h-9 w-9 place-items-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Próxima imagem"
            onClick={() => setIndex((i) => (i + 1) % items.length)}
            className="grid h-9 w-9 place-items-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Lightbox acessível */}
      {lightboxOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Lightbox: ${current.alt}`}
            data-lenis-prevent
            className="modal-surface-enter flex w-full max-w-5xl flex-col border-2 border-[var(--ink)] bg-[var(--surface-paper)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-2.5">
              <span className="font-mono text-xs text-[var(--ink-3)]">
                {index + 1} / {items.length} · ←/→ navegar · Esc fechar
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Fechar lightbox"
                className="grid h-9 w-9 place-items-center border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--rule)] px-4 py-3">
              <p className="font-sans text-xs text-[var(--ink-2)]">
                {current.caption} — <strong className="font-mono text-[var(--ink)]">{current.credit}</strong>.
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  aria-label="Imagem anterior"
                  onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
                  className="grid h-9 w-9 place-items-center border border-[var(--rule)] text-[var(--ink)]"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima imagem"
                  onClick={() => setIndex((i) => (i + 1) % items.length)}
                  className="grid h-9 w-9 place-items-center border border-[var(--rule)] text-[var(--ink)]"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>,
            document.body,
          )
        : null}
    </section>
  );
}
