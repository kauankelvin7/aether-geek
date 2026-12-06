/**
 * Cálculo puro e determinístico dos 10 segmentos do medidor de nota (VERDICT / ReviewScore).
 * Garante que uma nota decimal (ex.: 9.5) preencha exatamente 9 blocos inteiros + 1 meio-bloco (50%).
 */

export type ScoreSegmentState = 'full' | 'half' | 'partial' | 'empty';

export interface ScoreSegment {
  index: number;
  fillPercent: number;
  state: ScoreSegmentState;
}

export interface ScoreBreakdown {
  clampedScore: number;
  fullSegments: number;
  fraction: number;
  segments: ScoreSegment[];
}

export function clampReviewScore(score: number, max = 10): number {
  if (!Number.isFinite(score)) return 0;
  return Math.min(max, Math.max(0, score));
}

export function computeScoreSegments(score: number, totalSegments = 10): ScoreBreakdown {
  const clampedScore = clampReviewScore(score, totalSegments);
  const fullSegments = Math.floor(clampedScore);
  const rawFraction = Number((clampedScore - fullSegments).toFixed(4));

  const segments: ScoreSegment[] = Array.from({ length: totalSegments }, (_, idx) => {
    if (idx < fullSegments) {
      return { index: idx + 1, fillPercent: 100, state: 'full' };
    }
    if (idx === fullSegments && rawFraction > 0) {
      const pct = Math.min(100, Math.max(1, Math.round(rawFraction * 100)));
      if (pct >= 98) {
        return { index: idx + 1, fillPercent: 100, state: 'full' };
      }
      const state: ScoreSegmentState = pct >= 45 && pct <= 55 ? 'half' : 'partial';
      return { index: idx + 1, fillPercent: pct, state };
    }
    return { index: idx + 1, fillPercent: 0, state: 'empty' };
  });

  return {
    clampedScore,
    fullSegments,
    fraction: rawFraction,
    segments,
  };
}
