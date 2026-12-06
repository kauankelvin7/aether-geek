import { describe, expect, it } from 'vitest';
import {
  BRAND_PIXEL_PALETTE,
  PIXEL_EFFECT_CONFIGS,
  createPixelEffectSession,
  type PixelEffectName,
} from '@/lib/pixelfx/runner';

describe('Bloco D.1 — Núcleo patch-gg/pixelfx (one-shot, paleta da marca e encerramento limpo)', () => {
  it('usa a paleta customizada do Éter Geek e dimensões compactas (<= 48x48)', () => {
    expect(BRAND_PIXEL_PALETTE).toEqual([
      '#1A1A1A',
      '#8C2D19',
      '#D94E1F',
      '#F28C52',
      '#F9F7F2',
    ]);
    for (const cfg of Object.values(PIXEL_EFFECT_CONFIGS)) {
      expect(cfg.canvasSize).toBeGreaterThanOrEqual(32);
      expect(cfg.canvasSize).toBeLessThanOrEqual(48);
      expect(cfg.durationMs).toBeLessThanOrEqual(500);
    }
  });

  for (const effect of ['collect', 'achievement', 'glint'] as PixelEffectName[]) {
    it(`efeito "${effect}" renderiza pixels visíveis e zera o buffer ao encerrar sem loop infinito`, () => {
      const session = createPixelEffectSession(effect);
      const rgba = new Uint8ClampedArray(session.width * session.height * 4);

      let paintedAnyPixel = false;
      let finished = false;
      let steps = 0;

      while (!finished && steps < 100) {
        finished = session.step(20, rgba);
        steps += 1;
        if (!finished) {
          for (let i = 3; i < rgba.length; i += 4) {
            if (rgba[i] > 0) {
              paintedAnyPixel = true;
              break;
            }
          }
        }
      }

      expect(paintedAnyPixel, `efeito ${effect} deve pintar pixels visíveis`).toBe(true);
      expect(finished, `efeito ${effect} deve encerrar sozinho`).toBe(true);
      expect(steps).toBeLessThan(40);
      // Ao finalizar, o buffer RGBA deve ficar 100% limpo (transparente)
      expect(rgba.every((v) => v === 0)).toBe(true);
    });
  }
});
