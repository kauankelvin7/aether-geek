'use client';

import Link from 'next/link';
import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { CorrectionItem } from '@/lib/domain';
import { formatDate } from '@/lib/format';

/**
 * <Correcao> e Histórico de atualizações colapsável (PROMPT Seção 9.2):
 * Exibe publicamente o que mudou e quando, além do registro de publicação original.
 */
export function CorrectionNotice({
  corrections,
  publishedAt,
  updatedAt,
}: {
  corrections: CorrectionItem[];
  publishedAt?: string;
  updatedAt?: string;
}) {
  const hasCorrections = corrections && corrections.length > 0;
  const hasUpdate = Boolean(updatedAt && publishedAt && updatedAt !== publishedAt);

  if (!hasCorrections && !publishedAt) return null;

  return (
    <details
      open={hasCorrections}
      className="border border-[var(--rule)] border-l-[3px] border-l-[var(--accent-editorial)] bg-[var(--paper-raised)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)] [&::-webkit-details-marker]:hidden">
        <span>
          ▸ Histórico de atualizações
          {hasCorrections ? ` (${corrections.length} correção${corrections.length > 1 ? 'ões' : ''})` : ''}
        </span>
        <ChevronDown size={15} aria-hidden="true" className="text-[var(--ink-3)]" />
      </summary>

      <div className="space-y-3 border-t border-[var(--rule)] px-4 py-3.5 font-sans text-sm text-[var(--ink-2)]">
        {hasCorrections ? (
          <ul className="space-y-2">
            {corrections.map((c) => (
              <li key={`${c.date}-${c.note.slice(0, 16)}`}>
                <span className="font-mono text-xs font-semibold text-[var(--accent-editorial)]">
                  [ CORREÇÃO · {formatDate(c.date, 'pt-BR')} ]
                </span>{' '}
                {c.note}
              </li>
            ))}
          </ul>
        ) : null}

        {publishedAt ? (
          <p className="font-mono text-xs text-[var(--ink-3)]">
            Publicado originalmente em {formatDate(publishedAt, 'pt-BR')}
            {hasUpdate && updatedAt ? ` · Última revisão em ${formatDate(updatedAt, 'pt-BR')}` : ''}.{' '}
            <Link href="/correcoes" className="text-[var(--ink)] underline underline-offset-4">
              Política e registro geral de correções →
            </Link>
          </p>
        ) : null}
      </div>
    </details>
  );
}
