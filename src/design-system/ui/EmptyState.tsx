import React from 'react';
import { EmptySearchSprite, NotFoundSprite } from '../sprites/PixelSprites';

export interface EmptyStateProps {
  title: string;
  description: string;
  variant?: 'search' | 'not-found';
  action?: React.ReactNode;
  className?: string;
}

/** Estado vazio sóbrio com sprite pixel 32×32 (Seção 4.4 / 5.4). */
export function EmptyState({
  title,
  description,
  variant = 'search',
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={`border-y border-[var(--rule)] py-12 text-center ${className}`}
    >
      <div className="mx-auto flex max-w-md flex-col items-center gap-4">
        {variant === 'not-found' ? <NotFoundSprite size={64} /> : <EmptySearchSprite size={64} />}
        <h2 className="font-display text-2xl font-bold leading-tight text-[var(--ink)]">{title}</h2>
        <p className="font-serif text-[1rem] leading-relaxed text-[var(--ink-2)]">{description}</p>
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}
