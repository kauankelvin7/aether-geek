'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { scoreLabel } from '@/lib/format';
import { computeScoreSegments } from '@/lib/review-score';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { PixelBurst } from '../fx/PixelBurst';

export interface ReviewScoreProps {
  score: number;
  subject?: string;
  platform?: string;
  compact?: boolean;
}

/**
 * ReviewScore Éter Geek (P0.1 / Bloco B / Bloco D.1):
 * - Nota em Geist Mono com numerais tabulares (9,5 / 10)
 * - Medidor determinístico de 10 segmentos (9 cheios + 1 meio-bloco 50% para 9.5)
 * - Micro-glint pixelado via patch-gg/pixelfx no selo da nota ao entrar na viewport (1x) ou no hover
 */
export function ReviewScore({ score, subject, platform, compact = false }: ReviewScoreProps) {
  const { locale, t } = useI18n();
  const breakdown = useMemo(() => computeScoreSegments(score, 10), [score]);
  const badgeRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef(false);
  const [glintTrigger, setGlintTrigger] = useState(0);

  useEffect(() => {
    const el = badgeRef.current;
    if (!el || seenRef.current || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !seenRef.current) {
          seenRef.current = true;
          setGlintTrigger((n) => n + 1);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const formatted = scoreLabel(breakdown.clampedScore, locale);
  const spoken = `${formatted} ${t.article.scoreOutOfTen}`;

  return (
    <div className={compact ? 'py-2' : 'border-y border-[var(--ink)] py-4'}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
            {subject ? subject : t.article.verdictTitle}
          </p>
          {platform ? (
            <p className="mt-0.5 font-mono text-xs text-[var(--ink-3)]">{platform}</p>
          ) : null}
        </div>

        <div
          ref={badgeRef}
          onMouseEnter={() => setGlintTrigger((n) => n + 1)}
          className="relative inline-flex items-baseline gap-1.5 leading-none"
        >
          <PixelBurst effect="glint" trigger={glintTrigger} displaySize={64} />
          <span className="font-mono text-[2.25rem] font-semibold leading-none tracking-[-0.03em] text-[var(--ink)] tabular-nums">
            {formatted}
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--ink-3)] tabular-nums">
            / 10
          </span>
        </div>
      </div>

      {/* Medidor acessível de 10 segmentos (100% dinâmico a partir do valor numérico) */}
      <div
        role="meter"
        aria-label={`${t.article.verdictTitle}: ${spoken}`}
        aria-valuenow={breakdown.clampedScore}
        aria-valuemin={0}
        aria-valuemax={10}
        aria-valuetext={spoken}
        className="score-track mt-3 grid grid-cols-10 gap-1"
      >
        {breakdown.segments.map((segment) => (
          <span
            key={segment.index}
            aria-hidden="true"
            data-segment-index={segment.index}
            data-segment-state={segment.state}
            data-segment-fill={segment.fillPercent}
            className="relative block h-3 overflow-hidden border border-[var(--ink)] bg-[var(--surface-paper)]"
          >
            {segment.fillPercent > 0 ? (
              <span
                className="block h-full bg-[var(--accent-editorial)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-organic)]"
                style={{ width: `${segment.fillPercent}%` }}
              />
            ) : null}
          </span>
        ))}
      </div>

      <p className="mt-2 font-mono text-xs text-[var(--ink-2)] tabular-nums">{spoken}</p>
    </div>
  );
}
