import React from 'react';
import { BRAND } from '@/lib/brand';

export interface MonogramProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Monograma geométrico "A" do Aether Geek (ADENDO-01 D1 / D2):
 * traço limpo editorial em `currentColor` + barra transversal em `--accent-editorial`.
 */
export function Monogram({ size = 32, className = '', decorative = false }: MonogramProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : BRAND.name}
      aria-hidden={decorative ? true : undefined}
      className={`inline-block shrink-0 ${className}`}
    >
      <path
        fill="currentColor"
        d="M28 10h8l16 44h-8.5l-3.4-10H23.9l-3.4 10H12L28 10zm-1.6 27h11.2L32 20.5 26.4 37z"
      />
      <rect x="26" y="37" width="12" height="5" fill="var(--accent-editorial)" />
    </svg>
  );
}

export interface BrandLogoProps {
  monogramSize?: number;
  className?: string;
  wordmarkClassName?: string;
  showMonogram?: boolean;
  decorative?: boolean;
}

export function BrandLogo({
  monogramSize = 32,
  className = '',
  wordmarkClassName = '',
  showMonogram = true,
  decorative = false,
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-[var(--ink)] ${className}`}>
      {showMonogram ? <Monogram size={monogramSize} decorative /> : null}
      <span
        aria-hidden={decorative ? true : undefined}
        className={`font-display font-bold leading-none tracking-[0.06em] uppercase text-[var(--ink)] ${wordmarkClassName}`}
      >
        {BRAND.name}
      </span>
    </span>
  );
}
