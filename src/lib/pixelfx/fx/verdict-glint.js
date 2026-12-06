// Compact 48x48 one-shot pixel glint & celebration bursts built on patch-gg/pixelfx core (MIT).
import { Lights, Rng, fit, ease, TAU } from '../core/index.js';
import { glint } from './_lib.js';

export const verdictGlintMeta = {
  name: 'Verdict glint',
  size: [48, 48],
  origin: [24, 24],
  duration: 0.45,
  loop: false,
  fps: 30,
  options: {
    palette: ['#1A1A1A', '#8C2D19', '#D94E1F', '#F28C52', '#F9F7F2'],
    seed: 7,
  },
};

export function createVerdictGlint(o) {
  const C = fit(o.palette, 8);
  const R = new Rng(o.seed ?? 7);
  const lights = new Lights();
  lights.add(0, 0, 18, C[5], 0.75, 0.25);

  const sparks = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * TAU + R.range(-0.18, 0.18);
    return {
      a,
      dist: R.range(9, 17),
      size: i % 2 === 0 ? 2 : 1,
      c: i % 3 === 0 ? C[7] : i % 2 === 0 ? C[5] : C[4],
      delay: R.range(0, 0.08),
    };
  });

  let t = 0;
  return {
    update(dt) {
      t += dt;
      lights.update(dt);
    },
    draw(p) {
      const u = Math.min(1, t / 0.45);
      // Cross glint sweep across badge
      const sweepX = -14 + 28 * ease.outCubic(u);
      const sweepAlpha = Math.sin(u * Math.PI);
      if (sweepAlpha > 0.05) {
        glint(p, sweepX, -2, Math.max(1, Math.round(4 * sweepAlpha)), C[7], 0.55 * sweepAlpha);
        glint(p, sweepX - 3, 2, Math.max(1, Math.round(2.5 * sweepAlpha)), C[5], 0.35 * sweepAlpha);
      }

      // Subtle diamond ring pulse
      if (u < 0.7) {
        const ru = u / 0.7;
        const r = 4 + 14 * ease.outCubic(ru);
        p.ring(0, 0, r, 1, ru < 0.4 ? C[6] : C[4], (1 - ru) * 0.9);
      }

      for (const s of sparks) {
        const local = (t - s.delay) / (0.45 - s.delay);
        if (local <= 0 || local >= 1) continue;
        const k = 1 - local;
        const r = s.dist * ease.outCubic(local);
        const x = Math.cos(s.a) * r;
        const y = Math.sin(s.a) * r;
        glint(p, x, y, Math.max(1, Math.round(s.size * k * 1.4)), s.c, 0.35 * k);
      }

      lights.draw(p);
    },
  };
}

export const achievementBurstMeta = {
  name: 'Achievement burst',
  size: [48, 48],
  origin: [24, 28],
  duration: 0.48,
  loop: false,
  fps: 30,
  options: {
    palette: ['#1A1A1A', '#8C2D19', '#D94E1F', '#F28C52', '#F9F7F2'],
    seed: 11,
  },
};

export function createAchievementBurst(o) {
  const C = fit(o.palette, 8);
  const R = new Rng(o.seed ?? 11);
  const bits = Array.from({ length: 14 }, (_, i) => {
    const a = -Math.PI * 0.5 + R.range(-1.15, 1.15);
    const sp = R.range(42, 82);
    return {
      x: R.range(-4, 4),
      y: 0,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      c: i % 4 === 0 ? C[7] : i % 3 === 0 ? C[5] : i % 2 === 0 ? C[4] : C[3],
      size: i % 3 === 0 ? 2 : 1,
      phase: R.range(0, TAU),
    };
  });

  let t = 0;
  return {
    update(dt) {
      t += dt;
      for (const b of bits) {
        b.vx *= Math.max(0, 1 - 3.6 * dt);
        b.vy += 125 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
    },
    draw(p) {
      const u = Math.min(1, t / 0.48);
      if (u < 0.38) {
        const ru = u / 0.38;
        p.ring(0, -2, 3 + 15 * ease.outExpo(ru), 1, C[5], (1 - ru) * 0.95);
      }
      if (u < 0.25) {
        glint(p, 0, -2, Math.round(5 * (1 - u / 0.25)), C[7], 0.6);
      }
      const k = 1 - u;
      for (const b of bits) {
        if (k <= 0.05) continue;
        if (b.size === 2 && Math.sin(t * 28 + b.phase) > -0.3) {
          p.rect(Math.round(b.x), Math.round(b.y), 2, 2, b.c, Math.min(1, k * 1.4));
        } else {
          p.dot(b.x, b.y, b.c, Math.min(1, k * 1.5));
        }
      }
    },
  };
}
