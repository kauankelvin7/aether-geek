'use client';

import React, { useEffect, useState } from 'react';
import { useLenis } from './SmoothScroll';

const SEGMENTS = 20;

/**
 * Momento Assinatura E — Barra de leitura em 20 blocos fixa no topo da matéria:
 * Preenche em passos discretos (0..20) sincronizada ao scroll / Lenis. CLS = 0.
 */
export function ReadingProgress() {
  const lenis = useLenis();
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    let ticking = false;

    const compute = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setFilled(Math.round(pct * SEGMENTS));
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(compute);
        ticking = true;
      }
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (lenis) lenis.on('scroll', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (lenis) lenis.off('scroll', onScroll);
    };
  }, [lenis]);

  return (
    <div
      role="progressbar"
      aria-label="Progresso de leitura da matéria"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((filled / SEGMENTS) * 100)}
      data-reading-blocks="20"
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] grid h-[4px] gap-[2px] bg-[var(--paper)]/90 px-[2px]"
      style={{ gridTemplateColumns: `repeat(${SEGMENTS}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: SEGMENTS }, (_, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className={`block h-full transition-colors duration-[var(--dur-1)] ${
            idx < filled ? 'bg-[var(--phosphor)]' : 'bg-[var(--rule)]/45'
          }`}
        />
      ))}
    </div>
  );
}
