'use client';

import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface DialogAccessibilityOptions {
  open: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Hook acessível de diálogo/drawer (WCAG 2.2 AA):
 * - trava o foco (Tab / Shift+Tab) dentro do container
 * - fecha com Escape
 * - aplica `inert` no #app-shell de fundo
 * - restaura o foco ao elemento que abriu o diálogo ao fechar
 */
export function useDialogAccessibility(options: DialogAccessibilityOptions): void;
export function useDialogAccessibility(
  open: boolean,
  containerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocusRef?: RefObject<HTMLElement | null>,
): void;
export function useDialogAccessibility(
  arg1: boolean | DialogAccessibilityOptions,
  arg2?: RefObject<HTMLElement | null>,
  arg3?: () => void,
  arg4?: RefObject<HTMLElement | null>,
) {
  const open = typeof arg1 === 'boolean' ? arg1 : arg1.open;
  const containerRef = (typeof arg1 === 'boolean' ? arg2 : arg1.containerRef)!;
  const onClose = (typeof arg1 === 'boolean' ? arg3 : arg1.onClose)!;
  const initialFocusRef = typeof arg1 === 'boolean' ? arg4 : arg1.initialFocusRef;

  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const shell = document.getElementById('app-shell');

    if (open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      document.body.classList.add('no-scroll');
      shell?.setAttribute('inert', '');

      requestAnimationFrame(() => {
        if (initialFocusRef?.current) {
          initialFocusRef.current.focus();
        } else if (containerRef.current) {
          const first = containerRef.current.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
          first?.focus();
        }
      });
    } else {
      document.body.classList.remove('no-scroll');
      shell?.removeAttribute('inert');
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    }

    return () => {
      document.body.classList.remove('no-scroll');
      shell?.removeAttribute('inert');
    };
  }, [open, containerRef, initialFocusRef]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && containerRef.current) {
        const focusables = Array.from(
          containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, containerRef, onClose]);
}
