import React from 'react';
import type { EditoriaSlug } from '@/lib/editorias';

export interface PixelIcon16Props extends React.SVGProps<SVGSVGElement> {
  size?: number;
  title?: string;
}

/**
 * Conjunto próprio de ícones pixel 16×16 para as 5 editorias (PROMPT Seção 5.5).
 * SVG puro com shape-rendering="crispEdges" e currentColor.
 */
function Pixel16({
  size = 16,
  title,
  className = '',
  children,
  ...rest
}: PixelIcon16Props & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      className={`inline-block shrink-0 ${className}`}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** Games — controle retrô 16×16 */
export function PixelGamesIcon(props: PixelIcon16Props) {
  return (
    <Pixel16 {...props}>
      <rect x="2" y="4" width="12" height="1" />
      <rect x="1" y="5" width="1" height="6" />
      <rect x="14" y="5" width="1" height="6" />
      <rect x="2" y="11" width="3" height="1" />
      <rect x="5" y="10" width="6" height="1" />
      <rect x="11" y="11" width="3" height="1" />
      {/* D-pad */}
      <rect x="4" y="6" width="1" height="3" />
      <rect x="3" y="7" width="3" height="1" />
      {/* Botões A/B */}
      <rect x="10" y="7" width="1" height="1" />
      <rect x="12" y="6" width="1" height="1" />
    </Pixel16>
  );
}

/** Cinema — claquete 16×16 */
export function PixelCinemaIcon(props: PixelIcon16Props) {
  return (
    <Pixel16 {...props}>
      <rect x="2" y="3" width="12" height="2" />
      <rect x="4" y="3" width="2" height="2" fill="var(--surface-paper)" />
      <rect x="9" y="3" width="2" height="2" fill="var(--surface-paper)" />
      <rect x="2" y="6" width="12" height="1" />
      <rect x="2" y="6" width="1" height="7" />
      <rect x="13" y="6" width="1" height="7" />
      <rect x="2" y="12" width="12" height="1" />
      <rect x="6" y="8" width="1" height="3" />
      <rect x="7" y="9" width="2" height="1" />
    </Pixel16>
  );
}

/** Séries — TV CRT com antena 16×16 */
export function PixelSeriesIcon(props: PixelIcon16Props) {
  return (
    <Pixel16 {...props}>
      <rect x="5" y="2" width="1" height="1" />
      <rect x="6" y="3" width="1" height="1" />
      <rect x="10" y="2" width="1" height="1" />
      <rect x="9" y="3" width="1" height="1" />
      <rect x="2" y="4" width="12" height="1" />
      <rect x="2" y="4" width="1" height="8" />
      <rect x="13" y="4" width="1" height="8" />
      <rect x="2" y="11" width="12" height="1" />
      <rect x="4" y="6" width="6" height="4" />
      <rect x="5" y="7" width="4" height="2" fill="var(--surface-paper)" />
      <rect x="11" y="6" width="1" height="1" />
      <rect x="11" y="8" width="1" height="1" />
      <rect x="4" y="12" width="2" height="1" />
      <rect x="10" y="12" width="2" height="1" />
    </Pixel16>
  );
}

/** Tecnologia — microchip com pinos 16×16 */
export function PixelTecnologiaIcon(props: PixelIcon16Props) {
  return (
    <Pixel16 {...props}>
      {/* Pinos topo/base */}
      <rect x="5" y="2" width="1" height="2" />
      <rect x="8" y="2" width="1" height="2" />
      <rect x="10" y="2" width="1" height="2" />
      <rect x="5" y="12" width="1" height="2" />
      <rect x="8" y="12" width="1" height="2" />
      <rect x="10" y="12" width="1" height="2" />
      {/* Pinos laterais */}
      <rect x="2" y="5" width="2" height="1" />
      <rect x="2" y="8" width="2" height="1" />
      <rect x="2" y="10" width="2" height="1" />
      <rect x="12" y="5" width="2" height="1" />
      <rect x="12" y="8" width="2" height="1" />
      <rect x="12" y="10" width="2" height="1" />
      {/* Corpo do chip */}
      <rect x="4" y="4" width="8" height="1" />
      <rect x="4" y="11" width="8" height="1" />
      <rect x="4" y="4" width="1" height="8" />
      <rect x="11" y="4" width="1" height="8" />
      <rect x="6" y="6" width="4" height="4" />
    </Pixel16>
  );
}

/** Reviews — estrela/medalha pixelada 16×16 */
export function PixelReviewsIcon(props: PixelIcon16Props) {
  return (
    <Pixel16 {...props}>
      <rect x="7" y="2" width="2" height="2" />
      <rect x="6" y="4" width="4" height="2" />
      <rect x="2" y="6" width="12" height="2" />
      <rect x="4" y="8" width="8" height="2" />
      <rect x="5" y="10" width="6" height="2" />
      <rect x="4" y="12" width="2" height="2" />
      <rect x="10" y="12" width="2" height="2" />
    </Pixel16>
  );
}

export function EditoriaPixelIcon({
  slug,
  ...props
}: PixelIcon16Props & { slug: EditoriaSlug }) {
  switch (slug) {
    case 'games':
      return <PixelGamesIcon {...props} />;
    case 'cinema':
      return <PixelCinemaIcon {...props} />;
    case 'series':
      return <PixelSeriesIcon {...props} />;
    case 'tecnologia':
      return <PixelTecnologiaIcon {...props} />;
    case 'reviews':
      return <PixelReviewsIcon {...props} />;
  }
}
