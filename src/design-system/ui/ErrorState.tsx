'use client';

import React from 'react';
import { ErrorSprite } from '../sprites/PixelSprites';
import { Button } from './Button';

export interface ErrorStateProps {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  compact?: boolean;
  className?: string;
}

/**
 * Estado de erro discreto (Seção 5.4 / 8): mostra sprite pixel 32×32 e
 * botão "Tentar de novo" sem derrubar o restante da página.
 */
export function ErrorState({
  title,
  description,
  retryLabel = 'Tentar de novo',
  onRetry,
  compact = false,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`border border-[var(--rule)] bg-[var(--paper-alt)] ${
        compact ? 'flex items-center gap-4 p-4' : 'py-10 px-6 text-center'
      } ${className}`}
    >
      <div className={compact ? 'shrink-0' : 'mx-auto mb-3 flex justify-center'}>
        <ErrorSprite size={compact ? 48 : 64} />
      </div>
      <div className={compact ? 'min-w-0 flex-1' : 'mx-auto max-w-md'}>
        <h3 className="font-display text-lg font-bold leading-snug text-[var(--ink)]">{title}</h3>
        <p className="mt-1 font-sans text-sm leading-relaxed text-[var(--ink-2)]">{description}</p>
        {onRetry ? (
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface SectionErrorBoundaryProps {
  fallbackTitle?: string;
  fallbackDescription?: string;
  retryLabel?: string;
  children: React.ReactNode;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
}

/**
 * Error boundary independente para módulos da capa (Seção 8):
 * falha em um bloco lateral ou módulo de serviço nunca derruba o jornal.
 */
export class SectionErrorBoundary extends React.Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  constructor(props: SectionErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SectionErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          compact
          title={this.props.fallbackTitle ?? 'Não foi possível carregar esta seção'}
          description={
            this.props.fallbackDescription ??
            'O restante da edição segue disponível normalmente.'
          }
          retryLabel={this.props.retryLabel ?? 'Tentar de novo'}
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
