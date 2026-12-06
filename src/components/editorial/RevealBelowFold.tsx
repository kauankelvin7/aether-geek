'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Entrada sutil de blocos abaixo da dobra (Seção 7.1 item 7):
 * Inicia visível em SSR/sem-JS (progressive enhancement — nunca esconde conteúdo sem JS)
 * e aplica fade + translateY(8px) apenas quando o bloco está abaixo da dobra no cliente.
 */
export function RevealBelowFold({
  children,
  delayMs = 0,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'visible' | 'hidden'>('visible');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      return;
    }

    setState('hidden');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('visible');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -32px 0px', threshold: 0.02 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={state === 'visible' ? 'true' : 'false'}
      style={{ transitionDelay: state === 'visible' ? `${delayMs}ms` : '0ms' }}
      className={`reveal-below ${className}`}
    >
      {children}
    </div>
  );
}
