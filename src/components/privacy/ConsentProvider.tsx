'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createConsentRecord,
  persistStoredConsent,
  pushGoogleConsentUpdate,
  readStoredConsent,
  type ConsentPreferences,
} from '@/lib/consent';

export interface ConsentContextValue {
  ready: boolean;
  consent: ConsentPreferences | null;
  hasChoice: boolean;
  bannerVisible: boolean;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (input: { analytics: boolean; advertising: boolean; embeds: boolean }) => void;
}

const ConsentContext = createContext<ConsentContextValue>({
  ready: false,
  consent: null,
  hasChoice: false,
  bannerVisible: false,
  cookieModalOpen: false,
  setCookieModalOpen: () => {},
  acceptAll: () => {},
  rejectNonEssential: () => {},
  savePreferences: () => {},
});

export function useConsent() {
  return useContext(ConsentContext);
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    setConsent(stored);
    if (stored) {
      pushGoogleConsentUpdate(stored);
    }
    setReady(true);
  }, []);

  const applyAndSave = useCallback(
    (input: { analytics: boolean; advertising: boolean; embeds: boolean }) => {
      const record = createConsentRecord(input);
      persistStoredConsent(record);
      pushGoogleConsentUpdate(record);
      setConsent(record);
      setCookieModalOpen(false);
    },
    [],
  );

  const acceptAll = useCallback(() => {
    applyAndSave({ analytics: true, advertising: true, embeds: true });
  }, [applyAndSave]);

  const rejectNonEssential = useCallback(() => {
    applyAndSave({ analytics: false, advertising: false, embeds: false });
  }, [applyAndSave]);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ready,
      consent,
      hasChoice: Boolean(consent),
      bannerVisible: ready && !consent && !cookieModalOpen,
      cookieModalOpen,
      setCookieModalOpen,
      acceptAll,
      rejectNonEssential,
      savePreferences: applyAndSave,
    }),
    [ready, consent, cookieModalOpen, acceptAll, rejectNonEssential, applyAndSave],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}
