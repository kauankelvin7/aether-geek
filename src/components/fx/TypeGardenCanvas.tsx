'use client';

import React, { useEffect, useRef, useState } from 'react';
import { isMotionReduced } from '@/lib/motion';

export interface TypeGardenCanvasProps {
  /** Texto inicial cultivado no jardim (ex.: "ÉTER GEEK" ou "404"). */
  text: string;
  /** Permite digitar, cortar com Espaço, murchar com Backspace e limpar com Enter. */
  interactive?: boolean;
  /** Densidade botânica (0.45 = contida para masthead, 1.0 = jardim completo). */
  density?: number;
  /** Semente determinística para manter composição equilibrada. */
  seed?: number;
  /** Proporção da altura do canvas dedicada ao corpo tipográfico. */
  fontHeightRatio?: number;
  /** Espaçamento adicional entre letras em fração do tamanho da fonte. */
  trackingEm?: number;
  /** Se verdadeiro, não pinta retângulo de fundo (usa o papel editorial abaixo). */
  transparentBg?: boolean;
  /** Altura CSS do contêiner quando usado como bloco autônomo. */
  className?: string;
  /** Callback disparado no primeiro frame pintado no canvas. */
  onReady?: () => void;
}

interface PaletteColors {
  bg: string;
  red: string;
  blue: string;
  line: string;
  text: string;
  vein: string;
}

interface WeaveSeg {
  u0: number;
  u1: number;
  layer: number;
}

interface ThornSpec {
  u: number;
  s: number;
}

type GardenEl =
  | {
      t: 'stem';
      id: number;
      pts: [number, number][];
      segs: WeaveSeg[];
      d0: number;
      dur: number;
      w: number;
      thorns: ThornSpec[];
    }
  | {
      t: 'leaf';
      id: number;
      x: number;
      y: number;
      a: number;
      L: number;
      bend: number;
      layer: number;
      d0: number;
    }
  | {
      t: 'rose';
      species: 'rose' | 'lily' | 'pixel';
      id: number;
      x: number;
      y: number;
      R: number;
      rot: number;
      ph1: number;
      ph2: number;
      turns: number;
      layer: number;
      d0: number;
    };

interface GardenLetter {
  ch: string;
  id: number;
  birth: number;
  tb: number;
  ws: number;
  wi: number;
  prev: GardenLetter | null;
  els: GardenEl[];
  endEls?: GardenEl[] | null;
  tend?: Extract<GardenEl, { t: 'stem' }>[];
  cut?: number | null;
  dead?: number | null;
  tx?: number;
  ty?: number;
  tw?: number;
  x?: number;
  y?: number;
  line?: number;
  lean?: [number, number];
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  st: 'fly' | 'sit' | 'wander' | 'leave';
  pid: number | null;
  hx: number;
  hy: number;
  ex?: number;
  ey?: number;
  t0: number;
  ph: number;
  sz: number;
  seed: number;
  ang: number;
  open?: number;
}

interface Perch {
  id: number;
  x: number;
  y: number;
  R: number;
}

function readThemePalette(): PaletteColors {
  if (typeof window === 'undefined') {
    return {
      bg: '#f9f7f2',
      red: '#b3361a',
      blue: '#1f6b4b',
      line: '#f7cdc0',
      text: '#14141a',
      vein: '#f9f7f2',
    };
  }
  const cs = window.getComputedStyle(document.documentElement);
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  const bg = get('--paper', isDark ? '#101014' : '#f9f7f2');
  return {
    bg,
    red: get('--accent-editorial', isDark ? '#e8683f' : '#b3361a'),
    blue: get('--moss', isDark ? '#5cc999' : '#1f6b4b'),
    line: isDark ? '#ffd5c7' : '#f7cdc0',
    text: get('--ink', isDark ? '#ede8dc' : '#14141a'),
    vein: bg,
  };
}

/**
 * Motor botânico tipográfico (inspirado em Type Garden, adaptado aos tokens do Éter Geek):
 * - Hastes e folhas em `--moss`, rosas em `--accent-editorial` (brasa), letras em `--ink`.
 * - Entrelaçamento em 2 camadas (atrás e à frente do glifo) preservando legibilidade.
 * - Pausa automaticamente fora da viewport (IntersectionObserver) e desliga sob Movimento Reduzido.
 */
