'use client';

import React, { createContext, useCallback, useContext } from 'react';
import { toast } from 'sonner';

interface ToastContextValue {
  notify: (message: string, durationOrTone?: number | string) => void;
  show: (message: string, durationOrTone?: number | string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: (msg) => {
    toast(msg);
  },
  show: (msg) => {
    toast(msg);
  },
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Bridge de compatibilidade para Sonner (C14):
 * mantém as APIs `useToast().notify(...)` e `show(...)` delegando ao <Toaster /> oficial.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const notify = useCallback((message: string, durationOrTone?: number | string) => {
    toast(message, typeof durationOrTone === 'number' ? { duration: durationOrTone } : undefined);
  }, []);

  return <ToastContext.Provider value={{ notify, show: notify }}>{children}</ToastContext.Provider>;
}
