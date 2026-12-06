'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCALE,
  DEFAULT_LOCALE_PREFERENCE,
  LOCALE_STORAGE_KEY,
  detectLocaleFromLanguages,
  resolveInitialLocaleState,
  type Locale,
  type LocalePreference,
} from './config';
import { DICTIONARIES, type Dictionary } from './dictionaries';

export interface I18nContextValue {
  /** Idioma efetivo ativo no momento ('pt-BR' | 'en' | 'es'). */
  locale: Locale;
  /** Preferência escolhida pelo usuário ('pt-BR' por padrão, 'en', 'es' ou 'auto'). */
  preference: LocalePreference;
  /** Idioma detectado a partir do sistema operacional/navegador. */
  systemLocale: Locale;
  /** Dicionário traduzido correspondente ao idioma ativo. */
  t: Dictionary;
  /** Altera a preferência de idioma (persiste exclusivamente em localStorage, sem cookies). */
  setPreference: (next: LocalePreference) => void;
  /** Controle global para abrir o modal de preferências (idioma, tema, privacidade LGPD). */
  preferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  preference: DEFAULT_LOCALE_PREFERENCE,
  systemLocale: DEFAULT_LOCALE,
  t: DICTIONARIES[DEFAULT_LOCALE],
  setPreference: () => {},
  preferencesOpen: false,
  setPreferencesOpen: () => {},
});

export function useI18n() {
  return useContext(I18nContext);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [systemLocale, setSystemLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [preference, setPreferenceState] = useState<LocalePreference>(DEFAULT_LOCALE_PREFERENCE);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(() => {
    const detected = detectLocaleFromLanguages(
      navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language],
    );
    setSystemLocale(detected);

    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      const resolved = resolveInitialLocaleState(saved, detected);
      setPreferenceState(resolved.preference);
      document.documentElement.lang = resolved.locale;
      document.documentElement.dataset.locale = resolved.locale;
      document.documentElement.dataset.localeSource = resolved.source;
    } catch {
      document.documentElement.lang = DEFAULT_LOCALE;
      document.documentElement.dataset.locale = DEFAULT_LOCALE;
      document.documentElement.dataset.localeSource = 'default';
    }
  }, []);

  const setPreference = useCallback(
    (next: LocalePreference) => {
      setPreferenceState(next);
      const effective = next === 'auto' ? systemLocale : next;
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // storage indisponível
      }
      document.documentElement.lang = effective;
      document.documentElement.dataset.locale = effective;
      document.documentElement.dataset.localeSource = next === 'auto' ? 'auto' : 'manual';
    },
    [systemLocale],
  );

  const locale: Locale = preference === 'auto' ? systemLocale : preference;

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      preference,
      systemLocale,
      t: DICTIONARIES[locale],
      setPreference,
      preferencesOpen,
      setPreferencesOpen,
    }),
    [locale, preference, systemLocale, setPreference, preferencesOpen],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
