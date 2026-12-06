import React from 'react';

export type MonogramSize = 16 | 24 | 32 | 48 | 56;
export type BrandVariant = 'horizontal' | 'stacked' | 'monogram' | 'mono' | 'inverted';

export interface MonogramProps {
  /** Múltiplo inteiro recomendado para arestas nítidas (16, 24, 32, 48, 56). */
  size?: MonogramSize;
  /** Versão monocromática (faísca usa currentColor). */
  mono?: boolean;
  /** Classe extra para posicionamento (nunca esticar altura/largura separadamente). */
  className?: string;
  decorative?: boolean;
}

/**
 * Monograma oficial 7×7 (Apêndice A) — letra "A" em grade de pixels com
 * a "faísca" do éter em brasa no canto superior direito (x=6, y=0).
 * Usa shape-rendering="crispEdges" para preservar arestas perfeitas.
 */
export function Monogram({
  size = 32,
  mono = false,
  className = '',
  decorative = false,
}: MonogramProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 7 7"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Aether Geek'}
      aria-hidden={decorative ? true : undefined}
      className={`inline-block shrink-0 ${className}`}
    >
      <path
        fill="currentColor"
        d="M2 0h3v1H2zM1 1h2v1H1zM4 1h2v1H4zM0 2h2v1H0zM5 2h2v1H5zM0 3h7v1H0zM0 4h2v3H0zM5 4h2v3H5z"
      />
      <rect
        x="6"
        y="0"
        width="1"
        height="1"
        fill={mono ? 'currentColor' : 'var(--ember, #B3361A)'}
      />
    </svg>
  );
}

export interface BrandLogoProps {
  variant?: BrandVariant;
  monogramSize?: MonogramSize;
  wordmarkClassName?: string;
  className?: string;
}

/**
 * Identidade completa Aether Geek (Seção 4.1):
 * Monograma 7×7 + wordmark "Aether Geek" em Playfair Display 900.
 * Área de respiro proporcional de 2 pixels do monograma mantida via gap.
 */
export function BrandLogo({
  variant = 'horizontal',
  monogramSize = 32,
  wordmarkClassName = '',
  className = '',
}: BrandLogoProps) {
  if (variant === 'monogram') {
    return <Monogram size={monogramSize} className={className} />;
  }

  const isMono = variant === 'mono';
  const isInverted = variant === 'inverted';
  const isStacked = variant === 'stacked';

  return (
    <span
      className={`inline-flex items-center ${
        isStacked ? 'flex-col gap-2 text-center' : 'gap-3'
      } ${isInverted ? 'bg-[var(--ink)] px-3 py-1.5 text-[var(--paper)]' : 'text-[var(--ink)]'} ${className}`}
    >
      <Monogram size={monogramSize} mono={isMono} decorative />
      <span
        className={`font-display font-black leading-none tracking-[-0.025em] ${wordmarkClassName || 'text-[1.45rem]'}`}
      >
        Aether Geek
      </span>
    </span>
  );
}
