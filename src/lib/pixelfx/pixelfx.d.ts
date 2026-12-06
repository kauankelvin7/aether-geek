declare module './core/index.js' {
  export interface PixelFrame {
    w: number;
    h: number;
    ox: number;
    oy: number;
    color: Uint32Array;
    light: Float32Array;
  }

  export interface PixelFxInstance {
    update: (dt: number) => void;
    draw: (frame: PixelFrame, layer?: string) => void;
    stop: () => void;
    done: () => boolean;
  }

  export function createFrame(w: number, h: number, ox?: number, oy?: number): PixelFrame;
  export function clearFrame(frame: PixelFrame): void;
  export function composite(
    frame: PixelFrame,
    out: Uint8ClampedArray,
    bg?: number | Uint32Array | null,
    lightK?: number,
  ): void;
  export function createFx(
    mod: { meta: Record<string, unknown>; create: (opts: Record<string, unknown>) => unknown },
    opts?: Record<string, unknown>,
  ): PixelFxInstance;
}

declare module './fx/collect-burst.js' {
  export const meta: Record<string, unknown>;
  export function create(opts: Record<string, unknown>): unknown;
}

declare module './fx/verdict-glint.js' {
  export const verdictGlintMeta: Record<string, unknown>;
  export function createVerdictGlint(opts: Record<string, unknown>): unknown;
  export const achievementBurstMeta: Record<string, unknown>;
  export function createAchievementBurst(opts: Record<string, unknown>): unknown;
}
