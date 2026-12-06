'use client';

import Link from 'next/link';
import React from 'react';
import type { CorrectionItem } from '@/lib/domain';
import { formatDate } from '@/lib/format';
import { IconCorrection } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Aviso transparente de correções registradas na matéria (Seção 1 / 5.4). */
export function CorrectionNotice({ corrections }: { corrections: CorrectionItem[] }) {
  const { locale, t } = useI18n();
  if (!corrections || corrections.length === 0) return null;

  return (
    <aside
      aria-label={t.article.correctionsTitle}
      className="border-l-[3px] border-[var(--ember)] bg-[var(--paper-alt)] px-4 py-3.5"
    >
      <p className="flex items-center gap-2 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
        <IconCorrection size={16} />
        {t.article.correctionsTitle}
      </p>
      <ul className="mt-2 space-y-2 font-sans text-sm leading-relaxed text-[var(--ink-2)]">
        {corrections.map((c) => (
          <li key={`${c.date}-${c.note.slice(0, 16)}`}>
            <strong className="font-mono text-xs text-[var(--ink)]">
              {formatDate(c.date, locale)}:
            </strong>{' '}
            {c.note}
          </li>
        ))}
      </ul>
      <p className="mt-2 font-mono text-xs text-[var(--ink-3)]">
        <Link href="/correcoes" className="underline underline-offset-4 hover:text-[var(--ink)]">
          {t.footer.correctionsLink} →
        </Link>
      </p>
    </aside>
  );
}
