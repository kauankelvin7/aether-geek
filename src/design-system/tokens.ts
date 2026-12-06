/**
 * Aether DS — Tokens em TypeScript (espelho tipado de tokens.css).
 * Direção A v2.0: Jornal Puro (#F9F7F2) + Camada Funcional Apple HIG.
 */

export const PRIMITIVES = {
  paperLight: '#F9F7F2',
  paperLightAlt: '#EFECE4',
  inkLight: '#14141A',
  inkLight2: '#3A3A40',
  inkLight3: '#595962',
  ruleLight: '#B9B3A2',
  hairlineLight: 'rgba(0, 0, 0, 0.08)',
  glassLight: 'rgba(249, 247, 242, 0.82)',
  emberLight: '#B3361A',
  mossLight: '#1F6B4B',

  paperDark: '#101014',
  paperDarkAlt: '#18181F',
  inkDark: '#EDE8DC',
  inkDark2: '#C9C4B8',
  inkDark3: '#9C978D',
  ruleDark: '#3A3A42',
  hairlineDark: 'rgba(255, 255, 255, 0.12)',
  glassDark: 'rgba(16, 16, 20, 0.82)',
  emberDark: '#E8683F',
  mossDark: '#5CC999',
} as const;

export const SEMANTIC_PALETTE = {
  light: {
    paper: PRIMITIVES.paperLight,
    paperAlt: PRIMITIVES.paperLightAlt,
    surfacePaper: PRIMITIVES.paperLight,
    surfaceElevated: PRIMITIVES.paperLightAlt,
    surfaceGlass: PRIMITIVES.glassLight,
    ink: PRIMITIVES.inkLight,
    inkPrimary: PRIMITIVES.inkLight,
    ink2: PRIMITIVES.inkLight2,
    inkMuted: PRIMITIVES.inkLight2,
    ink3: PRIMITIVES.inkLight3,
    rule: PRIMITIVES.ruleLight,
    ruleHairline: PRIMITIVES.hairlineLight,
    ember: PRIMITIVES.emberLight,
    accentEditorial: PRIMITIVES.emberLight,
    moss: PRIMITIVES.mossLight,
    onEmber: PRIMITIVES.paperLight,
  },
  dark: {
    paper: PRIMITIVES.paperDark,
    paperAlt: PRIMITIVES.paperDarkAlt,
    surfacePaper: PRIMITIVES.paperDark,
    surfaceElevated: PRIMITIVES.paperDarkAlt,
    surfaceGlass: PRIMITIVES.glassDark,
    ink: PRIMITIVES.inkDark,
    inkPrimary: PRIMITIVES.inkDark,
    ink2: PRIMITIVES.inkDark2,
    inkMuted: PRIMITIVES.inkDark2,
    ink3: PRIMITIVES.inkDark3,
    rule: PRIMITIVES.ruleDark,
    ruleHairline: PRIMITIVES.hairlineDark,
    ember: PRIMITIVES.emberDark,
    accentEditorial: PRIMITIVES.emberDark,
    moss: PRIMITIVES.mossDark,
    onEmber: PRIMITIVES.paperDark,
  },
} as const;

export const MOTION = {
  durFastMs: 120,
  durBaseMs: 200,
  durMicroMs: 220,
  durSlowMs: 320,
  durXSlowMs: 560,
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeOrganic: 'cubic-bezier(0.22, 1, 0.36, 1)',
  easeStep: 'steps(8, end)',
} as const;

export const LAYOUT = {
  baseUnitPx: 4,
  columns: 12,
  containerMaxPx: 1248,
  gutterPx: 24,
  minTouchTargetPx: 44,
  breakpointsPx: {
    sm: 600,
    tablet: 768,
    md: 900,
    lg: 1200,
    xl: 1280,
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
