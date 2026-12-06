'use client';

import Link from 'next/link';
import React from 'react';
import { IconBookmark, IconBookmarkFilled } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useSavedArticles } from './useSavedArticles';

interface SavedHeaderLinkProps {
  compact?: boolean;
  tabIndex?: number;
}

/**
 * Acesso rápido a "Minha Lista / Salvos" (/salvos) no cabeçalho (P2.1).
 * Exibe contador numérico discreto quando houver itens salvos, respeita 44x44px
 * e preserva WCAG 2.5.3 (label-content-name-mismatch).
 */
export function SavedHeaderLink({ compact = false, tabIndex }: SavedHeaderLinkProps) {
  const { t } = useI18n();
  const { count } = useSavedArticles();

  return (
    <Link
      href="/salvos"
      tabIndex={tabIndex}
      title={t.utility.savedAria}
      aria-label={compact ? `${t.utility.saved}${count > 0 ? ` (${count})` : ''}` : undefined}
      data-saved-header-link="true"
      data-saved-count={count}
      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] font-sans text-xs font-semibold text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)] ${
        compact ? 'h-11 w-11 px-0' : 'h-11 px-2.5'
      }`}
    >
      {count > 0 ? (
        <IconBookmarkFilled size={16} className="text-[var(--accent-editorial)]" />
      ) : (
        <IconBookmark size={16} />
      )}
      {!compact ? <span className="hidden lg:inline">{t.utility.saved}</span> : null}
      {!compact ? <span className="sr-only lg:hidden">{t.utility.saved}</span> : null}
      {count > 0 ? (
        <span
          data-saved-badge="true"
          className="inline-flex min-w-[18px] items-center justify-center bg-[var(--accent-editorial)] px-1 py-0.5 font-mono text-[0.6875rem] font-bold leading-none text-[var(--on-ember)]"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
