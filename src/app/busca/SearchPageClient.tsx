'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import type { SearchItem } from '@/lib/content';
import { formatDate, scoreLabel } from '@/lib/format';
import { Input } from '@/design-system/ui/Input';
import { Kicker } from '@/design-system/ui/Kicker';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { IconSearch } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeCategory } from '@/lib/i18n/localize';

export function SearchPageClient({
  index,
  initialQuery = '',
}: {
  index: SearchItem[];
  initialQuery?: string;
}) {
  const { locale, t } = useI18n();
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index;
    return index.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.editorias.some((e) => e.toLowerCase().includes(q)),
    );
  }, [query, index]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchItem[]>();
    for (const item of filtered) {
      const group = localizeCategory(item.category, t);
      const list = map.get(group) ?? [];
      list.push(item);
      map.set(group, list);
    }
    return Array.from(map.entries());
  }, [filtered, t]);

  return (
    <div className="mt-6">
      <div className="relative max-w-2xl">
        <label htmlFor="full-search-input" className="sr-only">
          {t.search.dialogLabel}
        </label>
        <IconSearch
          size={20}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-3)]"
        />
        <Input
          id="full-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          className="pl-11"
        />
      </div>

      <p aria-live="polite" className="mt-3 font-mono text-xs text-[var(--ink-3)]">
        {filtered.length}{' '}
        {filtered.length === 1 ? t.search.resultsSingular : t.search.resultsPlural}
      </p>

      {grouped.length > 0 ? (
        <div className="mt-8 space-y-10">
          {grouped.map(([group, items]) => (
            <section key={group} aria-label={group}>
              <div className="border-b-2 border-[var(--ink)] pb-2">
                <Kicker accent="ember">
                  {group} ({items.length})
                </Kicker>
              </div>
              <ul className="divide-y divide-[var(--rule)]">
                {items.map((item) => (
                  <li key={item.slug} className="py-4">
                    <Link href={`/materia/${item.slug}`} className="group block">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-display text-xl font-bold leading-snug text-[var(--ink)]">
                          <span className="headline-link">{item.title}</span>
                        </h2>
                        {typeof item.reviewScore === 'number' ? (
                          <span className="font-pixel text-xs text-[var(--ember)]">
                            {scoreLabel(item.reviewScore, locale)}/10
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 font-serif text-base text-[var(--ink-2)]">
                        {item.subtitle}
                      </p>
                      <p className="mt-1.5 font-mono text-xs text-[var(--ink-3)]">
                        {formatDate(item.publishedAt, locale)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState title={t.search.emptyTitle} description={t.search.emptyDesc} />
        </div>
      )}
    </div>
  );
}
