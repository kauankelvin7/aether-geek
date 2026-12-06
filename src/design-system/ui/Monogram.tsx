import React from 'react';

export type MonogramSize = 16 | 24 | 32 | 48 | 56;
export type BrandVariant = 'horizontal' | 'stacked' | 'monogram' | 'mono' | 'inverted';

export interface MonogramProps {
  /** Múltiplo inteiro recomendado para arestas nítidas (16, 24, 32, 48, 56). */
  size?: MonogramSize;
  /** Versão monocromática (acento em faísca usa currentColor). */
  mono?: boolean;
  /** Classe extra para posicionamento (nunca esticar altura/largura separadamente). */
  className?: string;
  decorative?: boolean;
}

/**
 * Monograma oficial 7×7 — letra "É" em grade de pixels com
 * o acento agudo em brasa no topo (faísca do éter).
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
      aria-label={decorative ? undefined : 'Éter Geek'}
      aria-hidden={decorative ? true : undefined}
      className={`inline-block shrink-0 ${className}`}
    >
      <path
        fill="currentColor"
        d="M0 2h6v1H0zM0 3h2v1H0zM0 4h5v1H0zM0 5h2v1H0zM0 6h6v1H0z"
      />
      <rect
        x="4"
        y="0"
        width="2"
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
 * Identidade completa Éter Geek:
 * Monograma 7×7 ("É") + wordmark "Éter Geek" em Playfair Display 900.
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
        Éter Geek
      </span>
    </span>
  );
}
