'use client';

import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { BRAND } from '@/lib/brand';
import { isMotionReduced } from '@/lib/motion';

const TypeGardenCanvas = dynamic(
  () => import('@/components/fx/TypeGardenCanvas').then((m) => m.TypeGardenCanvas),
  { ssr: false },
);

/**
 * C01 — Nameplate composto (Momento Assinatura do Éter Geek):
 * - SSR / mobile (< 768px) / Movimento Reduzido: wordmark puro em Newsreader display caixa-alta (0ms LCP).
 * - Desktop (>= 768px, pointer fine, movimento normal): jardim tipográfico em 2 camadas
 *   (hastes e folhas em `--moss` e rosas em `--accent-editorial` entrelaçadas ao redor de `ÉTER GEEK`),
 *   com inclinação suave ao cursor e borboletas ao clique.
 */
export function MastheadBrand({ compact = false }: { compact?: boolean }) {
  const [gardenActive, setGardenActive] = useState(false);
  const [gardenPainted, setGardenPainted] = useState(false);

  useEffect(() => {
    if (compact) return;

    const evaluate = () => {
      const fineDesktop =
        window.innerWidth >= 768 && !window.matchMedia('(pointer: coarse)').matches;
      const canAnimate = fineDesktop && !isMotionReduced();
      setGardenActive(canAnimate);
      if (!canAnimate) setGardenPainted(false);
    };

    evaluate();
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', evaluate, { passive: true });
    mqMotion.addEventListener('change', evaluate);
    window.addEventListener('aether-motion-change', evaluate);
    return () => {
      window.removeEventListener('resize', evaluate);
      mqMotion.removeEventListener('change', evaluate);
      window.removeEventListener('aether-motion-change', evaluate);
    };
  }, [compact]);

  if (compact) {
    return (
      <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
        {BRAND.name}
      </span>
    );
  }

  return (
    <span className="relative block">
      <span className="sr-only">{BRAND.name}</span>

      {gardenActive ? (
        <span className="block h-[124px] w-[min(740px,88vw)]">
          <TypeGardenCanvas
            text={BRAND.uppercaseName}
            density={0.58}
            seed={19}
            fontHeightRatio={0.48}
            trackingEm={0.09}
            transparentBg
            className="h-full w-full"
            onReady={() => setGardenPainted(true)}
          />
        </span>
      ) : null}

      <span
        aria-hidden="true"
        data-nameplate="true"
        className={`font-display text-[length:var(--text-masthead)] font-bold uppercase leading-[0.98] tracking-[0.1em] text-[var(--ink)] ${
          gardenActive && gardenPainted
            ? 'invisible pointer-events-none absolute inset-0 flex items-center justify-center'
            : gardenActive
              ? 'pointer-events-none absolute inset-0 flex items-center justify-center'
              : 'block'
        }`}
      >
        {BRAND.uppercaseName}
      </span>
    </span>
  );
}
