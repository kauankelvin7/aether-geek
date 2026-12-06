import React from 'react';

export interface RuleProps {
  variant?: 'thin' | 'strong' | 'double';
  className?: string;
}

/**
 * Filetes editoriais Aether DS (Seção 5.3):
 * hierarquia por filete (1px fino, 1px tinta ou 3px duplo no masthead),
 * substituindo sombras e caixas pesadas.
 */
export function Rule({ variant = 'thin', className = '' }: RuleProps) {
  if (variant === 'double') {
    return (
      <div
        aria-hidden="true"
        className={`w-full border-t-[3px] border-b border-[var(--ink)] pt-[3px] ${className}`}
      />
    );
  }
  return (
    <hr
      aria-hidden="true"
      className={`m-0 w-full border-0 border-t ${
        variant === 'strong' ? 'border-[var(--ink)]' : 'border-[var(--rule)]'
      } ${className}`}
    />
  );
}
