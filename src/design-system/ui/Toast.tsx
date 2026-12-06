'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { IconClose } from '../icons';

export interface ToastItem {
  id: number;
  message: string;
  closing?: boolean;
}

interface ToastContextValue {
  notify: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Sistema de toasts Aether DS (Seção 5.4 / 7.1 item 11):
 * entrada 200ms, saída 120ms, role="status", aria-live="polite".
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 120);
  }, []);

  const notify = useCallback(
    (message: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev.slice(-2), { id, message }]);
      window.setTimeout(() => dismiss(id), 3600);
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
            className={`pointer-events-auto flex items-center gap-3 border border-[var(--ink)] bg-[var(--paper)] px-4 py-3 font-sans text-sm text-[var(--ink)] ${
              item.closing ? 'toast-exit' : 'toast-enter'
            }`}
          >
            <span className="h-2 w-2 shrink-0 bg-[var(--ember)]" aria-hidden="true" />
            <span className="flex-1">{item.message}</span>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Fechar aviso"
              className="grid h-7 w-7 shrink-0 place-items-center text-[var(--ink-3)] hover:text-[var(--ink)]"
            >
              <IconClose size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
