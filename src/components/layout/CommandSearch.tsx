'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SearchItem } from '@/lib/content';
import { IconArrowRight, IconClose, IconSearch } from '@/design-system/icons';
import { EmptySearchSprite } from '@/design-system/sprites/PixelSprites';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { localizeCategory } from '@/lib/i18n/localize';

interface CommandSearchProps {
  index: SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Command Palette de busca por teclado (Seção 6.1):
 * Ctrl/⌘+K abre, focus trap completo + inert no fundo, WAI-ARIA combobox/listbox,
 * resultados agrupados por editoria, ↑↓ + Enter navegam, Esc fecha e restaura foco.
 */
export function CommandSearch({ index, open, onOpenChange }: CommandSearchProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  useDialogAccessibility(open, dialogRef, close, inputRef);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(true);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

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

  const flatOrdered = useMemo(() => grouped.flatMap(([, items]) => items), [grouped]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const activeOptionId = flatOrdered[activeIdx]
    ? `command-search-opt-${flatOrdered[activeIdx].slug}`
    : undefined;

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (flatOrdered.length ? (prev + 1) % flatOrdered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) =>
        flatOrdered.length ? (prev - 1 + flatOrdered.length) % flatOrdered.length : 0,
      );
    } else if (e.key === 'Enter' && flatOrdered[activeIdx]) {
      e.preventDefault();
      const target = flatOrdered[activeIdx];
      close();
      router.push(`/materia/${target.slug}`);
    }
  }

  if (!open || !mounted) return null;

  let runningIndex = -1;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-[6vh] sm:px-4 sm:pt-[10vh]"
      style={{ background: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}
      role="dialog"
      aria-modal="true"
      aria-label={t.search.dialogLabel}
      onClick={close}
    >
      <div
        ref={dialogRef}
        className="surface-glass modal-surface-enter w-full max-w-2xl border border-[var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--rule)] px-4 py-3">
          <IconSearch size={20} className="text-[var(--ink-3)]" />
          <label htmlFor="command-search-input" className="sr-only">
            {t.search.dialogLabel}
          </label>
          <input
            id="command-search-input"
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-search-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={t.search.placeholder}
            className="w-full bg-transparent font-sans text-base text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            aria-label={t.utility.closeMenu}
            className="grid h-11 w-11 shrink-0 place-items-center border border-[var(--rule)] text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            <IconClose size={16} />
          </button>
        </div>

        <p aria-live="polite" className="sr-only">
          {filtered.length}{' '}
          {filtered.length === 1 ? t.search.resultsSingular : t.search.resultsPlural}
        </p>

        <div
          id="command-search-listbox"
          role="listbox"
          aria-label={t.search.dialogLabel}
          className="max-h-[58vh] overflow-y-auto px-4 py-3"
        >
          {grouped.length > 0 ? (
            <div className="space-y-4">
              {grouped.map(([groupName, items]) => (
                <div key={groupName} role="group" aria-label={groupName}>
                  <p className="border-b border-[var(--rule)] pb-1.5 font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
                    {groupName}
                  </p>
                  <ul className="divide-y divide-[var(--rule)]">
                    {items.map((item) => {
                      runningIndex += 1;
                      const isSelected = runningIndex === activeIdx;
                      return (
                        <li
                          key={item.slug}
                          id={`command-search-opt-${item.slug}`}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <Link
                            href={`/materia/${item.slug}`}
                            onClick={close}
                            className={`block px-2.5 py-2.5 transition-colors ${
                              isSelected
                                ? 'bg-[var(--paper-alt)] text-[var(--ink)]'
                                : 'hover:bg-[var(--paper-alt)]'
                            }`}
                          >
                            <span className="block font-display text-base font-bold leading-snug text-[var(--ink)]">
                              {item.title}
                            </span>
                            <span className="mt-0.5 line-clamp-1 block font-serif text-sm text-[var(--ink-2)]">
                              {item.subtitle}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <EmptySearchSprite size={48} />
              <p className="font-display text-lg font-bold text-[var(--ink)]">
                {t.search.emptyTitle}
              </p>
              <p className="max-w-sm font-sans text-sm text-[var(--ink-2)]">
                {t.search.emptyDesc}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rule)] bg-[var(--paper-alt)] px-4 py-2.5 font-mono text-xs text-[var(--ink-3)]">
          <span>{t.search.keyboardHint}</span>
          <Link
            href={query.trim() ? `/busca?q=${encodeURIComponent(query.trim())}` : '/busca'}
            onClick={close}
            className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-[var(--ink)] hover:text-[var(--ember)]"
          >
            {t.search.viewAllPage}
            <IconArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
