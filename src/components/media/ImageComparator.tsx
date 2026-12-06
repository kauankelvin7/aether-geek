'use client';

import Image from 'next/image';
import React, { useRef, useState } from 'react';

export interface ImageComparatorProps {
  before: { src: string; alt: string; label: string };
  after: { src: string; alt: string; label: string };
  caption: string;
  credit: string;
}

/**
 * Bloco Comparador antes/depois acessível por teclado e ponteiro (PROMPT Seção 9.3).
 */
export function ImageComparator({ before, after, caption, credit }: ImageComparatorProps) {
  const [percent, setPercent] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);

  function updateFromPointer(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.round(Math.min(100, Math.max(0, raw))));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPercent((p) => Math.max(0, p - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPercent((p) => Math.min(100, p + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPercent(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPercent(100);
    }
  }

  return (
    <figure className="my-8 border border-[var(--rule)] bg-[var(--paper-sunk)]">
      <div
        ref={trackRef}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromPointer(e.clientX);
        }}
        onPointerDown={(e) => updateFromPointer(e.clientX)}
        className="relative aspect-video w-full select-none overflow-hidden bg-[var(--ink)]"
      >
        {/* Depois (base) */}
        <Image src={after.src} alt={after.alt} fill sizes="(max-width: 900px) 100vw, 760px" className="object-cover" />
        <span className="absolute right-3 top-3 border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--ink)]">
          {after.label}
        </span>

        {/* Antes (clip-path) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
        >
          <Image src={before.src} alt={before.alt} fill sizes="(max-width: 900px) 100vw, 760px" className="object-cover" />
          <span className="absolute left-3 top-3 border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[var(--ink)]">
            {before.label}
          </span>
        </div>

        {/* Divisor + handle acessível */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`Comparar ${before.label} e ${after.label}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          onKeyDown={onKeyDown}
          style={{ left: `${percent}%` }}
          className="absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 cursor-ew-resize bg-[var(--accent-editorial)] focus-visible:outline focus-visible:outline-2"
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-[var(--ink)] bg-[var(--paper)] font-mono text-xs font-bold text-[var(--ink)]">
            ↔
          </span>
        </div>
      </div>

      <figcaption className="border-t border-[var(--rule)] px-4 py-2.5 font-sans text-xs text-[var(--ink-2)]">
        {caption} — <strong className="font-mono text-[var(--ink)]">{credit}</strong>. (Use as setas
        ←/→ para comparar.)
      </figcaption>
    </figure>
  );
}
