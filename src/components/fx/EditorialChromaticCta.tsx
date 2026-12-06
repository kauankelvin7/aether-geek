'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { detectWebGL2Support } from '@/lib/brand-logo';

const ChromaticButton = dynamic(
  () => import('@/components/reactdrops/chromatic-button').then((m) => m.ChromaticButton),
  { ssr: false },
);

export interface EditorialChromaticCtaProps {
  children: React.ReactNode;
  href?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * CTA primário de alto impacto com ReactDrops ChromaticButton (Bloco D.2).
 * Usado exclusivamente em "Ler a review completa" (VERDICT) e "Assinar grátis" (Newsletter).
 * - Desktop com WebGL2 e sem reduced-motion: ChromaticButton em paleta editorial terracota/tinta.
 * - SSR, mobile (< 768px), reduced-motion ou sem WebGL2: botão editorial nativo leve.
 */
export function EditorialChromaticCta({
  children,
  href,
  type = 'button',
  disabled = false,
  onClick,
  className = '',
}: EditorialChromaticCtaProps) {
  const router = useRouter();
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webgl = detectWebGL2Support();

    const sync = () => {
      setEnhanced(desktopMq.matches && !motionMq.matches && webgl);
    };
    sync();
    desktopMq.addEventListener?.('change', sync);
    motionMq.addEventListener?.('change', sync);
    return () => {
      desktopMq.removeEventListener?.('change', sync);
      motionMq.removeEventListener?.('change', sync);
    };
  }, []);

  const handleClick = () => {
    if (onClick) onClick();
    if (href) router.push(href);
  };

  if (enhanced && !disabled) {
    return (
      <ChromaticButton
        type={href ? 'button' : type}
        disabled={disabled}
        onClick={href || onClick ? handleClick : undefined}
        color="#B3361A"
        color2="#D94E1F"
        color3="#14141A"
        colorMode="gradient-3"
        borderRadius={0}
        entrance="none"
        speed={0.45}
        intensity={1.1}
        grain={0.08}
        hoverEffect="brighten"
        className={`!min-h-[44px] !h-[44px] !min-w-0 !px-5 !font-sans !text-sm !font-semibold !tracking-normal !text-[#F9F7F2] border border-[var(--ink)] active:scale-[0.97] ${className}`}
      >
        {children}
      </ChromaticButton>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)] ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 font-sans text-sm font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}
