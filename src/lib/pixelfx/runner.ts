/**
 * Bridge tipada e determinística para o núcleo patch-gg/pixelfx (MIT, zero dependências).
 * Executa efeitos one-shot (~450ms) em buffer minúsculo (44x44 / 48x48) com paleta da marca
 * e garante encerramento completo do frame ao fim do efeito.
 */

import { clearFrame, composite, createFrame, createFx } from './core/index.js';
import * as collectBurstMod from './fx/collect-burst.js';
import {
  achievementBurstMeta,
  createAchievementBurst,
  createVerdictGlint,
  verdictGlintMeta,
} from './fx/verdict-glint.js';

export type PixelEffectName = 'collect' | 'achievement' | 'glint';

export const BRAND_PIXEL_PALETTE = [
  '#1A1A1A',
  '#8C2D19',
  '#D94E1F',
  '#F28C52',
  '#F9F7F2',
] as const;

export interface PixelBurstConfig {
  effect: PixelEffectName;
  canvasSize: number;
  durationMs: number;
  origin: [number, number];
  timeScale: number;
}

export const PIXEL_EFFECT_CONFIGS: Record<PixelEffectName, PixelBurstConfig> = {
  collect: {
    effect: 'collect',
    canvasSize: 48,
    durationMs: 460,
    // collect-burst desenha em torno de CY=-30; top-left (-24, -54) centraliza em (24, 24)
    origin: [-24, -54],
    timeScale: 2.2,
  },
  achievement: {
    effect: 'achievement',
    canvasSize: 48,
    durationMs: 480,
    // top-left (-24, -30) coloca a origem (0, -2) em (24, 28)
    origin: [-24, -30],
    timeScale: 1,
  },
  glint: {
    effect: 'glint',
    canvasSize: 48,
    durationMs: 450,
    // top-left (-24, -24) centraliza (0, 0) em (24, 24)
    origin: [-24, -24],
    timeScale: 1,
  },
};

export interface PixelEffectSession {
  width: number;
  height: number;
  durationMs: number;
  /** Avança o efeito em dtMs e grava os pixels RGBA no buffer fornecido. Retorna true se finalizou. */
  step: (dtMs: number, outRgba: Uint8ClampedArray) => boolean;
}

export function createPixelEffectSession(
  effect: PixelEffectName,
  palette: readonly string[] = BRAND_PIXEL_PALETTE,
  seed?: number,
): PixelEffectSession {
  const cfg = PIXEL_EFFECT_CONFIGS[effect];
  const frame = createFrame(cfg.canvasSize, cfg.canvasSize, cfg.origin[0], cfg.origin[1]);

  const fxModule =
    effect === 'collect'
      ? { meta: collectBurstMod.meta, create: collectBurstMod.create }
      : effect === 'achievement'
        ? { meta: achievementBurstMeta, create: createAchievementBurst }
        : { meta: verdictGlintMeta, create: createVerdictGlint };

  const instance = createFx(fxModule, {
    palette: [...palette],
    seed: seed ?? (effect === 'collect' ? 3 : effect === 'achievement' ? 11 : 7),
  });

  let elapsedMs = 0;

  return {
    width: cfg.canvasSize,
    height: cfg.canvasSize,
    durationMs: cfg.durationMs,
    step(dtMs: number, outRgba: Uint8ClampedArray): boolean {
      const safeDt = Math.max(0, Math.min(dtMs, 50));
      elapsedMs += safeDt;
      if (elapsedMs >= cfg.durationMs) {
        outRgba.fill(0);
        return true;
      }
      clearFrame(frame);
      instance.update((safeDt / 1000) * cfg.timeScale);
      instance.draw(frame);
      composite(frame, outRgba, null);
      return false;
    },
  };
}
