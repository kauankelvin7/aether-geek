'use client';

import React, { useMemo } from 'react';
import { scoreLabel } from '@/lib/format';
import { computeScoreSegments } from '@/lib/review-score';
import { useI18n } from '@/lib/i18n/I18nProvider';

export interface ReviewScoreProps {
  score: number;
  subject?: string;
  platform?: string;
  compact?: boolean;
}

/**
 * ReviewScore Aether DS (P0.1):
 * Nota numérica em fonte pixel + medidor determinístico de 10 segmentos
 * com preenchimento 100% derivado da nota (0 a 10): blocos inteiros + fração proporcional
 * (ex.: 9.5 -> 9 blocos inteiros + 1 meio-bloco 50%).
 * Atributos acessíveis: role="meter", aria-valuenow, aria-valuemin, aria-valuemax, aria-label.
 */
export function ReviewScore({ score, subject, platform, compact = false }: ReviewScoreProps) {
  const { locale, t } = useI18n();
  const breakdown = useMemo(() => computeScoreSegments(score, 10), [score]);

  const formatted = scoreLabel(breakdown.clampedScore, locale);
  const spoken = `${formatted} ${t.article.scoreOutOfTen}`;

  return (
    <div className={compact ? 'py-2' : 'border-y border-[var(--ink)] py-4'}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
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
          <span className="font-mono text-xs uppercase text-[var(--ink-3)]">/ 10</span>
        </p>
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

      <p className="mt-2 font-mono text-xs text-[var(--ink-2)]">{spoken}</p>
    </div>
  );
}
