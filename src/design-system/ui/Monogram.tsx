import React from 'react';

export type MonogramSize = 16 | 24 | 32 | 48 | 56 | 64 | 96;
export type BrandVariant = 'horizontal' | 'stacked' | 'monogram' | 'mono' | 'inverted';

export interface MonogramProps {
  /** Tamanho em px (legível de 16px até 96px). */
  size?: MonogramSize;
  /** Versão monocromática (prisma superior usa currentColor). */
  mono?: boolean;
  /** Classe extra para posicionamento (nunca distorcer proporção). */
  className?: string;
  decorative?: boolean;
}

/**
 * Monograma vetorial autoral do Éter Geek (Bloco C):
 * letra "É" geométrica com corte prismático + acento prisma em #D94E1F,
 * legível de 24px até 96px.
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
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Éter Geek'}
      aria-hidden={decorative ? true : undefined}
      className={`inline-block shrink-0 ${className}`}
    >
      <polygon
        points="34,5 50,5 41,15 29,15"
        fill={mono ? 'currentColor' : 'var(--brand-accent, #D94E1F)'}
      />
      <path
        fill="currentColor"
        d="M14 20h36l-4 7H22v7h22l-3.5 6.5H22v8.5h28l-4 7H14V20z"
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
 * Identidade vetorial completa Éter Geek (Bloco B + C):
 * Monograma geométrico prismático + wordmark "Éter Geek" em Newsreader com tracking refinado.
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
        isStacked ? 'flex-col gap-2 text-center' : 'gap-2.5'
      } ${isInverted ? 'bg-[var(--ink)] px-3 py-1.5 text-[var(--paper)]' : 'text-[var(--ink)]'} ${className}`}
    >
      <Monogram size={monogramSize} mono={isMono} decorative />
      <span
        className={`font-display font-semibold leading-none tracking-[-0.025em] ${wordmarkClassName || 'text-[1.45rem]'}`}
      >
        Éter Geek
      </span>
    </span>
  );
}
