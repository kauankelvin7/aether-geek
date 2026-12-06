'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconClose, IconGlobe, IconSliders } from '@/design-system/icons';
import { Button } from '@/design-system/ui/Button';
import { useToast } from '@/design-system/ui/Toast';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  type LocalePreference,
} from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useConsent } from '../privacy/ConsentProvider';

type ThemePref = 'auto' | 'light' | 'dark';

export const TICKER_PAUSE_STORAGE_KEY = 'aether-ticker-paused';
export const EMBEDS_CONSENT_STORAGE_KEY = 'aether-consent-embeds';

export function PreferencesModal() {
  const {
    t,
    preference,
    systemLocale,
    setPreference,
    preferencesOpen,
    setPreferencesOpen,
  } = useI18n();
  const { notify } = useToast();
  const { setCookieModalOpen } = useConsent();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  const [themePref, setThemePref] = useState<ThemePref>('auto');
  const [tickerPaused, setTickerPaused] = useState(false);
  const [embedsAllowed, setEmbedsAllowed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => setMounted(true), []);

  useDialogAccessibility(
    preferencesOpen,
    dialogRef,
    () => setPreferencesOpen(false),
    closeRef,
  );

  useEffect(() => {
    if (!preferencesOpen) return;
    try {
      const savedTheme = window.localStorage.getItem('aether-theme');
      setThemePref(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'auto');
      setTickerPaused(window.localStorage.getItem(TICKER_PAUSE_STORAGE_KEY) === 'true');
      setEmbedsAllowed(window.localStorage.getItem(EMBEDS_CONSENT_STORAGE_KEY) === 'true');
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch {
      // ignore storage failures
    }
  }, [preferencesOpen]);

  if (!preferencesOpen || !mounted) return null;

  function applyTheme(next: ThemePref) {
    setThemePref(next);
    try {
      if (next === 'auto') {
        window.localStorage.removeItem('aether-theme');
        delete document.documentElement.dataset.theme;
      } else {
        window.localStorage.setItem('aether-theme', next);
        document.documentElement.dataset.theme = next;
      }
      window.dispatchEvent(new CustomEvent('aether-theme-change', { detail: next }));
    } catch {
      // ignore
    }
  }

  function applyTickerPause(next: boolean) {
    setTickerPaused(next);
    try {
      window.localStorage.setItem(TICKER_PAUSE_STORAGE_KEY, String(next));
      window.dispatchEvent(new CustomEvent('aether-ticker-change', { detail: next }));
    } catch {
      // ignore
    }
  }

  function applyEmbedsConsent(next: boolean) {
    setEmbedsAllowed(next);
    try {
      window.localStorage.setItem(EMBEDS_CONSENT_STORAGE_KEY, String(next));
      window.dispatchEvent(new CustomEvent('aether-embeds-change', { detail: next }));
    } catch {
      // ignore
    }
  }

  function handleLanguageChange(next: LocalePreference) {
    setPreference(next);
  }

  function handleDone() {
    setPreferencesOpen(false);
    notify(t.preferences.savedNotice);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto px-4 py-8 sm:items-center"
      style={{ background: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="preferences-dialog-title"
      onClick={() => setPreferencesOpen(false)}
    >
      <div
        ref={dialogRef}
        className="surface-glass modal-surface-enter w-full max-w-xl border border-[var(--ink)] p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--rule)] pb-4">
          <div>
            <p className="flex items-center gap-1.5 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
              <IconSliders size={16} />
              {t.utility.preferences}
            </p>
            <h2
              id="preferences-dialog-title"
              className="mt-1 font-display text-2xl font-bold leading-tight text-[var(--ink)]"
            >
              {t.preferences.title}
            </h2>
            <p className="mt-1 font-sans text-sm text-[var(--ink-2)]">{t.preferences.subtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setPreferencesOpen(false)}
            aria-label={t.utility.closeMenu}
            className="grid h-11 w-11 shrink-0 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)]"
          >
            <IconClose size={20} />
          </button>
        </div>

        <div className="divide-y divide-[var(--rule)]">
          {/* Idioma inteligente */}
          <fieldset className="py-4">
            <legend className="flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              <IconGlobe size={16} />
              {t.preferences.languageSection}
            </legend>
            <p className="mt-1 font-mono text-xs text-[var(--ink-3)]">
              {t.preferences.detectedSystem}: {LOCALE_LABELS[systemLocale].native}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={preference === 'auto'}
                onClick={() => handleLanguageChange('auto')}
                className={`min-h-[42px] border px-3 py-2 text-left font-sans text-sm transition-colors ${
                  preference === 'auto'
                    ? 'border-[var(--ink)] bg-[var(--ink)] font-semibold text-[var(--on-ink)]'
                    : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                {t.preferences.languageAuto}
              </button>
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  aria-pressed={preference === loc}
                  onClick={() => handleLanguageChange(loc)}
                  className={`min-h-[42px] border px-3 py-2 text-left font-sans text-sm transition-colors ${
                    preference === loc
                      ? 'border-[var(--ink)] bg-[var(--ink)] font-semibold text-[var(--on-ink)]'
                      : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  <span className="mr-2 font-pixel text-[0.7rem]">{LOCALE_LABELS[loc].short}</span>
                  {LOCALE_LABELS[loc].native}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Tema Papel / CRT */}
          <fieldset className="py-4">
            <legend className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              {t.preferences.themeSection}
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'auto', label: t.preferences.themeAuto },
                  { id: 'light', label: t.preferences.themeLight },
                  { id: 'dark', label: t.preferences.themeDark },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={themePref === opt.id}
                  onClick={() => applyTheme(opt.id)}
                  className={`min-h-[42px] border px-2.5 py-2 text-center font-sans text-xs font-semibold transition-colors sm:text-sm ${
                    themePref === opt.id
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]'
                      : 'border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Movimento */}
          <div className="py-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              {t.preferences.motionSection}
            </h3>
            <label className="mt-2.5 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={tickerPaused}
                onChange={(e) => applyTickerPause(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--ember)]"
              />
              <span>
                <span className="block font-sans text-sm font-medium text-[var(--ink)]">
                  {t.preferences.tickerPauseLabel}
                </span>
                <span className="block font-sans text-xs text-[var(--ink-2)]">
                  {t.preferences.tickerPauseDesc}
                </span>
              </span>
            </label>
            {reducedMotion ? (
              <p className="mt-2 font-mono text-xs text-[var(--ember)]">
                {t.preferences.reducedMotionActive}
              </p>
            ) : null}
          </div>

          {/* Privacidade & Cookies (LGPD) */}
          <div className="py-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              {t.preferences.privacySection}
            </h3>
            <div className="mt-2.5 space-y-3">
              <div className="flex items-start justify-between gap-3 border border-[var(--rule)] bg-[var(--paper-alt)] p-3">
                <div>
                  <p className="font-sans text-sm font-semibold text-[var(--ink)]">
                    {t.preferences.essentialCookiesTitle}
                  </p>
                  <p className="mt-0.5 font-sans text-xs text-[var(--ink-2)]">
                    {t.preferences.essentialCookiesDesc}
                  </p>
                </div>
                <span className="shrink-0 font-pixel text-[0.6875rem] uppercase text-[var(--moss)]">
                  {t.preferences.alwaysOn}
                </span>
              </div>

              <label className="flex cursor-pointer items-start gap-3 border border-[var(--rule)] p-3">
                <input
                  type="checkbox"
                  checked={embedsAllowed}
                  onChange={(e) => applyEmbedsConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--ember)]"
                />
                <span>
                  <span className="block font-sans text-sm font-semibold text-[var(--ink)]">
                    {t.preferences.embedsConsentTitle}
                  </span>
                  <span className="mt-0.5 block font-sans text-xs text-[var(--ink-2)]">
                    {t.preferences.embedsConsentDesc}
                  </span>
                </span>
              </label>

              <p className="font-mono text-xs text-[var(--ink-3)]">
                {t.preferences.trackingStatus}
              </p>

              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setPreferencesOpen(false);
                    setCookieModalOpen(true);
                  }}
                >
                  {t.preferences.manageCookiesCta}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-[var(--rule)] pt-4">
          <Button variant="primary" onClick={handleDone}>
            {t.preferences.saveClose}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
