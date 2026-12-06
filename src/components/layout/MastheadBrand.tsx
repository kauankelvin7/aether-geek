'use client';

import React, { useEffect, useRef } from 'react';
import { BRAND } from '@/lib/brand';
import { isMotionReduced } from '@/lib/motion';

const SESSION_KEY = 'aether-nameplate-seen';

/**
 * C01 — Nameplate composto (Momento Assinatura A):
 * Wordmark em serifa display grande (Newsreader, caixa-alta, tracking aberto).
 * Entra como composição em chumbo (GSAP SplitText em steps) APENAS na 1ª visita
 * da sessão em desktop (>= 768px) e nunca bloqueia LCP ou leitores de tela.
 */
export function MastheadBrand({ compact = false }: { compact?: boolean }) {
  const titleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (compact || isMotionReduced()) return;
    if (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches) return;
    const el = titleRef.current;
    if (!el) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return;
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      return;
    }

    let reverted = false;
    let splitInstance: { revert: () => void; chars: Element[] } | null = null;

    void (async () => {
      try {
        const [{ gsap }, { SplitText }] = await Promise.all([
          import('gsap'),
          import('gsap/SplitText'),
        ]);
        gsap.registerPlugin(SplitText);
        if (reverted || !el || isMotionReduced()) return;
        splitInstance = SplitText.create(el, { type: 'chars', mask: 'chars' });
        gsap.fromTo(
          splitInstance.chars,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.28,
            stagger: 0.016,
            ease: 'steps(6)',
            clearProps: 'transform,opacity',
            onComplete: () => {
              if (!reverted) splitInstance?.revert();
            },
          },
        );
      } catch {
        // Fallback estático silencioso
      }
    })();

    return () => {
      reverted = true;
      splitInstance?.revert();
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
    <span className="block">
      <span className="sr-only">{BRAND.name}</span>
      <span
        ref={titleRef}
        aria-hidden="true"
        data-nameplate="true"
        className="block font-display text-[length:var(--text-masthead)] font-bold uppercase leading-[0.98] tracking-[0.1em] text-[var(--ink)]"
      >
        {BRAND.uppercaseName}
      </span>
    </span>
  );
}
