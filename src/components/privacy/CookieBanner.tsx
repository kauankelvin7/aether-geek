'use client';

import Link from 'next/link';
import React from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useToast } from '@/design-system/ui/Toast';
import { useConsent } from './ConsentProvider';

/**
 * Banner compacto de Cookies na base da tela (LGPD + Google Consent Mode v2 — P3.2):
 * - Superfície Liquid Glass quente (.surface-glass) com fallback opaco.
 * - Não bloqueia a leitura como modal invasivo.
 * - Três ações de peso visual equilibrado (zero dark patterns).
 */
export function CookieBanner() {
  const { t } = useI18n();
  const { notify } = useToast();
  const { bannerVisible, acceptAll, rejectNonEssential, setCookieModalOpen } = useConsent();

  if (!bannerVisible) return null;

  return (
    <aside
      id="cookie-consent-banner"
      aria-label={t.cookies.bannerTitle}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] p-3 sm:p-4"
    >
      <div className="surface-glass modal-surface-enter pointer-events-auto mx-auto max-w-5xl border border-[var(--ink)] px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
              {t.cookies.bannerTitle}
            </p>
            <p className="mt-1 font-sans text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
              {t.cookies.bannerDesc}{' '}
              <Link
                href="/cookies"
                className="font-semibold text-[var(--ink)] underline decoration-[var(--accent-editorial)] underline-offset-4 hover:text-[var(--accent-editorial)]"
              >
                {t.cookies.learnMore}
              </Link>
              .
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center">
            <button
              type="button"
              onClick={() => {
                acceptAll();
                notify(t.cookies.acceptedAllToast, 2500);
              }}
              className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--ink)] px-4 py-2 font-sans text-xs font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
            >
              {t.cookies.acceptAll}
            </button>

            <button
              type="button"
              onClick={() => {
                rejectNonEssential();
                notify(t.cookies.rejectedNonEssentialToast, 2500);
              }}
              className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--surface-paper)] px-4 py-2 font-sans text-xs font-semibold text-[var(--ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--surface-elevated)]"
            >
              {t.cookies.rejectNonEssential}
            </button>

            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--surface-paper)] px-4 py-2 font-sans text-xs font-semibold text-[var(--ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--surface-elevated)]"
            >
              {t.cookies.configurePreferences}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
