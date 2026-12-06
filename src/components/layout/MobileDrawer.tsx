'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconClose, IconGlobe, IconSliders, SectionIcon } from '@/design-system/icons';
import { BrandLogo } from '@/design-system/ui/Monogram';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { formatMastheadDate } from '@/lib/format';
import { LOCALE_LABELS, SUPPORTED_LOCALES } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/I18nProvider';
import ThemeToggle from '../ThemeToggle';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  sections: Array<{ slug: string; label: string }>;
  editionNumber: number;
  editionIsoDate: string;
}

/**
 * Drawer mobile acessível (P0.3 / Apple HIG):
 * agrupa controles secundários no mobile (< 768px): data, edição, idioma, tema e preferências.
 * Todos os alvos interativos respeitam área mínima de 44x44px (Lei de Fitts).
 */
export function MobileDrawer({
  open,
  onClose,
  sections,
  editionNumber,
  editionIsoDate,
}: MobileDrawerProps) {
  const { t, locale, setPreference, setPreferencesOpen } = useI18n();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useDialogAccessibility(open, drawerRef, onClose, closeBtnRef);

  const formattedDate = useMemo(
    () => formatMastheadDate(new Date(editionIsoDate), locale),
    [editionIsoDate, locale],
  );

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex min-[768px]:hidden"
      style={{ background: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}
      role="dialog"
      aria-modal="true"
      aria-label={t.utility.menu}
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className="surface-glass modal-surface-enter flex h-full w-[min(86vw,340px)] flex-col overflow-y-auto border-r border-[var(--ink)] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <Link href="/" onClick={onClose} aria-label={t.utility.homeAria}>
            <BrandLogo monogramSize={24} wordmarkClassName="text-xl" />
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.utility.closeMenu}
            className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)]"
          >
            <IconClose size={20} />
          </button>
        </div>

        {/* Metadados da edição (movidos da barra superior no mobile < 768px) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3">
          <time dateTime={editionIsoDate} className="font-sans text-xs font-medium text-[var(--ink-2)]">
            {formattedDate}
          </time>
          <span className="font-pixel text-[0.72rem] uppercase tracking-[0.04em] text-[var(--ink-3)]">
            {t.editionLabel} {editionNumber}
          </span>
        </div>

        <nav aria-label={t.footer.sectionsTitle} className="mt-4">
          <p className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
            {t.footer.sectionsTitle}
          </p>
          <ul className="mt-2 divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            <li>
              <Link
                href="/"
                onClick={onClose}
                aria-current={pathname === '/' ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between font-display text-lg font-bold ${
                  pathname === '/' ? 'text-[var(--ember)]' : 'text-[var(--ink)]'
                }`}
              >
                {t.nav.home}
              </Link>
            </li>
            {sections.map((sec) => {
              const href = `/editoria/${sec.slug}`;
              const active = pathname === href;
              return (
                <li key={sec.slug}>
                  <Link
                    href={href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-3 font-display text-lg font-bold ${
                      active ? 'text-[var(--ember)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    <SectionIcon slug={sec.slug} size={16} className="text-[var(--ink-3)]" />
                    {sec.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/salvos"
                onClick={onClose}
                aria-current={pathname === '/salvos' ? 'page' : undefined}
                className={`flex min-h-[44px] items-center justify-between font-display text-lg font-bold ${
                  pathname === '/salvos' ? 'text-[var(--ember)]' : 'text-[var(--ink)]'
                }`}
              >
                {t.nav.saved}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t.footer.aboutTitle} className="mt-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            {t.footer.aboutTitle}
          </p>
          <ul className="mt-2 space-y-0.5 font-sans text-sm">
            {[
              { href: '/sobre', label: t.nav.about },
              { href: '/equipe', label: t.nav.team },
              { href: '/correcoes', label: t.nav.corrections },
              { href: '/busca', label: t.nav.searchPage },
              { href: '/cookies', label: t.nav.cookies },
              { href: '/acessibilidade', label: t.nav.accessibility },
              { href: '/contato', label: t.nav.contact },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex min-h-[44px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto border-t border-[var(--rule)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-mono text-xs text-[var(--ink-3)]">
              <IconGlobe size={16} />
              {t.utility.language}
            </span>
            <div className="flex gap-1.5">
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  aria-pressed={locale === loc}
                  onClick={() => setPreference(loc)}
                  className={`min-h-[44px] min-w-[44px] border px-2 font-pixel text-[0.7rem] transition-[background-color,border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] ${
                    locale === loc
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--on-ink)]'
                      : 'border-[var(--rule)] text-[var(--ink-2)]'
                  }`}
                >
                  {LOCALE_LABELS[loc].short}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setPreferencesOpen(true);
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 border border-[var(--rule)] bg-[var(--paper)] px-3 font-sans text-xs font-semibold text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)]"
            >
              <IconSliders size={16} />
              {t.utility.preferences}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
