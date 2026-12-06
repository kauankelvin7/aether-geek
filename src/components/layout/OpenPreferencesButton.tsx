'use client';

import React from 'react';
import { Button } from '@/design-system/ui/Button';
import { useI18n } from '@/lib/i18n/I18nProvider';

export function OpenPreferencesButton({ label }: { label?: string }) {
  const { setPreferencesOpen, t } = useI18n();
  return (
    <Button variant="secondary" size="sm" onClick={() => setPreferencesOpen(true)}>
      {label ?? t.footer.cookiePreferences}
    </Button>
  );
}
