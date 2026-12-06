import React from 'react';

export interface KickerProps {
  children: React.ReactNode;
  accent?: 'ember' | 'muted' | 'ink';
  brackets?: boolean;
  interactive?: boolean;
  className?: string;
}

/**
 * Kicker editorial no vocabulário Aether Geek (PROMPT Seção 5.2 / 5.6):
 * `[ GAMES ]` — Geist Mono 11–12px, caixa-alta, colchetes em `--accent-editorial`.
 * No hover/foco do card pai (`.group`), o cursor `█` pisca 2× (`steps(1)`) e some.
 */
export function Kicker({
  children,
  accent = 'ember',
  brackets = true,
  interactive = false,
  className = '',
}: KickerProps) {
  const textColor =
    accent === 'ember'
      ? 'text-[var(--ink)]'
      : accent === 'ink'
        ? 'text-[var(--ink)]'
        : 'text-[var(--ink-3)]';

  const bracketColor =
    accent === 'muted' ? 'text-[var(--ink-3)]' : 'text-[var(--accent-editorial)]';

  return (
    <span
      data-kicker="true"
      className={`inline-flex items-center gap-1 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.08em] leading-none ${textColor} ${
        interactive ? 'kicker-interactive' : ''
      } ${className}`}
    >
      {brackets ? (
        <>
          <span aria-hidden="true" className={bracketColor}>
            [
          </span>
          <span>{children}</span>
          <span aria-hidden="true" className="kicker-cursor">
            █
          </span>
          <span aria-hidden="true" className={bracketColor}>
            ]
          </span>
        </>
      ) : (
        <span>{children}</span>
      )}
    </span>
  );
}
