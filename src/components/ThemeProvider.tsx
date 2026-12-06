'use client';

import React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

/**
 * Provedor de tema Claro/Escuro via next-themes (PROMPT C05):
 * attribute="data-theme", padrão do sistema, storageKey="aether-theme", sem FOUC.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      storageKey="aether-theme"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
