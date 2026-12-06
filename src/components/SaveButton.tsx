'use client';

import React from 'react';
import { Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { useSavedArticles } from './saved/useSavedArticles';

interface SaveButtonProps {
  slug: string;
  title?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Botão "Salvar matéria" (preservado em /salvos — Regra 3, sem canvas de faíscas por D2).
 */
export default function SaveButton({
  slug,
  title,
  compact = true,
  className = '',
}: SaveButtonProps) {
  const { isSaved, toggle } = useSavedArticles();
  const saved = isSaved(slug);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggle(slug);
    toast(nowSaved ? 'Matéria salva em sua lista' : 'Removida da lista de salvos');
  }

  const label = saved
    ? `Remover "${title ?? 'matéria'}" dos salvos`
    : `Salvar "${title ?? 'matéria'}" para ler depois`;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? 'Salva' : 'Salvar'}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
        saved
          ? 'border-[var(--accent-editorial)] bg-[var(--paper-alt)] text-[var(--accent-editorial)]'
          : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
      } ${className}`}
    >
      <Bookmark size={14} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
      {!compact ? <span>{saved ? 'Salva' : 'Salvar'}</span> : null}
    </button>
  );
}
