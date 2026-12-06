/**
 * Decisão pura do modo de renderização do logo no Masthead (Bloco C).
 * - Mobile (< 768px) ou prefers-reduced-motion: versão vetorial estática leve.
 * - Desktop com asset do Form (public/brand/logo-form.webm): vídeo transparente em loop.
 * - Desktop com WebGL2: ReactDrops Glass Slab Logo com o monograma SVG do Aether Geek.
 * - Sem WebGL2: fallback automático para o SVG vetorial estático.
 */

export type MastheadBrandMode = 'static' | 'form-video' | 'glass-slab';

export const FORM_LOGO_PATHS = {
  video: '/brand/logo-form.webm',
  poster: '/brand/logo-form-poster.webp',
  monogramSvg: '/brand/eter-monogram.svg',
} as const;

export interface MastheadBrandModeInput {
  isDesktop: boolean;
  reducedMotion: boolean;
  hasFormVideo: boolean;
  webglSupported: boolean;
}

export function resolveMastheadBrandMode({
  isDesktop,
  reducedMotion,
  hasFormVideo,
  webglSupported,
}: MastheadBrandModeInput): MastheadBrandMode {
  if (!isDesktop || reducedMotion) return 'static';
  if (hasFormVideo) return 'form-video';
  if (webglSupported) return 'glass-slab';
  return 'static';
}

export function detectWebGL2Support(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { powerPreference: 'low-power' });
    return Boolean(gl);
  } catch {
    return false;
  }
}
