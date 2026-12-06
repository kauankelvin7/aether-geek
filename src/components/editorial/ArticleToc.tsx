'use client';

import React, { useEffect, useState } from 'react';
import type { TocHeading } from '@/lib/toc';
import { IconChevronDown } from '@/design-system/icons';
import { useI18n } from '@/lib/i18n/I18nProvider';

interface ArticleTocProps {
  headings: TocHeading[];
  variant?: 'inline' | 'rail';
}

/**
 * Sumário (Table of Contents) editorial para matérias longas (>= 3 subtítulos H2) (P2.3).
 * - variant="inline": colapsável no mobile/tablet (< 1280px)
 * - variant="rail": fixo lateral no desktop (>= 1280px) sem estreitar a coluna de leitura
 */
export function ArticleToc({ headings, variant = 'inline' }: ArticleTocProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (headings.length < 3 || typeof IntersectionObserver === 'undefined') return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: 0.1 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 3) return null;

  if (variant === 'rail') {
    return (
      <nav aria-label={t.article.tocTitle} className="sticky top-20 border-t-2 border-[var(--ink)] pt-4">
        <p className="font-pixel text-[0.72rem] uppercase tracking-[0.06em] text-[var(--accent-editorial)]">
          {t.article.tocTitle}
        </p>
        <ol className="mt-3 space-y-2 border-l border-[var(--rule)] pl-3">
          {headings.map((h) => {
            const active = activeId === h.id;
            return (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  aria-current={active ? 'location' : undefined}
                  className={`block py-0.5 font-sans text-xs leading-snug transition-colors ${
                    active
                      ? 'font-bold text-[var(--accent-editorial)]'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {h.text}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  return (
    <nav
      aria-label={t.article.tocTitle}
      className="mx-auto mt-8 max-w-reading border-y border-[var(--rule)] bg-[var(--surface-elevated)] px-4 py-3 xl:hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="article-toc-list"
        className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ink)] transition-transform duration-[var(--dur-fast)] active:scale-[0.99]"
      >
        <span>
          {t.article.tocTitle} ({headings.length})
        </span>
        <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold normal-case text-[var(--ink-2)]">
          <span>{open ? t.article.tocToggleClose : t.article.tocToggleOpen}</span>
          <IconChevronDown
            size={16}
            className={`transition-transform duration-[var(--dur-micro)] ease-[var(--ease-organic)] ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {open ? (
        <ol
          id="article-toc-list"
          className="mt-2 space-y-1 border-t border-[var(--rule)] pt-2.5 font-sans text-sm"
        >
          {headings.map((h, idx) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                onClick={() => setOpen(false)}
                className="flex min-h-[40px] items-center gap-2.5 text-[var(--ink-2)] hover:text-[var(--accent-editorial)]"
              >
                <span className="font-mono text-xs text-[var(--ink-3)]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{h.text}</span>
              </a>
            </li>
          ))}
        </ol>
      ) : null}
    </nav>
  );
}
