'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconClose, IconGlobe, IconSliders, SectionIcon } from '@/design-system/icons';
import { BrandLogo } from '@/design-system/ui/Monogram';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { LOCALE_LABELS, SUPPORTED_LOCALES } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/I18nProvider';
import ThemeToggle from '../ThemeToggle';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  sections: Array<{ slug: string; label: string }>;
}

/**
 * Drawer mobile acessível (Seção 6.1 / 7.1 item 8):
 * portal no body + focus trap completo + inert em todo #app-shell + Esc fecha + restaura foco.
 */
export function MobileDrawer({ open, onClose, sections }: MobileDrawerProps) {
  const { t, locale, setPreference, setPreferencesOpen } = useI18n();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  useDialogAccessibility(open, drawerRef, onClose, closeBtnRef);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex md:hidden"
      style={{ background: 'color-mix(in srgb, var(--ink) 55%, transparent)' }}
      role="dialog"
      aria-modal="true"
      aria-label={t.utility.menu}
      onClick={onClose}
    >
      <div
        ref={drawerRef}
        className="flex h-full w-[min(86vw,340px)] flex-col overflow-y-auto border-r border-[var(--ink)] bg-[var(--paper)] p-5 transition-transform duration-[var(--dur-slow)] ease-[var(--ease-out)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
          <Link href="/" onClick={onClose} aria-label="Aether Geek">
            <BrandLogo monogramSize={24} wordmarkClassName="text-xl" />
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t.utility.closeMenu}
            className="grid h-10 w-10 place-items-center border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            <IconClose size={20} />
          </button>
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
          </ul>
        </nav>

        <nav aria-label={t.footer.aboutTitle} className="mt-6">
          <p className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-[var(--ink-3)]">
            {t.footer.aboutTitle}
          </p>
          <ul className="mt-2 space-y-1 font-sans text-sm">
            {[
              { href: '/sobre', label: t.nav.about },
              { href: '/equipe', label: t.nav.team },
              { href: '/correcoes', label: t.nav.corrections },
              { href: '/busca', label: t.nav.searchPage },
              { href: '/acessibilidade', label: t.nav.accessibility },
              { href: '/contato', label: t.nav.contact },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex min-h-[38px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]"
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
            <div className="flex gap-1">
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  aria-pressed={locale === loc}
                  onClick={() => setPreference(loc)}
                  className={`min-h-[34px] border px-2 font-pixel text-[0.7rem] ${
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
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 border border-[var(--rule)] px-3 font-sans text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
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
