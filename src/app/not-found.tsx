'use client';

import Link from 'next/link';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { useI18n } from '@/lib/i18n/I18nProvider';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="mx-auto my-16 max-w-2xl">
      <EmptyState
        variant="not-found"
        title={`404 — ${t.states.notFoundTitle}`}
        description={t.states.notFoundDesc}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-[var(--ink)] px-5 py-2 font-sans text-sm font-semibold text-[var(--on-ink)] transition-transform duration-[var(--dur-fast)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
            >
              {t.states.backHome}
            </Link>
            <Link
              href="/busca"
              className="inline-flex min-h-[44px] items-center border border-[var(--rule)] bg-[var(--paper)] px-5 py-2 font-sans text-sm font-semibold text-[var(--ink)] transition-transform duration-[var(--dur-fast)] active:scale-[0.97] hover:border-[var(--ink)]"
            >
              {t.states.searchArchive}
            </Link>
          </div>
        }
      />
    </div>
  );
}
