'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconClose, IconSliders } from '@/design-system/icons';
import { useToast } from '@/design-system/ui/Toast';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useConsent } from './ConsentProvider';

/**
 * Modal de Preferências de Cookies (LGPD + Google Consent Mode v2 — P3.2):
 * - Essenciais sempre ativos (tema, idioma, lista de salvos)
 * - Desempenho e Métricas (analytics_storage)
 * - Publicidade e Google AdSense (ad_storage, ad_user_data, ad_personalization)
 * - Embeds externos (YouTube / Vimeo)
 */
export function CookiePreferencesModal() {
  const { t } = useI18n();
  const { notify } = useToast();
  const {
    consent,
    cookieModalOpen,
    setCookieModalOpen,
    acceptAll,
    rejectNonEssential,
    savePreferences,
  } = useConsent();

  const [mounted, setMounted] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const [embeds, setEmbeds] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!cookieModalOpen) return;
    setAnalytics(consent?.analytics ?? false);
    setAdvertising(consent?.advertising ?? false);
    setEmbeds(consent?.embeds ?? false);
  }, [cookieModalOpen, consent]);

  useDialogAccessibility(
    cookieModalOpen,
    dialogRef,
    () => setCookieModalOpen(false),
    closeRef,
  );

  if (!cookieModalOpen || !mounted) return null;

  function handleSave() {
    savePreferences({ analytics, advertising, embeds });
    notify(t.cookies.consentSavedToast, 2500);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[92] flex items-start justify-center overflow-y-auto px-4 py-8 sm:items-center"
      style={{ background: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-preferences-title"
      onClick={() => setCookieModalOpen(false)}
    >
      <div
        ref={dialogRef}
        className="surface-glass modal-surface-enter w-full max-w-xl border border-[var(--ink)] p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
          <div>
            <p className="flex items-center gap-1.5 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
              <IconSliders size={16} />
              LGPD · Consent Mode v2
            </p>
            <h2
              id="cookie-preferences-title"
              className="mt-1 font-display text-2xl font-bold leading-tight text-[var(--ink)]"
            >
              {t.cookies.modalTitle}
            </h2>
            <p className="mt-1 font-sans text-sm text-[var(--ink-2)]">{t.cookies.modalSubtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setCookieModalOpen(false)}
            aria-label={t.utility.closeMenu}
            className="grid h-11 w-11 shrink-0 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)]"
          >
            <IconClose size={20} />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {/* Essenciais (sempre ativos) */}
          <div className="flex items-start justify-between gap-3 border border-[var(--rule)] bg-[var(--surface-elevated)] p-3.5">
            <div>
              <p className="font-sans text-sm font-semibold text-[var(--ink)]">
                {t.cookies.essentialTitle}
              </p>
              <p className="mt-0.5 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
                {t.cookies.essentialDesc}
              </p>
            </div>
            <span className="shrink-0 font-pixel text-[0.6875rem] uppercase text-[var(--moss)]">
              {t.cookies.alwaysOn}
            </span>
          </div>

          {/* Desempenho e Métricas */}
          <label className="flex cursor-pointer items-start gap-3 border border-[var(--rule)] bg-[var(--surface-paper)] p-3.5">
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-editorial)]"
            />
            <span>
              <span className="block font-sans text-sm font-semibold text-[var(--ink)]">
                {t.cookies.analyticsTitle}
              </span>
              <span className="mt-0.5 block font-sans text-xs leading-relaxed text-[var(--ink-2)]">
                {t.cookies.analyticsDesc}
              </span>
            </span>
          </label>

          {/* Publicidade e Google AdSense */}
          <label className="flex cursor-pointer items-start gap-3 border border-[var(--rule)] bg-[var(--surface-paper)] p-3.5">
            <input
              type="checkbox"
              checked={advertising}
              onChange={(e) => setAdvertising(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-editorial)]"
            />
            <span>
              <span className="block font-sans text-sm font-semibold text-[var(--ink)]">
                {t.cookies.adsTitle}
              </span>
              <span className="mt-0.5 block font-sans text-xs leading-relaxed text-[var(--ink-2)]">
                {t.cookies.adsDesc}
              </span>
            </span>
          </label>

          {/* Embeds externos */}
          <label className="flex cursor-pointer items-start gap-3 border border-[var(--rule)] bg-[var(--surface-paper)] p-3.5">
            <input
              type="checkbox"
              checked={embeds}
              onChange={(e) => setEmbeds(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent-editorial)]"
            />
            <span>
              <span className="block font-sans text-sm font-semibold text-[var(--ink)]">
                {t.cookies.embedsTitle}
              </span>
              <span className="mt-0.5 block font-sans text-xs leading-relaxed text-[var(--ink-2)]">
                {t.cookies.embedsDesc}
              </span>
            </span>
          </label>
        </div>

        <p className="mt-4 font-sans text-xs text-[var(--ink-3)]">
          <Link
            href="/cookies"
            onClick={() => setCookieModalOpen(false)}
            className="font-semibold text-[var(--ink)] underline decoration-[var(--accent-editorial)] underline-offset-4"
          >
            {t.cookies.policyLink}
          </Link>{' '}
          ·{' '}
          <Link
            href="/privacidade"
            onClick={() => setCookieModalOpen(false)}
            className="font-semibold text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--accent-editorial)]"
          >
            {t.footer.privacyLink}
          </Link>
        </p>

        <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[var(--rule)] pt-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              rejectNonEssential();
              notify(t.cookies.rejectedNonEssentialToast, 2500);
            }}
            className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--surface-paper)] px-3 py-2 font-sans text-xs font-semibold text-[var(--ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--surface-elevated)]"
          >
            {t.cookies.rejectNonEssential}
          </button>

          <button
            type="button"
            onClick={() => {
              acceptAll();
              notify(t.cookies.acceptedAllToast, 2500);
            }}
            className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--surface-paper)] px-3 py-2 font-sans text-xs font-semibold text-[var(--ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--surface-elevated)]"
          >
            {t.cookies.acceptAll}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center justify-center border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 font-sans text-xs font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
          >
            {t.cookies.savePreferences}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
