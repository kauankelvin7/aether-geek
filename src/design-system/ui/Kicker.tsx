import React from 'react';

export interface KickerProps {
  children: React.ReactNode;
  accent?: 'ember' | 'ink' | 'muted';
  className?: string;
}

/**
 * Rótulo editorial curto em fonte pixel (Seção 5.2 / 5.4).
 * Regra estrita: mínimo 11px (usamos 12px/0.75rem), somente rótulos curtos,
 * nunca parágrafos. Brasa apenas quando for o destaque principal do bloco.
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
      className={`inline-flex items-center gap-1.5 font-pixel text-[0.75rem] font-semibold uppercase leading-none tracking-[0.06em] ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
}
