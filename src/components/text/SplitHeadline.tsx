'use client';

import React, { useEffect, useRef } from 'react';
import { isMotionReduced } from '@/lib/motion';

export interface SplitHeadlineProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  id?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * SplitHeadline (GSAP v3 + ScrollTrigger + SplitText):
 * Revelação tipográfica por máscara de palavras (`mask: 'words'`), simulando
 * linotipos subindo na prensa (`yPercent: 100 -> 0` em `steps(6)`).
 * Nunca altera `opacity` (mantém contraste 100% íntegro para WCAG 2.2 AA) e
 * reverte o DOM para HTML limpo ao concluir.
 */
export function SplitHeadline({
  as: Tag = 'h2',
  id,
  children,
  className = '',
}: SplitHeadlineProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || isMotionReduced()) return;
    if (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches) return;

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    void (async () => {
      try {
        const { gsap, ScrollTrigger, SplitText } = await import('@/lib/gsap');
        if (cancelled || !el || isMotionReduced()) return;

        const split = SplitText.create(el, { type: 'words', mask: 'words' });
        const tween = gsap.fromTo(
          split.words,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.34,
            stagger: 0.028,
            ease: 'steps(6)',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
            onComplete: () => {
              if (!cancelled) split.revert();
            },
          },
        );

        cleanupFn = () => {
          tween.scrollTrigger?.kill();
          tween.kill();
          split.revert();
        };
      } catch {
        // Fallback estático silencioso
      }
    })();

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  }, []);

  return (
    <Tag ref={ref as React.RefObject<never>} id={id} className={className}>
      {children}
    </Tag>
  );
}
