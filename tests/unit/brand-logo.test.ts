import { describe, expect, it } from 'vitest';
import { FORM_LOGO_PATHS, resolveMastheadBrandMode } from '@/lib/brand-logo';

describe('Bloco C — Resolução de modo do logo no Masthead (Glass Slab / Form / Estático)', () => {
  it('usa sempre SVG vetorial estático em mobile (< 768px) ou sob prefers-reduced-motion', () => {
    expect(
      resolveMastheadBrandMode({
        isDesktop: false,
        reducedMotion: false,
        hasFormVideo: true,
        webglSupported: true,
      }),
    ).toBe('static');

    expect(
      resolveMastheadBrandMode({
        isDesktop: true,
        reducedMotion: true,
        hasFormVideo: true,
        webglSupported: true,
      }),
    ).toBe('static');
  });

  it('prioriza o vídeo transparente do Form quando presente no desktop', () => {
    expect(FORM_LOGO_PATHS.video).toBe('/brand/logo-form.webm');
    expect(
      resolveMastheadBrandMode({
        isDesktop: true,
        reducedMotion: false,
        hasFormVideo: true,
        webglSupported: true,
      }),
    ).toBe('form-video');
  });

  it('usa ReactDrops Glass Slab Logo no desktop com WebGL2 e cai para SVG sem WebGL2', () => {
    expect(
      resolveMastheadBrandMode({
        isDesktop: true,
        reducedMotion: false,
        hasFormVideo: false,
        webglSupported: true,
      }),
    ).toBe('glass-slab');

    expect(
      resolveMastheadBrandMode({
        isDesktop: true,
        reducedMotion: false,
        hasFormVideo: false,
        webglSupported: false,
      }),
    ).toBe('static');
  });
});
