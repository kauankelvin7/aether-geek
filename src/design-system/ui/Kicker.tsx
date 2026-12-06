import React from 'react';

export interface KickerProps {
  children: React.ReactNode;
  accent?: 'ember' | 'ink' | 'muted';
  className?: string;
}

/**
 * Rótulo editorial curto em Geist Mono (Bloco B):
 * 11px–12px, uppercase, tracking 0.08em e numerais tabulares.
 */
export function Kicker({ children, accent = 'ember', className = '' }: KickerProps) {
  const colorClass =
    accent === 'ember'
      ? 'text-[var(--ember)]'
      : accent === 'ink'
        ? 'text-[var(--ink)]'
        : 'text-[var(--ink-3)]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-medium uppercase leading-none tracking-[0.08em] tabular-nums ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
}
