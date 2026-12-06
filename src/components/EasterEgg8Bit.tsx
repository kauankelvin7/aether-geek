'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

/**
 * Easter egg opcional (PROMPT Seção 4 / D8):
 * Código Konami ativa "modo 8-bit" (dither forte + rótulos/títulos em Pixelify Sans) por 30s.
 */
export function EasterEgg8Bit() {
  useEffect(() => {
    let cursor = 0;
    let timeoutId: number | null = null;

    const deactivate = () => {
      delete document.documentElement.dataset.easterEgg;
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === KONAMI[cursor]) {
        cursor += 1;
        if (cursor === KONAMI.length) {
          cursor = 0;
          const active = document.documentElement.dataset.easterEgg === '8bit';
          if (active) {
            deactivate();
            toast('Modo 8-bit desativado');
          } else {
            document.documentElement.dataset.easterEgg = '8bit';
            toast('Modo cartucho 8-bit ativado por 30 segundos', {
              action: {
                label: 'Sair',
                onClick: deactivate,
              },
            });
            timeoutId = window.setTimeout(deactivate, 30_000);
          }
        }
      } else {
        cursor = key === KONAMI[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  return null;
}
