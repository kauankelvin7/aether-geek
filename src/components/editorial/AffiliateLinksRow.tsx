'use client';

import React from 'react';
import type { AffiliateLink } from '@/lib/domain';
import { IconArrowRight } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

/**
 * Linha discreta de links de afiliado abaixo de + PRÓS / - CONTRAS no VERDICT (Bloco E).
 * Quando ausente ou vazia, retorna null sem deixar nenhum espaço órfão.
 */
export function AffiliateLinksRow({ links }: { links?: AffiliateLink[] }) {
  const { t } = useI18n();
  if (!links || links.length === 0) return null;

  return (
    <div
      data-verdict-affiliates="true"
      className="border-t border-[var(--rule)] pt-4"
    >
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--ink-3)]">
        {t.article.affiliateHeading}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {links.map((item) => (
          <a
            key={`${item.store}-${item.url}`}
            href={item.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            data-track-type="affiliate_click"
            data-target={item.url}
            className="inline-flex min-h-[48px] max-w-full flex-wrap items-center gap-x-2 gap-y-1 border border-[var(--rule)] bg-[var(--surface-paper)] px-3.5 py-2 font-sans text-xs font-semibold text-[var(--ink)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--accent-editorial)]"
          >
            <span className="font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--ink-3)]">
              {item.store}
            </span>
            <span className="min-w-0 break-words">{item.label}</span>
            {item.priceHint ? (
              <span className="font-mono text-[0.72rem] font-semibold text-[var(--ink-2)] tabular-nums">
                {item.priceHint}
              </span>
            ) : null}
            <span className="whitespace-nowrap font-sans text-xs font-bold text-[var(--accent-editorial)]">
              Ver oferta
            </span>
            <IconArrowRight size={16} />
          </a>
        ))}
      </div>
      {links.some((item) => item.verifiedAt) ? (
        <p className="mt-2 font-mono text-[0.6875rem] text-[var(--ink-3)]">
          Preço verificado em {links.find((item) => item.verifiedAt)?.verifiedAt}
        </p>
      ) : null}
    </div>
  );
}
