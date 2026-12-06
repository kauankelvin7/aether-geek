'use client';

import React from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';

export type ArticleUiTextKey = 'coverPhoto' | 'reviewVerdictHeading' | 'continueReading';

export function ArticleUiText({ textKey }: { textKey: ArticleUiTextKey }) {
  const { t } = useI18n();
  return <>{t.article[textKey]}</>;
}
