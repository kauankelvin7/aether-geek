'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { clampReviewScore } from '@/lib/review-score';
import { isMotionReduced } from '@/lib/motion';

export interface ReviewScoreProps {
  score: number;
  subject?: string;
  platform?: string;
  compact?: boolean;
  segments?: number;
}

/**
 * C09 / <Placar> — Placar da Review (Momento Assinatura D):
 * - Nota em Pixelify Sans (`9,5 /10`), conta de 0 até a nota final em passos (steps)
 * - Barra de 20 blocos quadrados CSS (`role="meter"`, `aria-valuenow`, `aria-label`)
 *   que enche em passos ao entrar na viewport (sem canvas / sem PixelBurst).
 * - Em movimento reduzido, exibe o estado final imediatamente.
 */
export function ReviewScore({
  score,
  subject,
  platform,
  compact = false,
  segments = 20,
}: ReviewScoreProps) {
  const clampedScore = useMemo(() => clampReviewScore(score, 10), [score]);
  const targetFilled = useMemo(
    () => Math.round((clampedScore / 10) * segments),
    [clampedScore, segments],
  );
  const percent = Math.round((clampedScore / 10) * 100);

  const rootRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);
  const [displayScore, setDisplayScore] = useState(clampedScore);
  const [filledCount, setFilledCount] = useState(targetFilled);

  useEffect(() => {
    setDisplayScore(clampedScore);
    setFilledCount(targetFilled);
  }, [clampedScore, targetFilled]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || animatedRef.current || isMotionReduced() || typeof IntersectionObserver === 'undefined') {
      return;
    }

    let timerId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();
          let step = 0;
          const totalSteps = 10;
          setDisplayScore(0);
          setFilledCount(0);
          timerId = window.setInterval(() => {
            step += 1;
            const ratio = step / totalSteps;
            setDisplayScore(Number((clampedScore * ratio).toFixed(1)));
            setFilledCount(Math.round(targetFilled * ratio));
            if (step >= totalSteps && timerId) {
              window.clearInterval(timerId);
              timerId = null;
            }
          }, 48);
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timerId) window.clearInterval(timerId);
    };
  }, [clampedScore, targetFilled]);

  const formattedFinal = clampedScore.toFixed(1).replace('.', ',');
  const formattedDisplay = displayScore.toFixed(1).replace('.', ',');
  const ariaLabel = `Nota ${formattedFinal} de 10`;

  return (
    <div ref={rootRef} className={compact ? 'py-2' : 'border-y border-[var(--ink)] py-4'}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-editorial)]">
            {subject ? subject : 'VEREDITO'}
          </p>
          {platform ? (
            <p className="mt-0.5 font-mono text-xs text-[var(--ink-3)]">{platform}</p>
          ) : null}
        </div>

        <div className="inline-flex items-baseline gap-1.5 leading-none">
          <span
            data-review-score-value="true"
            className="font-pixel text-[2.75rem] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] sm:text-[3.25rem]"
          >
            {formattedDisplay}
          </span>
          <span className="font-mono text-sm font-medium text-[var(--ink-3)]">/10</span>
        </div>
      </div>

      {/* Medidor acessível de 20 blocos quadrados CSS */}
      <div
        role="meter"
        aria-label={ariaLabel}
        aria-valuenow={clampedScore}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuetext={`${formattedFinal} de 10 (${percent}%)`}
        className="score-track mt-3.5 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: segments }, (_, index) => {
          const filled = index < filledCount;
          return (
            <span
              key={index}
              aria-hidden="true"
              data-segment-index={index}
              data-segment-state={filled ? 'full' : 'empty'}
              className={`block h-3.5 border border-[var(--ink)] transition-colors duration-[var(--dur-1)] ease-[var(--ease-steps)] ${
                filled ? 'bg-[var(--phosphor)]' : 'bg-[var(--paper)]'
              }`}
            />
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-between font-mono text-xs text-[var(--ink-2)]">
        <span>{ariaLabel}</span>
        <span className="font-semibold text-[var(--ink)]">{percent}%</span>
      </div>
    </div>
  );
}
