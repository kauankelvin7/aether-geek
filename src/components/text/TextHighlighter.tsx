'use client';

import React, { useEffect, useRef, useState } from 'react';
import { isMotionReduced } from '@/lib/motion';

export interface TextHighlighterProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * TextHighlighter (inspirado em Magic UI Highlighter):
 * Marca-texto editorial (`--highlight`) que varre horizontalmente (`0% -> 100%`)
 * quando o trecho entra na viewport. Zero CLS e contraste WCAG 2.2 AA preservado.
 */
export function TextHighlighter({ children, className = '' }: TextHighlighterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (isMotionReduced() || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      data-text-highlighter={active ? 'active' : 'idle'}
      style={{
        backgroundImage: 'linear-gradient(180deg, transparent 52%, var(--highlight) 52%)',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: '0 100%',
        backgroundSize: active ? '100% 100%' : '0% 100%',
        transition: 'background-size 520ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`px-1 ${className}`}
    >
      {children}
    </span>
  );
}
