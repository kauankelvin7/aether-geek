'use client';

import { ErrorState } from '@/design-system/ui/ErrorState';
import { useI18n } from '@/lib/i18n/I18nProvider';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="mx-auto my-16 max-w-xl">
      <ErrorState
        title={t.states.errorTitle}
        description={t.states.errorDesc}
        retryLabel={t.states.retry}
        onRetry={reset}
      />
    </div>
  );
}
