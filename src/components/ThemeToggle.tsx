'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { isMotionReduced } from '@/lib/motion';

export interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

/**
 * Botão de alternância de tema (C05):
 * Usa View Transitions API exclusivamente na troca de tema quando disponível e
 * quando movimento reduzido não está ativo, com fallback instantâneo.
 */
export default function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  function toggle() {
    const next = isDark ? 'light' : 'dark';
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };

    if (typeof doc.startViewTransition === 'function' && !isMotionReduced()) {
      doc.startViewTransition(() => {
        setTheme(next);
      });
    } else {
      setTheme(next);
    }
  }

  const ariaLabel = isDark ? 'Ativar tema claro (Papel)' : 'Ativar tema escuro (Noite)';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink-2)] transition-[border-color,color] duration-[var(--dur-fast)] hover:border-[var(--ink)] hover:text-[var(--ink)] ${className}`}
    >
      {isDark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
      {!compact ? <span>{isDark ? 'Claro' : 'Escuro'}</span> : null}
    </button>
  );
}