export function TypeGardenCanvas({
  text,
  interactive = false,
  density = 0.65,
  seed = 42,
  fontHeightRatio = 0.44,
  trackingEm = 0.08,
  transparentBg = true,
  className = '',
  onReady,
}: TypeGardenCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const [reduced, setReduced] = useState(true);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const syncMotion = () => setReduced(isMotionReduced());
    syncMotion();
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', syncMotion);
    window.addEventListener('aether-motion-change', syncMotion);
    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('aether-motion-change', syncMotion);
    };
  }, []);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let Sd = 0;
    let St = 0;
    let cx = 0;
    let cy = 0;
    let ctxTarget = 0;
    let ctyTarget = 0;
    let uid = 1;
    let lastKey = 0;
    let lt = performance.now();
    let flLast = lt;
    const t0 = lt;
    let inView = true;
    let readyFired = false;
    let raf = 0;

    let mx: number | null = null;
    let my = 0;
    let palette = readThemePalette();
    let fontSpec = 'Georgia, serif';

    const widthCache: Record<string, number> = {};
    const fa: Record<number, [number, number]> = {};
    let flies: Butterfly[] = [];
    let perch: Perch[] = [];
    let letters: GardenLetter[] = [];

    const resolveFontFamily = () => {
      const fam = window.getComputedStyle(wrap).fontFamily;
      fontSpec = fam || 'Georgia, serif';
      for (const k of Object.keys(widthCache)) delete widthCache[k];
    };
    resolveFontFamily();

    // ---- Funções matemáticas e curvas ----
    const h = (n: number) => {
      const x = Math.sin(n) * 43758.5453;
      return x - Math.floor(x);
    };
    const spr = (t: number, k = 7, w = 16) => (t <= 0 ? 0 : 1 - Math.exp(-t * k) * Math.cos(t * w));
    const eo = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
    const rng = (s0: number) => {
      let s = s0 | 0;
      return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    let rand = rng(seed * 7919 + 17);

    const bez = (
      a: [number, number],
      b: [number, number],
      c: [number, number],
      d: [number, number],
      n: number,
    ): [number, number][] => {
      const P: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const u = 1 - t;
        P.push([
          u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
          u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
        ]);
      }
      return P;
    };

    const at = (P: [number, number][], u: number): [[number, number], number] => {
      const n = P.length;
      const i = Math.min(n - 2, Math.max(1, Math.round(u * (n - 1))));
      return [P[i], Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0])];
    };

    const jit = (id: number, f: number, amp: number): [number, number, number] => {
      if (!amp) return [0, 0, 0];
      return [
        (h(id * 1.37 + f * 7.13) * 2 - 1) * amp,
        (h(id * 2.71 + f * 3.11) * 2 - 1) * amp,
        (h(id * 5.3 + f * 1.7) * 2 - 1) * 0.035,
      ];
    };

    const drawSmoothPath = (ctx: CanvasRenderingContext2D, p: [number, number][], closed: boolean) => {
      const n = p.length;
      if (n < 2) return;
      const mid = (a: [number, number], b: [number, number]): [number, number] => [
        (a[0] + b[0]) / 2,
        (a[1] + b[1]) / 2,
      ];
      if (closed) {
        const s = mid(p[n - 1], p[0]);
        ctx.moveTo(s[0], s[1]);
        for (let i = 0; i < n; i++) {
          const q = mid(p[i], p[(i + 1) % n]);
          ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]);
        }
        ctx.closePath();
      } else {
        ctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < n - 1; i++) {
          const q = mid(p[i], p[i + 1]);
          ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]);
        }
        ctx.lineTo(p[n - 1][0], p[n - 1][1]);
      }
    };

    const B = {
      fill: (p: [number, number][], col: string) => {
        g.beginPath();
        drawSmoothPath(g, p, true);
        g.fillStyle = col;
        g.fill();
      },
      stroke: (p: [number, number][], col: string, w: number) => {
        g.beginPath();
        drawSmoothPath(g, p, false);
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.stroke();
      },
      rect: (x: number, y: number, w: number, hRect: number, col: string) => {
        g.fillStyle = col;
        g.fillRect(x, y, w, hRect);
      },
      text: (ch: string, x: number, y: number, S: number, col: string) => {
        g.font = `700 ${S}px ${fontSpec}`;
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillStyle = col;
        g.fillText(ch, x, y);
      },
    };

    const vine = (
      base: [number, number],
      dir: number,
      len: number,
      amp: number,
      waves: number,
      ph: number,
      bend: number,
      n = 36,
    ): [number, number][] => {
      const P: [number, number][] = [[base[0], base[1]]];
      const step = len / n;
      let x = base[0];
      let y = base[1];
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        const a = dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, u * 3);
        x += Math.cos(a) * step;
        y += Math.sin(a) * step;
        P.push([x, y]);
      }
      return P;
    };

    const curl = (P: [number, number][], sign: number, rad: number) => {
      const n = P.length;
      const e = P[n - 1];
      const a = Math.atan2(e[1] - P[n - 2][1], e[0] - P[n - 2][0]);
      const c: [number, number] = [e[0] - Math.sin(a) * sign * rad, e[1] + Math.cos(a) * sign * rad];
      const a0 = Math.atan2(e[1] - c[1], e[0] - c[0]);
      for (let i = 1; i <= 14; i++) {
        const u = i / 14;
        const t = a0 + sign * u * Math.PI * 1.6;
        const rr = rad * (1 - 0.5 * u);
        P.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr]);
      }
      return P;
    };

    const weave = (r: () => number, startLayer: number): WeaveSeg[] => {
      const cuts: number[] = [];
      const nc = 1 + Math.floor(r() * 3);
      for (let i = 0; i < nc; i++) cuts.push(0.15 + r() * 0.7);
      cuts.sort((a, b) => a - b);
      const segs: WeaveSeg[] = [];
      let u0 = 0;
      let layer = startLayer;
      for (const c of cuts) {
        if (c <= u0) continue;
        segs.push({ u0, u1: c, layer });
        if (r() < 0.3) {
          const gap = 0.02 + r() * 0.03;
          u0 = Math.min(0.98, c + gap);
        } else {
          u0 = c;
        }
        layer = 1 - layer;
      }
      segs.push({ u0, u1: 1, layer });
      return segs;
    };

    const layerAt = (segs: WeaveSeg[], u: number) => {
      for (const s of segs) if (u >= s.u0 && u <= s.u1) return s.layer;
      return segs[segs.length - 1].layer;
    };

    const mw = (ch: string) => {
      if (widthCache[ch] != null) return widthCache[ch];
      g.font = `700 100px ${fontSpec}`;
      let w = g.measureText(ch).width / 100 + trackingEm;
      if (ch === ' ') w *= 1.35;
      widthCache[ch] = w;
      return w;
    };

    const wordParams = (ws: number) => {
      const r = rng(ws * 7 + 13);
      return {
        roseP: 0.32 + r() * 0.28,
        leafy: (0.6 + r() * 0.75) * density,
        dens: density,
        lean: (r() - 0.5) * 0.5,
        big: 0.8 + r() * 0.35,
        curvy: 0.75 + r() * 0.5,
        bridgeP: Math.min(0.9, (0.42 + r() * 0.32) * density),
        w: 0.5,
      };
    };

    const grow = (
      r: () => number,
      E: GardenEl[],
      nid: () => number,
      p: ReturnType<typeof wordParams>,
      o: {
        base?: [number, number];
        pts?: [number, number][];
        dir?: number;
        len: number;
        d0: number;
        tip?: string | null;
        depth?: number;
        layer0?: number;
      },
    ) => {
      const tip = o.tip || (r() < p.roseP ? 'rose' : r() < 0.45 ? 'fan' : r() < 0.6 ? 'leaf' : 'curl');
      let P =
        o.pts ||
        vine(
          o.base || [0, 0],
          o.dir || -Math.PI / 2,
          o.len,
          (0.32 + r() * 0.4) * p.curvy,
          1 + r() * 1.5,
          r() * 6.28,
          (r() - 0.5) * 1.1,
          36,
        );
      if (tip === 'curl') P = curl(P, r() < 0.5 ? -1 : 1, 0.05 + r() * 0.045);
      const segs = weave(r, o.layer0 != null ? o.layer0 : r() < 0.5 ? 0 : 1);
      const dur = Math.max(300, (o.len || 0.7) * 580);
      const thorns: ThornSpec[] = [];
      const nt = Math.floor(r() * 2.2);
      for (let i = 0; i < nt; i++) thorns.push({ u: 0.18 + r() * 0.62, s: r() < 0.5 ? -1 : 1 });
      E.push({ t: 'stem', id: nid(), pts: P, segs, d0: o.d0, dur, w: o.depth ? 0.82 : 1, thorns });

      const nl = Math.floor(r() * 2.6 * p.leafy);
      let sd = r() < 0.5 ? -1 : 1;
      for (let i = 0; i < nl; i++) {
        const u = 0.25 + r() * 0.6;
        const [q, a] = at(P, u);
        sd = -sd;
        E.push({
          t: 'leaf',
          id: nid(),
          x: q[0],
          y: q[1],
          a: a + sd * (0.55 + r() * 0.45),
          L: (0.13 + r() * 0.18) * (o.depth ? 0.8 : 1),
          bend: (r() - 0.5) * 1.1,
          layer: layerAt(segs, u),
          d0: o.d0 + dur * u,
        });
      }

      const [tp, ta] = at(P, 1);
      const td = o.d0 + dur * 0.8;
      const tl = layerAt(segs, 1);
      if (tip === 'rose') {
        const R = (0.12 + r() * 0.13) * p.big * (o.depth ? 0.75 : 1);
        const over = tp[1] > -0.78 && tp[1] < 0.05 && Math.abs(tp[0]) < p.w * 0.55;
        const layer = over ? 0 : r() < 0.55 ? 1 : tl;
        const sv = r();
        const species: 'rose' | 'lily' | 'pixel' = sv < 0.56 ? 'rose' : sv < 0.82 ? 'lily' : 'pixel';
        E.push({
          t: 'rose',
          species,
          id: nid(),
          x: tp[0],
          y: tp[1],
          R,
          rot: (r() - 0.5) * 1.0,
          ph1: r() * 6.28,
          ph2: r() * 6.28,
          turns: 1.7 + r() * 0.9,
          layer,
          d0: td,
        });
      } else if (tip === 'fan') {
        const spread = 0.6 + r() * 0.3;
        for (let j = 0; j < 2; j++) {
          E.push({
            t: 'leaf',
            id: nid(),
            x: tp[0],
            y: tp[1],
            a: ta + (j - 0.5) * spread,
            L: 0.18 + r() * 0.16,
            bend: (j - 0.5) * 0.8,
            layer: tl,
            d0: td + j * 60,
          });
        }
      } else if (tip === 'leaf') {
        E.push({
          t: 'leaf',
          id: nid(),
          x: tp[0],
          y: tp[1],
          a: ta + (r() - 0.5) * 0.3,
          L: 0.15 + r() * 0.14,
          bend: r() - 0.5,
          layer: tl,
          d0: td,
        });
      }

      if (!o.depth && r() < 0.26 * density) {
        const u = 0.35 + r() * 0.35;
        const [q, a] = at(P, u);
        grow(r, E, nid, p, {
          base: q,
          dir: a + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4),
          len: (o.len || 0.7) * (0.35 + r() * 0.2),
          d0: o.d0 + dur * u,
          depth: 1,
          layer0: layerAt(segs, u),
        });
      }
    };

    const gen = (l: GardenLetter) => {
      const r = rng((l.ws ^ Math.imul(l.wi + 1, 2654435761)) + Math.floor(rand() * 1e6));
      const p = wordParams(l.ws);
      const E: GardenEl[] = [];
      let k0 = 0;
      const nid = () => l.id * 100 + k0++;
      const w = mw(l.ch);
      const inX = () => (r() - 0.5) * w * 0.68;
      p.w = w;

      const nUp = 1 + (r() < 0.4 * p.dens ? 1 : 0);
      for (let i = 0; i < nUp; i++) {
        grow(r, E, nid, p, {
          base: [inX(), -0.15 - r() * 0.3],
          dir: -Math.PI / 2 + p.lean * 0.5 + (r() - 0.5) * 0.65,
          len: (0.48 + r() * 0.36) * (0.85 + 0.15 * density),
          d0: 40 + i * 120,
          tip: l.wi === 0 && i === 0 ? 'rose' : null,
        });
      }
      if (r() < 0.32 * p.dens) {
        grow(r, E, nid, p, {
          base: [inX(), -0.08 - r() * 0.25],
          dir: Math.PI / 2 + (r() - 0.5) * 0.8,
          len: 0.26 + r() * 0.22,
          d0: 150,
        });
      }
      if (l.prev && r() < p.bridgeP) {
        const px = -(mw(l.prev.ch) + w) / 2;
        const a: [number, number] = [inX(), -0.08 - r() * 0.48];
        const b: [number, number] = [px + (r() - 0.5) * 0.22, -0.08 - r() * 0.48];
        const bulge = (r() < 0.6 ? -1 : 1) * (0.34 + r() * 0.32);
        const dx = b[0] - a[0];
        let P = bez(a, [a[0] + dx * 0.15, a[1] + bulge], [b[0] - dx * 0.15, b[1] + bulge * 0.9], b, 36);
        if (r() < 0.45) P = P.slice(0, Math.floor(P.length * (0.7 + r() * 0.2)));
        grow(r, E, nid, p, {
          pts: P,
          len: Math.abs(dx) + Math.abs(bulge),
          d0: 85,
          tip: r() < 0.5 ? 'curl' : r() < 0.5 ? 'leaf' : 'rose',
        });
      }
      if (l.wi === 0 && r() < 0.75) {
        grow(r, E, nid, p, {
          base: [-w * 0.28, -0.18 - r() * 0.35],
          dir: Math.PI + (r() - 0.5) * 1.1,
          len: 0.34 + r() * 0.24,
          d0: 110,
          tip: 'curl',
        });
      }
      l.els = E;
      l.endEls = null;
      const T: GardenEl[] = [];
      const tr = rng(l.id * 977 + Math.floor(rand() * 1e6));
      grow(tr, T, () => l.id * 100 + 90 + T.length, p, {
        base: [w * 0.24, -0.12 - tr() * 0.38],
        dir: (tr() - 0.5) * 1.3,
        len: 0.36 + tr() * 0.2,
        d0: 0,
        tip: 'curl',
        depth: 1,
      });
      l.tend = T.filter((e): e is Extract<GardenEl, { t: 'stem' }> => e.t === 'stem').slice(0, 1);
    };

    const genEnd = (l: GardenLetter, rel: number) => {
      const r = rng(l.ws + l.wi * 31 + Math.floor(rand() * 1e6));
      const p = wordParams(l.ws);
      const E: GardenEl[] = [];
      let k0 = 50;
      const nid = () => l.id * 100 + k0++;
      const w = mw(l.ch);
      const n = 1 + Math.floor(r() * 2);
      p.w = w;
      for (let i = 0; i < n; i++) {
        const dir = -Math.PI / 2 + 0.55 + (i - (n - 1) / 2) * 0.85 + (r() - 0.5) * 0.35;
        grow(r, E, nid, p, {
          base: [(r() - 0.2) * w * 0.55, -0.15 - r() * 0.4],
          dir,
          len: 0.34 + r() * 0.35,
          d0: rel + 40 + i * 85,
          depth: 1,
          tip: i === 0 || r() < 0.5 ? 'rose' : 'fan',
        });
      }
      l.endEls = E;
    };

    const layout = (snap = false) => {
      if (!W || !H) return;
      const A = letters.filter((l) => !l.dead);
      const maxW = W * 0.88;
      const S0 = H * fontHeightRatio;
      const ws = A.map((l) => mw(l.ch));
      let e = A.length;
      while (e > 0 && A[e - 1].ch === ' ') e--;
      let unit = 0;
      for (let k = 0; k < e; k++) unit += ws[k];
      const S = unit > 0 ? Math.min(S0, maxW / unit) : S0;
      const totalW = unit * S;
      let x = W / 2 - totalW / 2;
      const baselineY = H * 0.72;
      A.forEach((l, i) => {
        const w = ws[i] * S;
        l.tx = x + w / 2;
        l.ty = baselineY;
        l.tw = w;
        if (l.x == null || snap) {
          l.x = l.tx;
          l.y = l.ty;
        }
        x += w;
      });
      const last = A[A.length - 1];
      St = S;
      ctxTarget = last ? (last.tx ?? W / 2) + (last.tw ?? 0) / 2 + 0.08 * S : W / 2;
      ctyTarget = last ? (last.ty ?? baselineY) - 0.33 * S : baselineY - 0.33 * S;
      if (snap || !Sd) {
        Sd = S;
        cx = ctxTarget;
        cy = ctyTarget;
      }
    };

    const addChar = (ch: string, now: number) => {
      const A = letters.filter((l) => !l.dead);
      const last = A[A.length - 1];
      if (ch === ' ') {
        if (last && last.ch !== ' ') {
          last.cut = now;
          genEnd(last, Math.max(30, now - last.birth));
        }
        letters.push({ ch: ' ', id: uid++, birth: now, tb: now, ws: 0, wi: 0, prev: null, els: [] });
        layout();
        return;
      }
      const same = last && last.ch !== ' ';
      const l: GardenLetter = {
        ch,
        id: uid++,
        birth: now,
        tb: now,
        ws: same ? last.ws : Math.floor(rand() * 1e9),
        wi: same ? last.wi + 1 : 0,
        prev: same ? last : null,
        els: [],
      };
      gen(l);
      letters.push(l);
      layout();
    };

    const witherLast = (now: number) => {
      const A = letters.filter((l) => !l.dead);
      const last = A[A.length - 1];
      if (!last) return;
      last.dead = now;
      const pv = A[A.length - 2];
      if (pv && pv.ch !== ' ') {
        pv.cut = null;
        pv.endEls = null;
        pv.tb = now;
      }
      layout();
    };

    // Semeia texto inicial com leve cadência orgânica
    const seedInitialText = () => {
      letters = [];
      uid = 1;
      rand = rng(seed * 7919 + 17);
      const now = performance.now();
      Array.from(text).forEach((ch, idx) => {
        addChar(ch, now + idx * 55);
      });
      if (!interactive) {
        rand = Math.random;
      }
      layout(true);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      W = r.width;
      H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      layout(true);
    };

    const spawnFly = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      if (flies.length >= 4) {
        const old = flies.find((f) => f.st !== 'leave');
        if (old) {
          old.st = 'leave';
          old.pid = null;
          old.ex = old.x < W / 2 ? -60 : W + 60;
          old.ey = -40;
        }
      }
      const taken = new Set(flies.filter((f) => f.st !== 'leave').map((f) => f.pid));
      let best: Perch | null = null;
      let bd = 1e9;
      for (const p of perch) {
        if (taken.has(p.id)) continue;
        const d = Math.hypot(p.x - lx, p.y - ly);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      const fromLeft = lx < W / 2;
      const sz = Math.max(8, Sd * 0.11);
      flies.push({
        x: fromLeft ? -28 : W + 28,
        y: Math.max(12, Math.min(H - 12, ly + (Math.random() - 0.5) * H * 0.35)),
        vx: 0,
        vy: 0,
        st: best ? 'fly' : 'wander',
        pid: best ? best.id : null,
        hx: lx,
        hy: ly,
        t0: performance.now(),
        ph: Math.random() * 6,
        sz,
        seed: Math.random() * 100,
        ang: 0,
      });
    };

    const strokeRange = (P: [number, number][], a: number, b: number, col: string, w: number) => {
      const n = P.length - 1;
      const ia = a * n;
      const ib = b * n;
      const lerp = (t: number): [number, number] => {
        const i = Math.min(n - 1, Math.max(0, Math.floor(t)));
        const f = t - i;
        return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];
      };
      const pts: [number, number][] = [lerp(ia)];
      for (let i = Math.floor(ia) + 1; i < ib; i++) pts.push(P[i]);
      pts.push(lerp(ib));
      if (pts.length >= 2) B.stroke(pts, col, w);
    };

    const drawLeaf = (bx: number, by: number, a: number, L: number, bend: number) => {
      if (L < 0.5) return;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = -sa;
      const py = ca;
      const ax = (u: number): [number, number] => {
        const b = Math.sin(Math.PI * u) * bend * 0.15 * L;
        return [bx + ca * u * L + px * b, by + sa * u * L + py * b];
      };
      const hw = (u: number) => L * 0.18 * Math.sin(Math.PI * Math.pow(u, 0.8));
      const N = 12;
      const s1: [number, number][] = [];
      const s2: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const c = ax(u);
        const w = hw(u);
        s1.push([c[0] + px * w, c[1] + py * w]);
        s2.push([c[0] - px * w, c[1] - py * w]);
      }
      const tip = ax(1);
      const base = ax(0);
      B.fill([base, ...s1.slice(1, N), tip, tip, ...s2.slice(1, N).reverse(), base], palette.blue);
      if (L > 6) {
        const v: [number, number][] = [];
        for (let i = 0; i <= 8; i++) v.push(ax(0.08 + (0.72 * i) / 8));
        B.stroke(v, palette.vein, Math.max(0.8, L * 0.03));
      }
    };

    const faceTurn = (id: number, x: number, y: number): [number, number] => {
      let wx = 0;
      let wy = 0;
      if (mx != null) {
        const dx = mx - x;
        const dy = my - y;
        const d = Math.hypot(dx, dy);
        const reach = 260;
        if (d < reach && d > 0.001) {
          const w = 1 - d / reach;
          const s = w * w * (3 - 2 * w) * Math.min(1, d / 40);
          wx = (dx / d) * s;
          wy = (dy / d) * s;
        }
      }
      const c = fa[id] || [0, 0];
      c[0] += (wx - c[0]) * 0.09;
      c[1] += (wy - c[1]) * 0.09;
      fa[id] = c;
      return c;
    };

    const drawBloom = (
      rcx: number,
      rcy: number,
      R: number,
      rot: number,
      e: { species: 'rose' | 'lily' | 'pixel'; ph1: number; ph2: number; turns: number },
      age: number,
      tl: [number, number] | null,
    ) => {
      if (e.species === 'pixel') {
        const sc = Math.min(1, eo(age / 340));
        if (sc <= 0.1 || R < 3) return;
        const grid = ['0011100', '0111110', '1112111', '1122211', '1112111', '0111110', '0011100'];
        const cell = Math.max(2, Math.round((R * 1.9 * sc) / 7));
        const ox = Math.round(rcx + (tl ? tl[0] * R * 0.15 : 0) - (7 * cell) / 2);
        const oy = Math.round(rcy + (tl ? tl[1] * R * 0.15 : 0) - (7 * cell) / 2);
        for (let r = 0; r < 7; r++) {
          for (let c = 0; c < 7; c++) {
            const ch = grid[r][c];
            if (ch === '0') continue;
            B.rect(ox + c * cell, oy + r * cell, cell, cell, ch === '2' ? palette.line : palette.red);
          }
        }
        return;
      }
      if (e.species === 'lily') {
        const sc = spr(age / 1000, 7, 13);
        if (sc <= 0.02 || R < 3) return;
        const offX = tl ? tl[0] * R * 0.18 : 0;
        const offY = tl ? tl[1] * R * 0.18 : 0;
        const lw = Math.max(0.8, R * 0.045);
        for (let i = 0; i < 5; i++) {
          const ang = rot + (i / 5) * Math.PI * 2 + e.ph1 * 0.3;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const px = -sa;
          const py = ca;
          const L = R * 1.15 * sc;
          const Wp = R * 0.32 * sc;
          const pts: [number, number][] = [];
          for (let k = 0; k <= 10; k++) {
            const u = k / 10;
            const w = Wp * Math.sin(Math.PI * Math.pow(u, 0.72));
            pts.push([rcx + offX + ca * u * L + px * w, rcy + offY + sa * u * L + py * w]);
          }
          for (let k = 10; k >= 0; k--) {
            const u = k / 10;
            const w = Wp * Math.sin(Math.PI * Math.pow(u, 0.72));
            pts.push([rcx + offX + ca * u * L - px * w, rcy + offY + sa * u * L - py * w]);
          }
          B.fill(pts, palette.red);
          if (R >= 9) {
            B.stroke(
              [
                [rcx + offX, rcy + offY],
                [rcx + offX + ca * L * 0.75, rcy + offY + sa * L * 0.75],
              ],
              palette.line,
              lw * 0.85,
            );
          }
        }
        return;
      }
      drawRose(rcx, rcy, R, rot, e, age, tl);
    };

    const drawRose = (
      rcx: number,
      rcy: number,
      R: number,
      rot: number,
      e: { ph1: number; ph2: number; turns: number },
      age: number,
      tl: [number, number] | null,
    ) => {
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const tm = tl ? Math.hypot(tl[0], tl[1]) : 0;
      const ux = tm && tl ? tl[0] / tm : 0;
      const uy = tm && tl ? tl[1] / tm : 0;
      const sq = -0.28 * tm;
      const T = (x: number, y: number, z = 0): [number, number] => {
        let dx = x * cr - y * sr;
        let dy = x * sr + y * cr;
        if (tm && tl) {
          const k = (dx * ux + dy * uy) * sq;
          dx += k * ux + tl[0] * R * z;
          dy += k * uy + tl[1] * R * z;
        }
        return [rcx + dx, rcy + dy];
      };
      const P: [number, number, number, number, number, number, number][] = [
        [0, -0.36, 0.56, 0.54, 0, 0, 0],
        [-0.5, -0.06, 0.6, 0.6, -0.35, 0, 0],
        [0.52, -0.06, 0.6, 0.6, 0.35, 0, 0],
        [-0.42, 0.3, 0.62, 0.48, 0.2, 0.12, 1],
        [0.47, 0.3, 0.62, 0.48, -0.2, 0.12, 1],
        [0.05, 0.42, 0.56, 0.38, 0, 0.14, 0],
      ];
      const ax0 = 0;
      const ay0 = 0.5;
      const lw = Math.max(0.8, R * 0.045);
      const st = 85;
      P.forEach((q, i) => {
        const s = spr((age - i * st) / 1000, 8, 14);
        if (s <= 0.001) return;
        const open = (1 - Math.min(1, s)) * (q[0] < 0 ? 0.5 : -0.5);
        const ang = q[4] + open;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const pt = (th: number) => {
          const rr = 1 + 0.08 * Math.sin(3 * th + e.ph1 + i) + 0.04 * Math.sin(5 * th + e.ph2);
          const lx = Math.cos(th) * q[2] * rr;
          const ly = Math.sin(th) * q[3] * rr;
          const px = q[0] + lx * ca - ly * sa;
          const py = q[1] + lx * sa + ly * ca;
          return T((ax0 + (px - ax0) * s) * R, (ay0 + (py - ay0) * s) * R, q[5]);
        };
        const pts: [number, number][] = [];
        for (let k = 0; k < 24; k++) pts.push(pt((k / 24) * Math.PI * 2));
        B.fill(pts, palette.red);
        if (q[6] && R >= 10 && s > 0.4) {
          const arc: [number, number][] = [];
          for (let k = 0; k <= 12; k++) arc.push(pt(Math.PI * (1.18 + (0.64 * k) / 12)));
          strokeRange(arc, 0, Math.min(1, (s - 0.4) / 0.5), palette.line, lw * 0.8);
        }
      });
      const fr = eo((age - P.length * st - 80) / 520);
      if (fr > 0 && R > 3) {
        const sp: [number, number][] = [];
        const turns = R < 18 ? Math.min(e.turns, 1.3) : e.turns * 0.85;
        for (let i = 0; i <= 56; i++) {
          const u = i / 56;
          const th = e.ph1 + u * turns * Math.PI * 2;
          const rr = R * (0.08 + 0.57 * u);
          sp.push(T(Math.cos(th) * rr * 1.05, Math.sin(th) * rr * 0.72 - 0.12 * R, 0.34 - 0.24 * u));
        }
        strokeRange(sp, 0, fr, palette.line, lw);
      }
    };

    const drawButterfly = (bx: number, by: number, s: number, ang: number, o: number) => {
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const T = (px: number, py: number): [number, number] => [
        bx + (px * ca - py * sa) * s,
        by + (px * sa + py * ca) * s,
      ];
      const wing = (wcx: number, wcy: number, rx: number, ry: number, a: number, side: number) => {
        const pts: [number, number][] = [];
        const c = Math.cos(a);
        const sn = Math.sin(a);
        for (let k = 0; k < 20; k++) {
          const th = (k / 20) * Math.PI * 2;
          const r = 1 + 0.08 * Math.sin(th * 3);
          const lx = Math.cos(th) * rx * r;
          const ly = Math.sin(th) * ry * r;
          pts.push(T(side * (wcx + lx * c - ly * sn) * (0.12 + 0.88 * o), wcy + lx * sn + ly * c));
        }
        return pts;
      };
      for (const sd of [-1, 1]) {
        B.fill(wing(0.46, 0.28, 0.36, 0.3, 0.5, sd), palette.text);
        B.fill(wing(0.55, -0.32, 0.55, 0.36, -0.55, sd), palette.text);
        if (o > 0.35) B.fill(wing(0.66, -0.4, 0.13, 0.11, 0, sd), palette.red);
      }
      const body: [number, number][] = [];
      for (let k = 0; k < 14; k++) {
        const th = (k / 14) * Math.PI * 2;
        body.push(T(Math.cos(th) * 0.08, Math.sin(th) * 0.48));
      }
      B.fill(body, palette.blue);
    };

    const stepFlies = (now: number) => {
      const dt = Math.min(48, now - flLast);
      flLast = now;
      const byId: Record<number, Perch> = {};
      for (const p of perch) byId[p.id] = p;
      flies = flies.filter((f) => {
        const t = (now - f.t0) / 1000;
        let tx = f.hx;
        let ty = f.hy;
        if (f.st === 'sit' || f.st === 'fly') {
          const p = f.pid != null ? byId[f.pid] : undefined;
          if (!p) {
            f.st = 'leave';
            f.pid = null;
            f.ex = f.x < W / 2 ? -60 : W + 60;
            f.ey = -40;
          } else {
            tx = p.x + p.R * 0.05;
            ty = p.y - p.R * 0.55;
          }
        }
        if (f.st === 'wander') {
          tx = f.hx + Math.sin(t * 1.3 + f.seed) * 55;
          ty = f.hy + Math.sin(t * 2.1 + f.seed) * 30;
          if (t > 3.2) {
            f.st = 'leave';
            f.ex = f.x < W / 2 ? -60 : W + 60;
            f.ey = -40;
          }
        }
        if (f.st === 'leave') {
          tx = f.ex ?? -60;
          ty = f.ey ?? -40;
        }
        if (f.st === 'sit') {
          f.x += (tx - f.x) * 0.35;
          f.y += (ty - f.y) * 0.35;
          f.ang *= 0.85;
          f.ph += dt * 0.004;
          const burst = Math.sin((now / 1000) * 0.9 + f.seed) > 0.75;
          f.open = burst ? 0.2 + 0.8 * Math.abs(Math.cos((now / 1000) * 9 + f.seed)) : 0.25 + 0.15 * Math.sin(f.ph);
        } else {
          const dx = tx - f.x;
          const dy = ty - f.y;
          const d = Math.hypot(dx, dy) || 1;
          const sp = f.st === 'leave' ? 0.42 : Math.min(0.32, 0.06 + d * 0.0016);
          const flut = Math.sin(t * 7 + f.seed) * 0.12;
          const wob = Math.cos(t * 4.3 + f.seed) * 0.1;
          f.vx += (((dx / d) * sp + wob - f.vx) * 0.06 * dt) / 16;
          f.vy += (((dy / d) * sp + flut - f.vy) * 0.06 * dt) / 16;
          f.x += f.vx * dt;
          f.y += f.vy * dt + Math.sin(t * 13 + f.seed) * 0.5;
          f.ang += (Math.max(-0.5, Math.min(0.5, f.vx * 1.4)) - f.ang) * 0.1;
          f.open = Math.abs(Math.cos(t * 17 + f.seed));
          if (f.st === 'fly' && d < 5) {
            f.st = 'sit';
            f.ph = 0;
          }
          if (f.st === 'leave' && (f.x < -50 || f.x > W + 50 || f.y < -50)) return false;
        }
        drawButterfly(f.x, f.y, f.sz, f.ang, f.open ?? 0.5);
        return true;
      });
    };

    const wpt = (l: GardenLetter, x: number, y: number, S: number, now: number): [number, number] => {
      const ly = l.y ?? 0;
      const t = (now - l.birth) / 1000;
      if (t > 0 && t < 2.4) {
        const hh = Math.max(0, (ly - y) / S);
        const dmp = Math.exp(-t * 3.2);
        const dir = l.id % 2 ? 1 : -1;
        x += S * 0.06 * hh * dmp * Math.sin(t * 11) * dir;
        y += S * 0.03 * hh * dmp * Math.sin(t * 11 + 1.2);
      }
      if (l.lean) {
        const hh = Math.min(2.2, Math.max(0, (ly - y) / S));
        const f = hh * hh * 0.5 + hh * 0.5;
        x += l.lean[0] * S * 0.09 * f;
        y += l.lean[1] * S * 0.045 * f;
      }
      return [x, y];
    };

    const frame = () => {
      if (!inView) {
        raf = 0;
        return;
      }
      raf = window.requestAnimationFrame(frame);
      const now = performance.now();
      const dt = Math.min(64, now - lt);
      lt = now;
      if (!W || !H) return;

      const k = 1 - Math.exp(-dt / 80);
      Sd += (St - Sd) * k;
      cx += (ctxTarget - cx) * k;
      cy += (ctyTarget - cy) * k;
      for (const l of letters) {
        if (!l.dead && l.tx != null && l.ty != null) {
          l.x = (l.x ?? l.tx) + (l.tx - (l.x ?? l.tx)) * k;
          l.y = (l.y ?? l.ty) + (l.ty - (l.y ?? l.ty)) * k;
        }
      }
      letters = letters.filter((l) => !(l.dead && now - l.dead > 280));

      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!transparentBg) {
        g.fillStyle = palette.bg;
        g.fillRect(0, 0, W, H);
      }

      const S = Sd;
      if (S <= 1) return;
      const act = letters.filter((l) => !l.dead);
      perch = [];

      for (const l of letters) {
        let tx = 0;
        let ty = 0;
        if (!l.dead && l.ch !== ' ' && mx != null && l.x != null && l.y != null) {
          const dx = mx - l.x;
          const dy = my - (l.y - S * 0.6);
          const d = Math.hypot(dx, dy);
          const reach = Math.max(220, S * 3.2);
          if (d < reach && d > 1) {
            const w = 1 - d / reach;
            const s = w * w * (3 - 2 * w);
            tx = (dx / d) * s;
            ty = (dy / d) * s;
          }
        }
        const c = l.lean || (l.lean = [0, 0]);
        c[0] += (tx - c[0]) * 0.07;
        c[1] += (ty - c[1]) * 0.07;
      }

      const f = Math.floor(now / 130);
      const amp = Math.max(0.5, S * 0.008);
      const kd = (l: GardenLetter) => (l.dead ? 1 - eo((now - l.dead) / 260) : 1);

      const drawLayer = (layer: number) => {
        for (const l of letters) {
          if (l.ch === ' ' || !l.els || l.x == null || l.y == null) continue;
          const age = now - l.birth;
          const kk = kd(l);
          const lx = l.x;
          const ly = l.y;

          const drawStem = (e: Extract<GardenEl, { t: 'stem' }>, frOverride?: number) => {
            const fr = frOverride != null ? frOverride : eo((age - e.d0) / e.dur) * kk;
            if (fr <= 0) return;
            const j = jit(e.id, f, amp);
            const P = e.pts.map((p) => wpt(l, lx + p[0] * S + j[0], ly + p[1] * S + j[1], S, now));
            for (const sg of e.segs) {
              if (sg.layer !== layer) continue;
              const b = Math.min(sg.u1, fr);
              if (b <= sg.u0) continue;
              strokeRange(P, sg.u0, b, palette.blue, S * 0.022 * (e.w || 1));
            }
            for (const th of e.thorns) {
              if (fr > th.u && layerAt(e.segs, th.u) === layer) {
                const [pt, ang] = at(P, th.u);
                const d = ang + th.s * 2.3;
                const tL = S * 0.042;
                B.stroke([pt, [pt[0] + Math.cos(d) * tL, pt[1] + Math.sin(d) * tL]], palette.blue, S * 0.02);
              }
            }
          };

          const drawItem = (e: GardenEl) => {
            if (e.t === 'stem') {
              drawStem(e);
              return;
            }
            if (e.layer !== layer) return;
            const j = jit(e.id, f, amp);
            const p = wpt(l, lx + e.x * S + j[0], ly + e.y * S + j[1], S, now);
            if (e.t === 'leaf') {
              const sc = spr((age - e.d0) / 1000, 7, 15) * kk;
              if (sc > 0) drawLeaf(p[0], p[1], e.a + j[2], e.L * S * sc, e.bend);
            } else {
              const a = age - e.d0;
              if (a < 0 || kk <= 0.001) return;
              const tl = faceTurn(e.id, p[0], p[1]);
              if (!l.dead && a > 700) perch.push({ id: e.id, x: p[0], y: p[1], R: e.R * S * kk });
              drawBloom(p[0], p[1], e.R * S * kk, e.rot + j[2] + tl[0] * 0.22, e, a, tl);
            }
          };

          l.els.forEach(drawItem);
          l.endEls?.forEach(drawItem);

          const idx = act.indexOf(l);
          const nx = idx >= 0 ? act[idx + 1] : null;
          if (l.tend && (l.dead || !nx || nx.ch === ' ')) {
            let fr = eo((now - l.tb - 150) / 450);
            if (l.cut != null) fr *= 1 - eo((now - l.cut) / 150) * Math.min(0.85, 20 / (0.6 * S));
            for (const te of l.tend) drawStem(te, fr * kk);
          }
        }
      };

      drawLayer(0);
      for (const l of letters) {
        if (l.ch !== ' ' && !l.dead && l.x != null && l.y != null) {
          B.text(l.ch, l.x, l.y, S, palette.text);
        }
      }
      drawLayer(1);
      stepFlies(now);

      if (interactive && focused) {
        const on = now - lastKey < 500 || Math.floor(now / 530) % 2 === 0;
        const hf = eo((now - t0) / 600);
        if (on && hf > 0) {
          const chH = 0.78 * S * hf;
          const chW = Math.max(2, S * 0.03);
          B.rect(cx - chW / 2, cy - chH / 2, chW, chH, palette.red);
        }
      }

      if (!readyFired) {
        readyFired = true;
        onReadyRef.current?.();
      }
    };

    const startLoop = () => {
      if (!raf && inView) {
        lt = performance.now();
        flLast = lt;
        raf = window.requestAnimationFrame(frame);
      }
    };

    resize();
    seedInitialText();
    startLoop();

    if (document.fonts) {
      document.fonts.ready
        .then(() => {
          resolveFontFamily();
          layout(true);
        })
        .catch(() => {});
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      mx = null;
    };
    const onPointerDown = (e: PointerEvent) => {
      spawnFly(e.clientX, e.clientY);
      if (interactive) inputRef.current?.focus({ preventScroll: true });
    };

    const SENT = '\u200b';
    let iv = SENT;
    if (inputRef.current) inputRef.current.value = SENT;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!interactive) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const now = performance.now();
      lastKey = now;
      if (e.key === 'Backspace') {
        e.preventDefault();
        witherLast(now);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        letters = [];
        layout();
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        addChar(e.key, now);
      }
    };

    const onInput = (e: Event) => {
      if (!interactive) return;
      const el = e.target as HTMLInputElement;
      const cur = el.value;
      if (cur === iv) return;
      let p = 0;
      while (p < iv.length && p < cur.length && iv[p] === cur[p]) p++;
      let dels = iv.length - p;
      if (p === 0 && iv[0] === SENT && iv.length > 1) dels -= 1;
      const now = performance.now();
      lastKey = now;
      for (let i = 0; i < dels; i++) witherLast(now);
      for (const ch of cur.slice(p)) {
        if (ch === SENT) continue;
        if (ch.charCodeAt(0) === 10) {
          letters = [];
          layout();
        } else {
          addChar(ch, now);
        }
      }
      el.value = SENT;
      iv = SENT;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = !!entry?.isIntersecting;
        if (inView) startLoop();
      },
      { threshold: 0.01 },
    );
    io.observe(wrap);

    const mo = new MutationObserver(() => {
      palette = readThemePalette();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    const inp = inputRef.current;
    inp?.addEventListener('keydown', onKeyDown);
    inp?.addEventListener('input', onInput);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      inp?.removeEventListener('keydown', onKeyDown);
      inp?.removeEventListener('input', onInput);
    };
  }, [reduced, text, interactive, density, seed, fontHeightRatio, trackingEm, transparentBg]);

  return (
    <div
      ref={wrapRef}
      data-type-garden="true"
      className={`relative select-none font-display ${interactive ? 'cursor-text' : ''} ${className}`}
    >
      {reduced ? (
        <div className="flex h-full items-center justify-center text-center font-display text-[length:var(--text-h1)] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
          {text}
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-full w-full"
        />
      )}

      {interactive && !reduced ? (
        <input
          ref={inputRef}
          type="text"
          aria-label="Digite para cultivar letras e rosas no jardim tipográfico"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="pointer-events-none fixed left-0 top-0 h-px w-px border-0 bg-transparent p-0 opacity-0"
        />
      ) : null}
    </div>
  );
}
