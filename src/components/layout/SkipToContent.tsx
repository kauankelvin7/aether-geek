'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function SkipToContent() {
  const { t } = useI18n();
  return (
    <a
      href="#conteudo"
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:border focus:border-[var(--ink)] focus:bg-[var(--ember)] focus:px-4 focus:py-2.5 focus:font-mono focus:text-sm focus:text-[var(--on-ember)]"
    >
      {t.skipToContent}
    </a>
  );
}
