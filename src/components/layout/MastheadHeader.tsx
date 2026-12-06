'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SearchItem } from '@/lib/content';
import { formatMastheadDate } from '@/lib/format';
import { LOCALE_LABELS } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/I18nProvider';
import {
  IconChevronDown,
  IconGlobe,
  IconMenu,
  IconNewsletter,
  IconSearch,
  IconSliders,
} from '@/design-system/icons';
import { BrandLogo, Monogram } from '@/design-system/ui/Monogram';
import { Rule } from '@/design-system/ui/Rule';
import ThemeToggle from '../ThemeToggle';
import { SavedHeaderLink } from '../saved/SavedHeaderLink';
import { CommandSearch } from './CommandSearch';
import { MobileDrawer } from './MobileDrawer';

interface MastheadHeaderProps {
  searchIndex: SearchItem[];
  editionNumber: number;
  editionIsoDate: string;
}

/**
 * Header editorial em três camadas (P0.3 / P1.1 / P3.1):
 * - Em telas < 768px: topo limpo com menu, logotipo e busca (controles secundários na gaveta).
 * - Em telas >= 768px: barra utilitária, masthead centralizado e barra de editorias.
 * - Barra compacta sticky com superfície funcional Liquid Glass quente e fallback opaco.
 * - Âncora fixa #site-header para exclusão estável no Google Auto Ads.
 */
