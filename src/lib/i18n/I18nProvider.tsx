'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  detectLocaleFromLanguages,
  isSupportedLocale,
  type Locale,
  type LocalePreference,
} from './config';
import { DICTIONARIES, type Dictionary } from './dictionaries';

export interface I18nContextValue {
  /** Idioma efetivo ativo no momento ('pt-BR' | 'en' | 'es'). */
  locale: Locale;
  /** Preferência escolhida pelo usuário ('auto' ou idioma explícito). */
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
  preference: 'auto',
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
  const [preference, setPreferenceState] = useState<LocalePreference>('auto');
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
      if (isSupportedLocale(saved)) {
        setPreferenceState(saved);
        document.documentElement.lang = saved;
        document.documentElement.dataset.locale = saved;
        document.documentElement.dataset.localeSource = 'manual';
      } else {
        setPreferenceState('auto');
        document.documentElement.lang = detected;
        document.documentElement.dataset.locale = detected;
        document.documentElement.dataset.localeSource = 'auto';
      }
    } catch {
      document.documentElement.lang = detected;
      document.documentElement.dataset.locale = detected;
      document.documentElement.dataset.localeSource = 'auto';
    }
  }, []);

  const setPreference = useCallback(
    (next: LocalePreference) => {
      setPreferenceState(next);
      const effective = next === 'auto' ? systemLocale : next;
      try {
        if (next === 'auto') {
          window.localStorage.removeItem(LOCALE_STORAGE_KEY);
        } else {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        }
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
