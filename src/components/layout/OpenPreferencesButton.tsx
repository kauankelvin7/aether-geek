'use client';

import React from 'react';
import { Button } from '@/design-system/ui/Button';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useConsent } from '../privacy/ConsentProvider';

export function OpenPreferencesButton({
  label,
  target = 'cookies',
}: {
  label?: string;
  target?: 'cookies' | 'site';
}) {
  const { setPreferencesOpen, t } = useI18n();
  const { setCookieModalOpen } = useConsent();

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        if (target === 'site') {
          setPreferencesOpen(true);
        } else {
          setCookieModalOpen(true);
        }
      }}
    >
      {label ?? t.footer.cookiePreferences}
    </Button>
  );
}
