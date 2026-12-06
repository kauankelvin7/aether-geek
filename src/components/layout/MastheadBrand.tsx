'use client';

import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { BrandLogo, Monogram } from '@/design-system/ui/Monogram';
import {
  FORM_LOGO_PATHS,
  detectWebGL2Support,
  resolveMastheadBrandMode,
  type MastheadBrandMode,
} from '@/lib/brand-logo';

const GlassSlabMastheadLogo = dynamic(() => import('./GlassSlabMastheadLogo'), {
  ssr: false,
  loading: () => <Monogram size={48} decorative />,
});

export interface MastheadBrandProps {
  /** Detectado no servidor quando public/brand/logo-form.webm existe. */
  hasFormVideo?: boolean;
  /** Detectado no servidor quando public/brand/logo-form-poster.webp existe. */
  hasFormPoster?: boolean;
  /** Sobrescrita opcional de vídeo transparente do Form (Amir Mushich). */
  formVideoSrc?: string;
  /** Poster estático opcional do vídeo do Form. */
  formPosterSrc?: string;
}

/**
 * Masthead do Éter Geek (Bloco C):
 * - Mobile (< 768px) e reduced-motion: monograma vetorial estático leve + wordmark Newsreader.
 * - Desktop (>= 768px): exibe asset animado do Form (.webm transparente) quando presente;
 *   caso contrário carrega ReactDrops Glass Slab Logo via dynamic(ssr: false) com fallback SVG.
 */
export function MastheadBrand({
  hasFormVideo = false,
  hasFormPoster = false,
  formVideoSrc,
  formPosterSrc,
}: MastheadBrandProps) {
  const [mode, setMode] = useState<MastheadBrandMode>('static');
  const videoSrc = formVideoSrc ?? (hasFormVideo ? FORM_LOGO_PATHS.video : undefined);
  const posterSrc =
    formPosterSrc ?? (hasFormPoster ? FORM_LOGO_PATHS.poster : FORM_LOGO_PATHS.monogramSvg);

  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webglSupported = detectWebGL2Support();

    const sync = () => {
      setMode(
        resolveMastheadBrandMode({
          isDesktop: desktopMq.matches,
          reducedMotion: motionMq.matches,
          hasFormVideo: Boolean(videoSrc),
          webglSupported,
        }),
      );
    };

    sync();
    desktopMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      desktopMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, [videoSrc]);

  return (
    <>
      {/* Desktop (>= 768px) */}
      <span
        data-masthead-brand-mode={mode}
        className="hidden items-center gap-3 text-[var(--ink)] min-[768px]:inline-flex"
      >
        {mode === 'form-video' && videoSrc ? (
          <video
            width={56}
            height={56}
            autoPlay
            muted
            loop
            playsInline
            poster={posterSrc}
            aria-hidden="true"
            className="h-[56px] w-[56px] shrink-0 object-contain"
          >
            <source src={videoSrc} type="video/webm" />
          </video>
        ) : mode === 'glass-slab' ? (
          <GlassSlabMastheadLogo />
        ) : (
          <Monogram size={48} decorative />
        )}
        <span className="font-display text-[var(--text-masthead)] font-semibold leading-none tracking-[-0.025em]">
          Éter Geek
        </span>
      </span>

      {/* Mobile (< 768px): versão vetorial estática compacta */}
      <BrandLogo
        monogramSize={24}
        className="min-[768px]:hidden"
        wordmarkClassName="text-[1.25rem] min-[380px]:text-[1.4rem]"
      />
    </>
  );
}
