import React from 'react';

export interface RuleProps {
  variant?: 'thin' | 'hairline' | 'strong' | 'double';
  className?: string;
}

/**
 * Filetes tipográficos de jornal (PROMPT Seção 5.5):
 * hairline (1px --rule), strong (2px --ink) e double (2px + 1px).
 */
export function Rule({ variant = 'hairline', className = '' }: RuleProps) {
  if (variant === 'double') {
    return <div role="separator" aria-hidden="true" className={`rule-double ${className}`} />;
  }
  if (variant === 'strong') {
    return (
      <hr
        aria-hidden="true"
        className={`m-0 h-0 border-0 border-t-2 border-[var(--rule-strong)] ${className}`}
      />
    );
  }
  return (
    <hr
      aria-hidden="true"
      className={`m-0 h-0 border-0 border-t border-[var(--rule)] ${className}`}
    />
  );
}
