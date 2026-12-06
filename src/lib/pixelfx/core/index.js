// Lean pixelfx core barrel (MIT, zero dependencies) — adapted from patch-gg/pixelfx.
export * from './math.js';
export * from './color.js';
export * from './particles.js';
export * from './shapes.js';
export {
  Particles,
  Bits,
  Lights,
  Blazes,
  P,
  PF,
  B,
  GRAVITY,
  FIRE_RAMP,
  SMOKE_RAMP,
  sparkle,
  flare,
  band,
  crystal,
} from './sim.js';
export { Painter } from './painter.js';
export { FONTS, textWidth } from './font.js';
export { createFrame, clearFrame, createFx, composite, painterFor, resolveOptions } from './fx.js';
