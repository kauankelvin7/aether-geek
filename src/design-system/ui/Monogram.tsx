import React from 'react';
import { BRAND } from '@/lib/brand';

export interface MonogramProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Monograma geométrico autoral "É" do Éter Geek:
 * - Acento agudo prismático em `--accent-editorial` (folha/prisma estilizado)
 * - Corpo geométrico "E" de corte editorial limpo em `currentColor`, legível de 16px a 96px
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
      {/* Acento agudo / pétala prismática em brasa editorial */}
      <polygon points="33,5 49,5 40,15 28,15" fill="var(--accent-editorial)" />
      {/* Corpo geométrico do É com terminais chanfrados */}
      <path
        fill="currentColor"
        d="M14 20h36l-4 7H22v7h22l-3.5 6.5H22v8.5h28l-4 7H14V20z"
      />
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
