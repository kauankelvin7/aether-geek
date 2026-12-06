'use client';

import dynamic from 'next/dynamic';
import React, { useEffect, useState } from 'react';
import { detectWebGL2Support } from '@/lib/brand-logo';

const TopographicFlow = dynamic(
  () => import('@/components/reactdrops/topographic-flow').then((m) => m.TopographicFlow),
  { ssr: false },
);

/**
 * Camada decorativa editorial Topographic Flow (Bloco D.2):
 * - Exclusiva da seção Saturday Briefing (#newsletter-box).
 * - Opacidade ultra-sutil (0.05), tons neutros do papel, zero interferência no contraste.
 * - Desativada automaticamente em mobile (< 768px), reduced-motion ou sem WebGL2.
 */
export function NewsletterTopographicBg() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webgl = detectWebGL2Support();

    const sync = () => {
      setActive(desktopMq.matches && !motionMq.matches && webgl);
    };
    sync();
    desktopMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      desktopMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      data-newsletter-topographic="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.055]"
    >
      <TopographicFlow
        preset="paper"
        animateEntrance={false}
        backgroundColor="transparent"
        backgroundImage="none"
        grain={0}
        speed={0.12}
        density={7}
        scale={2.4}
        lineWidth={1}
        opacity={1}
        hover={0}
        className="h-full w-full"
      />
    </div>
  );
}
