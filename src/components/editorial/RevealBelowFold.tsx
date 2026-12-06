'use client';

import React from 'react';

/**
 * Wrapper de seção abaixo da dobra (PROMPT Seção 14 — nunca esconder conteúdo atrás de animação):
 * Garante visibilidade imediata (opacity: 1) em SSR, leitores de tela, screenshots e axe.
 */
export function RevealBelowFold({
  children,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  return (
    <div data-visible="true" className={className}>
      {children}
    </div>
  );
}
