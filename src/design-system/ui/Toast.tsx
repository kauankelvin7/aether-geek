'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { IconClose } from '../icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

export interface ToastItem {
  id: number;
  message: string;
  closing?: boolean;
}

interface ToastContextValue {
  notify: (message: string, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Sistema de toasts Aether DS (P1.1):
 * duração curta (~2.5s por padrão), entrada/saída GPU (< 220ms), role="status", aria-live="polite".
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, closing: true } : item)));
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 120);
  }, []);

  const notify = useCallback(
    (message: string, durationMs = 2500) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev.slice(-2), { id, message }]);
      window.setTimeout(() => dismiss(id), durationMs);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-[95] flex max-w-sm flex-col gap-2"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={`surface-glass pointer-events-auto flex items-center gap-3 border px-4 py-3 font-sans text-sm text-[var(--ink)] ${
              item.closing ? 'toast-exit' : 'toast-enter'
            }`}
          >
            <span className="h-2 w-2 shrink-0 bg-[var(--ember)]" aria-hidden="true" />
            <span className="flex-1">{item.message}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label={t.utility.closeNotice}
              className="grid h-8 w-8 shrink-0 place-items-center text-[var(--ink-3)] transition-transform duration-[var(--dur-fast)] active:scale-[0.97] hover:text-[var(--ink)]"
            >
              <IconClose size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
