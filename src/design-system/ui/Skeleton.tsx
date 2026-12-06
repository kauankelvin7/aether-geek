'use client';

import React, { useEffect, useState } from 'react';

/**
 * Só exibe skeleton se a espera passar de ~150ms para evitar piscadas (Seção 8).
 */
export function useDelayedLoading(loading: boolean, delayMs = 150): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [loading, delayMs]);

  return visible;
}

export interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Bloco de skeleton Aether DS (Seção 8):
 * cor tinta a 8% sobre papel (--skeleton-bg) com brilho em passos (steps(8))
 * varrendo em 1,4s. Estático em prefers-reduced-motion.
 */
export function Skeleton({ className = '', style }: SkeletonProps) {
  return <div aria-hidden="true" className={`skeleton-step ${className}`} style={style} />;
}
