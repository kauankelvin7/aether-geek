import { describe, expect, it } from 'vitest';
import { MOTION, PRIMITIVES, SEMANTIC_PALETTE, contrastRatio } from '@/design-system/tokens';
import { clampReviewScore, computeScoreSegments } from '@/lib/review-score';

describe('Design System v2.0 — Tokens semânticos e contraste WCAG 2.2 AA', () => {
  it('usa superfície papel #F9F7F2 no tema claro e curva orgânica < 250ms', () => {
    expect(PRIMITIVES.paperLight).toBe('#F9F7F2');
    expect(SEMANTIC_PALETTE.light.surfacePaper).toBe('#F9F7F2');
    expect(SEMANTIC_PALETTE.light.surfaceGlass).toBe('rgba(249, 247, 242, 0.82)');
    expect(MOTION.easeOrganic).toBe('cubic-bezier(0.22, 1, 0.36, 1)');
    expect(MOTION.durMicroMs).toBeLessThan(250);
  });

  it('mantém contraste >= 4.5:1 sobre papel (#F9F7F2), elevado e modo escuro', () => {
    for (const palette of [SEMANTIC_PALETTE.light, SEMANTIC_PALETTE.dark]) {
      for (const bg of [palette.surfacePaper, palette.surfaceElevated]) {
        expect(contrastRatio(palette.inkPrimary, bg)).toBeGreaterThanOrEqual(12);
        expect(contrastRatio(palette.inkMuted, bg)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(palette.ink3, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(palette.accentEditorial, bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(palette.moss, bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('ReviewScore — Cálculo dinâmico dos 10 segmentos (P0.1)', () => {
  it('renderiza exatamente 9 blocos cheios + 1 meio-bloco (50%) para nota 9.5', () => {
    const result = computeScoreSegments(9.5);
    expect(result.clampedScore).toBe(9.5);
    expect(result.fullSegments).toBe(9);
    expect(result.segments).toHaveLength(10);

    const full = result.segments.filter((s) => s.state === 'full');
    const half = result.segments.filter((s) => s.state === 'half');
    const empty = result.segments.filter((s) => s.state === 'empty');

    expect(full).toHaveLength(9);
    expect(half).toHaveLength(1);
    expect(half[0].index).toBe(10);
    expect(half[0].fillPercent).toBe(50);
    expect(empty).toHaveLength(0);
  });

  it('lida com extremos (0 e 10) e valores fora da faixa ou inválidos', () => {
    expect(computeScoreSegments(0).segments.every((s) => s.state === 'empty')).toBe(true);
    expect(computeScoreSegments(10).segments.every((s) => s.state === 'full')).toBe(true);
    expect(clampReviewScore(-3)).toBe(0);
    expect(clampReviewScore(15)).toBe(10);
    expect(clampReviewScore(Number.NaN)).toBe(0);
  });

  it('suporta frações arbitrárias (ex.: 7.25 e 0.5)', () => {
    const partial = computeScoreSegments(7.25);
    expect(partial.segments.filter((s) => s.state === 'full')).toHaveLength(7);
    expect(partial.segments[7]).toEqual({ index: 8, fillPercent: 25, state: 'partial' });
    expect(partial.segments[8].state).toBe('empty');
    expect(partial.segments[9].state).toBe('empty');

    const lowHalf = computeScoreSegments(0.5);
    expect(lowHalf.segments[0]).toEqual({ index: 1, fillPercent: 50, state: 'half' });
    expect(lowHalf.segments.slice(1).every((s) => s.state === 'empty')).toBe(true);
  });
});
