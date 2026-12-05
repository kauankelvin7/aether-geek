'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/**
 * Alternância manual de tema (DS v1.0, seção 3.2): respeita
 * prefers-color-scheme por padrão; a escolha manual é persistida em
 * localStorage ('aether-theme') e aplicada via data-theme no <html>
 * pelo script inline do layout (sem flash, sem erro de hidratação).
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('aether-theme');
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
    } else {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
  }, []);

  function toggle() {
    const current =
      document.documentElement.dataset.theme ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next: Theme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem('aether-theme', next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Alternar tema claro/escuro"
      title={theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      className="grid h-11 w-11 place-items-center border border-line bg-panel font-mono text-base text-secondary transition-colors hover:text-primary"
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
