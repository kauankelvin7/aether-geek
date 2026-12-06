'use client';

import React, { useEffect, useState } from 'react';
import { IconMoon, IconSun } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

type Theme = 'light' | 'dark';

/**
 * Alternância de tema Papel (claro) / CRT (noite).
 * Persiste em localStorage ('aether-theme'), aplica data-theme no <html>
 * e respeita área mínima de toque 44x44px (Lei de Fitts).
 */
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const sync = () => {
      try {
        const saved = window.localStorage.getItem('aether-theme');
        if (saved === 'light' || saved === 'dark') {
          setTheme(saved);
        } else {
          setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        }
      } catch {
        setTheme('light');
      }
    };
    sync();
    window.addEventListener('aether-theme-change', sync);
    return () => window.removeEventListener('aether-theme-change', sync);
  }, []);

  function toggle() {
    const current =
      document.documentElement.dataset.theme ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem('aether-theme', next);
    } catch {
      // ignore
    }
    setTheme(next);
    window.dispatchEvent(new CustomEvent('aether-theme-change', { detail: next }));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.utility.themeAria}
      title={theme === 'dark' ? t.preferences.themeLight : t.preferences.themeDark}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)] ${
        compact ? 'h-11 w-11' : 'h-11 w-11'
      }`}
    >
      {theme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
    </button>
  );
}
