/**
 * Aether DS — Tokens em TypeScript (espelho tipado de tokens.css).
 * Direção A: Jornal Puro, Pixel só nos Acentos (v1.0).
 */

export const PRIMITIVES = {
  paperLight: '#F6F2E8',
  paperLightAlt: '#EDE7D8',
  inkLight: '#14141A',
  inkLight2: '#3A3A40',
  inkLight3: '#595962',
  ruleLight: '#B9B3A2',
  emberLight: '#B3361A',
  mossLight: '#1F6B4B',

  paperDark: '#101014',
  paperDarkAlt: '#18181F',
  inkDark: '#EDE8DC',
  inkDark2: '#C9C4B8',
  inkDark3: '#9C978D',
  ruleDark: '#3A3A42',
  emberDark: '#E8683F',
  mossDark: '#5CC999',
} as const;

export const SEMANTIC_PALETTE = {
  light: {
    paper: PRIMITIVES.paperLight,
    paperAlt: PRIMITIVES.paperLightAlt,
    ink: PRIMITIVES.inkLight,
    ink2: PRIMITIVES.inkLight2,
    ink3: PRIMITIVES.inkLight3,
    rule: PRIMITIVES.ruleLight,
    ember: PRIMITIVES.emberLight,
    moss: PRIMITIVES.mossLight,
    onEmber: PRIMITIVES.paperLight,
  },
  dark: {
    paper: PRIMITIVES.paperDark,
    paperAlt: PRIMITIVES.paperDarkAlt,
    ink: PRIMITIVES.inkDark,
    ink2: PRIMITIVES.inkDark2,
    ink3: PRIMITIVES.inkDark3,
    rule: PRIMITIVES.ruleDark,
    ember: PRIMITIVES.emberDark,
    moss: PRIMITIVES.mossDark,
    onEmber: PRIMITIVES.paperDark,
  },
} as const;

export const MOTION = {
  durFastMs: 120,
  durBaseMs: 200,
  durSlowMs: 320,
  durXSlowMs: 560,
  easeOut: 'cubic-bezier(.2,.7,.2,1)',
  easeStep: 'steps(8, end)',
} as const;

export const LAYOUT = {
  baseUnitPx: 4,
  columns: 12,
  containerMaxPx: 1248,
  gutterPx: 24,
  breakpointsPx: {
    sm: 600,
    md: 900,
    lg: 1200,
  },
  pixelSizes: [16, 24, 32, 48, 56] as const,
  maxPixelAccentsPerScreen: 3,
} as const;

export const TYPE_SCALE_PX = [12, 14, 18, 22, 28, 36, 48, 64] as const;

/** Calcula luminância relativa WCAG 2.2 para um hex #RRGGBB. */
export function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Calcula razão de contraste WCAG entre duas cores #RRGGBB. */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
