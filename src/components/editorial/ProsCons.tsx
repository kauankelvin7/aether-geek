'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Bloco editorial de prós e contras com separação por filete fino. */
export function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  const { t } = useI18n();
  return (
    <div className="grid gap-6 border-t border-[var(--rule)] pt-5 sm:grid-cols-2">
      <div>
        <h3 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--moss)]">
          + {t.article.pros}
        </h3>
        <ul className="mt-3 space-y-2 font-sans text-sm leading-relaxed text-[var(--ink-2)]">
          {pros.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span aria-hidden="true" className="font-mono font-bold text-[var(--moss)]">
                +
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-[var(--rule)] pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
        <h3 className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
          − {t.article.cons}
        </h3>
        <ul className="mt-3 space-y-2 font-sans text-sm leading-relaxed text-[var(--ink-2)]">
          {cons.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span aria-hidden="true" className="font-mono font-bold text-[var(--ember)]">
                −
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
