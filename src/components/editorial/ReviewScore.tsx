'use client';

import React, { useEffect, useRef, useState } from 'react';
import { scoreLabel } from '@/lib/format';
import { useI18n } from '@/lib/i18n/I18nProvider';

export interface ReviewScoreProps {
  score: number;
  subject?: string;
  platform?: string;
  compact?: boolean;
}

/**
 * ReviewScore Aether DS (Seção 5.5 / 7.1 item 3):
 * Nota numérica em fonte pixel + medidor de 10 segmentos com
 * role="meter", aria-valuenow, aria-valuemin, aria-valuemax e texto "9,5 de 10".
 * Anima segmento a segmento ao entrar na viewport (uma única vez); estático em reduced-motion.
 */
export function ReviewScore({ score, subject, platform, compact = false }: ReviewScoreProps) {
  const { locale, t } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  const fullSegments = Math.floor(score);
  const hasHalf = score - fullSegments >= 0.4;
  const targetFilled = Math.min(10, fullSegments + (hasHalf ? 1 : 0));

  const [visibleSteps, setVisibleSteps] = useState<number>(targetFilled);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || animatedRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setVisibleSteps(targetFilled);
      animatedRef.current = true;
      return;
    }

    let timer: number | undefined;
    setVisibleSteps(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();
          let step = 0;
          timer = window.setInterval(() => {
            step += 1;
            setVisibleSteps(step);
            if (step >= targetFilled && timer !== undefined) {
              window.clearInterval(timer);
            }
          }, 60); // 10 segmentos × 60ms = 600ms (Seção 7.1 item 3)
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [targetFilled]);

  const formatted = scoreLabel(score, locale);
  const spoken = `${formatted} ${t.article.scoreOutOfTen}`;

  return (
    <div ref={rootRef} className={compact ? 'py-2' : 'border-y border-[var(--ink)] py-4'}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
            {subject ? subject : t.article.verdictTitle}
          </p>
          {platform ? (
            <p className="mt-0.5 font-mono text-xs text-[var(--ink-3)]">{platform}</p>
          ) : null}
        </div>

        <p className="flex items-baseline gap-1.5 leading-none">
          <span className="font-pixel text-[2.25rem] font-bold leading-none text-[var(--ink)]">
            {formatted}
          </span>
          <span className="font-mono text-xs uppercase text-[var(--ink-3)]">
            / 10
          </span>
        </p>
      </div>

      {/* Medidor acessível de 10 segmentos (nunca depende só da cor) */}
      <div
        role="meter"
        aria-label={t.article.verdictTitle}
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuetext={spoken}
        className="score-track mt-3 grid grid-cols-10 gap-1"
      >
        {Array.from({ length: 10 }).map((_, idx) => {
          const stepIndex = idx + 1;
          const isFilled = stepIndex <= Math.min(visibleSteps, fullSegments);
          const isHalfSegment =
            hasHalf && stepIndex === fullSegments + 1 && visibleSteps >= stepIndex;
          return (
            <span
              key={idx}
              aria-hidden="true"
              className="relative block h-3 border border-[var(--ink)] bg-[var(--paper)]"
            >
              {isFilled ? (
                <span className="block h-full w-full bg-[var(--ember)]" />
              ) : isHalfSegment ? (
                <span className="block h-full w-1/2 bg-[var(--ember)]" />
              ) : null}
            </span>
          );
        })}
      </div>

      <p className="mt-2 font-mono text-xs text-[var(--ink-2)]">
        {spoken}
      </p>
    </div>
  );
}