export function MastheadHeader({
  searchIndex,
  editionNumber,
  editionIsoDate,
}: MastheadHeaderProps) {
  const pathname = usePathname();
  const { t, locale, setPreferencesOpen } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [compactVisible, setCompactVisible] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const sections = useMemo(
    () => [
      { slug: 'games', label: t.nav.games },
      { slug: 'cinema', label: t.nav.cinema },
      { slug: 'series', label: t.nav.series },
      { slug: 'tecnologia', label: t.nav.tecnologia },
      { slug: 'reviews', label: t.nav.reviews },
    ],
    [t],
  );

  const formattedDate = useMemo(
    () => formatMastheadDate(new Date(editionIsoDate), locale),
    [editionIsoDate, locale],
  );

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      const threshold = (headerRef.current?.offsetHeight ?? 210) + 24;
      setCompactVisible(y > threshold);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  return (
    <>
      <header id="site-header" ref={headerRef} className="bg-[var(--surface-paper)]">
        {/* Camada 1: Barra utilitária — visível em >= 768px (oculta no mobile para topo limpo) */}
        <div className="hidden border-b border-[var(--rule)] min-[768px]:block">
          <div className="wrap flex min-h-[48px] items-center justify-between gap-3 py-1">
            <div className="flex min-w-0 items-center gap-3">
              <time
                dateTime={editionIsoDate}
                className="truncate font-sans text-xs font-medium text-[var(--ink-2)]"
              >
                {formattedDate}
              </time>
              <span aria-hidden="true" className="text-[var(--rule)]">
                |
              </span>
              <span className="shrink-0 font-pixel text-[0.75rem] uppercase tracking-[0.04em] text-[var(--ink-3)]">
                {t.editionLabel} {editionNumber}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                title={t.utility.searchAria}
                data-header-search-trigger="true"
                className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-3 font-sans text-xs font-medium text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                <IconSearch size={16} />
                <span>{t.utility.search}</span>
                <kbd
                  aria-hidden="true"
                  className="hidden border-l border-[var(--rule)] pl-1.5 font-mono text-[10px] text-[var(--ink-3)] lg:inline"
                >
                  Ctrl+K
                </kbd>
              </button>

              <SavedHeaderLink />

              <button
                type="button"
                onClick={() => setPreferencesOpen(true)}
                title={t.utility.preferencesAria}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-sans text-xs font-semibold text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                <IconGlobe size={16} />
                <span aria-hidden="true" className="font-pixel text-[0.7rem]">
                  {LOCALE_LABELS[locale].short}
                </span>
                <span className="hidden lg:inline">{t.utility.preferences}</span>
                <span className="sr-only lg:hidden">{t.utility.preferences}</span>
              </button>

              <ThemeToggle compact />

              <a
                href="/#newsletter"
                className="inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--ink)] bg-[var(--ink)] px-3.5 font-sans text-xs font-semibold text-[var(--on-ink)] transition-[background-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:bg-[var(--ink-2)]"
              >
                <IconNewsletter size={16} />
                {t.utility.newsletter}
              </a>
            </div>
          </div>
        </div>

        {/* Camada 2: Masthead centralizado (mobile < 768px: menu 44x44 | logo | salvos + busca 44x44) */}
        <div className="wrap py-3.5 min-[768px]:py-6">
          <div className="grid grid-cols-[44px_1fr_auto] items-center gap-2 min-[768px]:flex min-[768px]:flex-col min-[768px]:items-center min-[768px]:justify-center">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t.utility.menu}
              aria-expanded={drawerOpen}
              className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] min-[768px]:hidden"
            >
              <IconMenu size={20} />
            </button>

            <div className="flex min-w-0 flex-col items-center text-center">
              <Link href="/" aria-label={t.utility.homeAria} className="inline-flex items-center">
                <BrandLogo
                  monogramSize={48}
                  className="hidden min-[768px]:inline-flex"
                  wordmarkClassName="text-[var(--text-masthead)]"
                />
                <BrandLogo
                  monogramSize={24}
                  className="min-[768px]:hidden"
                  wordmarkClassName="text-[1.15rem] min-[380px]:text-[1.35rem]"
                />
              </Link>
              <p className="mt-1.5 hidden font-serif text-sm italic text-[var(--ink-2)] min-[768px]:block">
                {t.siteTagline}
              </p>
            </div>

            <div className="flex items-center gap-1 min-[768px]:hidden">
              <SavedHeaderLink compact />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t.utility.searchAria}
                data-header-search-trigger="true"
                className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-[border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)]"
              >
                <IconSearch size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="wrap">
          <Rule variant="double" />
        </div>

        {/* Camada 3: Navegação de editorias + "Mais" */}
        <nav
          aria-label={t.footer.sectionsTitle}
          className="hidden border-b border-[var(--rule)] min-[768px]:block"
        >
          <div className="wrap flex items-center justify-center gap-1">
            {sections.map((sec) => {
              const href = `/editoria/${sec.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={sec.slug}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[44px] items-center border-b-[3px] px-4 font-sans text-[0.875rem] font-semibold tracking-[0.01em] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-organic)] ${
                    active
                      ? 'border-[var(--ember)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-2)] hover:border-[var(--rule)] hover:text-[var(--ink)]'
                  }`}
                >
                  {sec.label}
                </Link>
              );
            })}

            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-controls="nav-more-disclosure"
                className="inline-flex min-h-[44px] items-center gap-1 border-b-[3px] border-transparent px-4 font-sans text-[0.875rem] font-semibold text-[var(--ink-2)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-organic)] hover:text-[var(--ink)]"
              >
                {t.nav.more}
                <IconChevronDown size={16} />
              </button>
              {moreOpen ? (
                <ul
                  id="nav-more-disclosure"
                  className="surface-glass modal-surface-enter absolute right-0 top-full z-[70] mt-px w-60 border border-[var(--ink)] py-1"
                >
                  {[
                    { href: '/sobre', label: t.nav.about },
                    { href: '/equipe', label: t.nav.team },
                    { href: '/correcoes', label: t.nav.corrections },
                    { href: '/busca', label: t.nav.searchPage },
                    { href: '/cookies', label: t.nav.cookies },
                    { href: '/acessibilidade', label: t.nav.accessibility },
                    { href: '/contato', label: t.nav.contact },
                    { href: '/rss.xml', label: t.nav.rss },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-2.5 font-sans text-sm text-[var(--ink-2)] hover:bg-[var(--paper-alt)] hover:text-[var(--ink)]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </nav>
      </header>

      {/* Barra compacta sticky — superfície funcional Liquid Glass quente (CLS = 0) */}
      <div
        aria-hidden={!compactVisible}
        data-sticky-header="true"
        className={`surface-glass fixed inset-x-0 top-0 z-[75] h-[56px] border-b transition-[transform,opacity] duration-[var(--dur-micro)] ease-[var(--ease-organic)] ${
          compactVisible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0'
        }`}
      >
        <div className="wrap flex h-full items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              tabIndex={compactVisible ? 0 : -1}
              onClick={() => setDrawerOpen(true)}
              aria-label={t.utility.menu}
              className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-transform duration-[var(--dur-fast)] active:scale-[0.97] min-[768px]:hidden"
            >
              <IconMenu size={20} />
            </button>
            <Link
              href="/"
              tabIndex={compactVisible ? 0 : -1}
              aria-label={t.utility.homeAria}
              className="inline-flex items-center gap-2.5"
            >
              <Monogram size={24} decorative />
              <span className="font-display text-lg font-black tracking-[-0.02em] text-[var(--ink)]">
                Éter Geek
              </span>
            </Link>
          </div>

          <nav
            aria-label={t.utility.quickNavAria}
            className="hidden items-center gap-1 min-[768px]:flex"
          >
            {sections.map((sec) => {
              const href = `/editoria/${sec.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={sec.slug}
                  href={href}
                  tabIndex={compactVisible ? 0 : -1}
                  className={`inline-flex h-[56px] items-center border-b-[3px] px-3 font-sans text-xs font-semibold uppercase tracking-[0.04em] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-organic)] ${
                    active
                      ? 'border-[var(--ember)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {sec.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <SavedHeaderLink compact tabIndex={compactVisible ? 0 : -1} />
            <button
              type="button"
              tabIndex={compactVisible ? 0 : -1}
              onClick={() => setSearchOpen(true)}
              aria-label={t.utility.searchAria}
              className="grid h-11 w-11 place-items-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              <IconSearch size={16} />
            </button>
            <button
              type="button"
              tabIndex={compactVisible ? 0 : -1}
              onClick={() => setPreferencesOpen(true)}
              aria-label={t.utility.preferencesAria}
              className="hidden h-11 w-11 place-items-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-organic)] active:scale-[0.97] hover:border-[var(--ink)] hover:text-[var(--ink)] min-[768px]:grid"
            >
              <IconSliders size={16} />
            </button>
            {compactVisible ? (
              <div className="hidden min-[768px]:block">
                <ThemeToggle compact />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <CommandSearch index={searchIndex} open={searchOpen} onOpenChange={setSearchOpen} />
      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sections={sections}
        editionNumber={editionNumber}
        editionIsoDate={editionIsoDate}
      />
    </>
  );
}
