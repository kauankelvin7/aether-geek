'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import type { SearchItem } from '@/lib/content';
import { BRAND } from '@/lib/brand';
import { EDITORIAS_LIST } from '@/lib/editorias';
import { formatMastheadDate } from '@/lib/format';
import { Monogram } from '@/design-system/ui/Monogram';
import { Rule } from '@/design-system/ui/Rule';
import ThemeToggle from '../ThemeToggle';
import { SavedHeaderLink } from '../saved/SavedHeaderLink';
import { CommandSearch } from './CommandSearch';
import { MastheadBrand } from './MastheadBrand';
import { MobileDrawer } from './MobileDrawer';

interface MastheadHeaderProps {
  searchIndex: SearchItem[];
  editionIsoDate: string;
}

/**
 * C01 + C03 — Dateline + Nameplate + Navegação Editorial + Header Compacto Sticky:
 * - Dateline sem "Edição nº N" (D7): data por extenso à esquerda, tagline à direita.
 * - Nameplate centralizado em Newsreader display caixa-alta + régua dupla.
 * - Nav em texto mono (sem pílulas), sublinhado deslizante de acento, Buscar Ctrl+K,
 *   ThemeToggle e botão Assinar sólido.
 * - Ao rolar além do nameplate, barra compacta fixa (~52px) com fundo glass e régua inferior.
 */
export function MastheadHeader({ searchIndex, editionIsoDate }: MastheadHeaderProps) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [compactVisible, setCompactVisible] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const navListRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  const formattedDate = useMemo(
    () => formatMastheadDate(new Date(editionIsoDate), 'pt-BR'),
    [editionIsoDate],
  );

  // Header compacto aparece quando o nameplate sai da tela
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const threshold = (headerRef.current?.offsetHeight ?? 200) + 12;
      setCompactVisible(window.scrollY > threshold);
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

  // Sublinhado deslizante na nav desktop (hover / ativo)
  function moveIndicator(target: HTMLElement | null) {
    const bar = indicatorRef.current;
    const list = navListRef.current;
    if (!bar || !list) return;
    if (!target) {
      const active = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) {
        bar.style.opacity = '0';
        return;
      }
      target = active;
    }
    const listRect = list.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    bar.style.opacity = '1';
    bar.style.transform = `translateX(${rect.left - listRect.left}px)`;
    bar.style.width = `${rect.width}px`;
  }

  useEffect(() => {
    moveIndicator(null);
  }, [pathname]);

  return (
    <>
      <header id="site-header" ref={headerRef} className="bg-[var(--surface-paper)]">
        {/* Dateline (desktop >= 768px): data por extenso à esquerda + tagline à direita (D7) */}
        <div className="hidden border-b border-[var(--rule)] min-[768px]:block">
          <div className="wrap flex min-h-9 items-center justify-between gap-4 py-1">
            <time
              dateTime={editionIsoDate}
              className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-3)]"
            >
              {formattedDate}
            </time>
            <p className="min-w-0 truncate text-right font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              {BRAND.subTagline}
            </p>
          </div>
        </div>

        {/* Nameplate centralizado (mobile < 768px: menu | ÉTER GEEK | busca) */}
        <div className="wrap py-3.5 min-[768px]:py-7">
          <div className="grid grid-cols-[44px_1fr_44px] items-center gap-2 min-[768px]:flex min-[768px]:flex-col min-[768px]:items-center min-[768px]:justify-center">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={drawerOpen}
              className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] min-[768px]:hidden"
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <div className="flex min-w-0 flex-col items-center text-center">
              <Link
                href="/"
                className="inline-block py-1"
              >
                <span className="inline-flex items-center gap-2 min-[768px]:hidden">
                  <Monogram size={20} decorative />
                  <MastheadBrand compact />
                </span>
                <span className="hidden min-[768px]:block">
                  <MastheadBrand />
                </span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar matérias (Ctrl+K)"
              data-header-search-trigger="true"
              className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] transition-colors hover:border-[var(--ink)] min-[768px]:hidden"
            >
              <Search size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Régua dupla jornalística */}
        <div className="wrap">
          <Rule variant="double" />
        </div>

        {/* C03: Barra de navegação mono + Buscar Ctrl+K + Tema + Assinar (desktop >= 768px) */}
        <div className="hidden border-b border-[var(--rule)] min-[768px]:block">
          <div className="wrap flex min-h-[48px] items-center justify-between gap-4">
            <nav aria-label="Editorias" className="relative">
              <div
                ref={navListRef}
                onMouseLeave={() => moveIndicator(null)}
                className="relative flex items-center gap-1"
              >
                {EDITORIAS_LIST.map((sec) => {
                  const href = `/editoria/${sec.slug}`;
                  const active = pathname === href;
                  return (
                    <Link
                      key={sec.slug}
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      data-track-type="nav_click"
                      data-target={href}
                      onMouseEnter={(e) => moveIndicator(e.currentTarget)}
                      onFocus={(e) => moveIndicator(e.currentTarget)}
                      className={`inline-flex min-h-[46px] items-center px-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors lg:px-3 lg:text-xs lg:tracking-[0.08em] ${
                        active
                          ? 'text-[var(--ink)]'
                          : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {sec.label}
                    </Link>
                  );
                })}
                <span
                  ref={indicatorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[var(--accent-editorial)] opacity-0 transition-[transform,width,opacity] duration-[var(--dur-2)] ease-[var(--ease-press)]"
                />
              </div>
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                data-header-search-trigger="true"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--rule)] bg-[var(--paper)] px-2.5 font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)] lg:px-3"
              >
                <Search size={14} aria-hidden="true" />
                <span>Buscar</span>
                <kbd
                  aria-hidden="true"
                  className="hidden border-l border-[var(--rule)] pl-2 font-mono text-[10px] text-[var(--ink-3)] lg:inline"
                >
                  Ctrl+K
                </kbd>
              </button>

              <SavedHeaderLink compact />

              <ThemeToggle compact />

              <a
                href="/#newsletter"
                className="inline-flex min-h-[44px] items-center border border-[var(--ink)] bg-[var(--ink)] px-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)] transition-colors hover:bg-[var(--accent-editorial)] hover:border-[var(--accent-editorial)] hover:text-[var(--on-ember)] lg:px-3.5"
              >
                Assinar
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* C03: Header compacto sticky (~52px) */}
      <div
        aria-hidden={!compactVisible}
        data-sticky-header="true"
        className={`surface-glass fixed inset-x-0 top-0 z-[75] h-[52px] border-b transition-[transform,opacity] duration-[var(--dur-2)] ease-[var(--ease-press)] ${
          compactVisible
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0'
        }`}
      >
        <div className="wrap flex h-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              tabIndex={compactVisible ? 0 : -1}
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu de navegação"
              className="grid h-11 w-11 shrink-0 place-items-center border border-[var(--rule)] text-[var(--ink)] min-[768px]:hidden"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <Link
              href="/"
              tabIndex={compactVisible ? 0 : -1}
              className="inline-flex items-center gap-2"
            >
              <Monogram size={22} decorative />
              <MastheadBrand compact />
            </Link>
          </div>

          <nav aria-label="Navegação rápida" className="hidden items-center gap-1 min-[768px]:flex">
            {EDITORIAS_LIST.map((sec) => {
              const href = `/editoria/${sec.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={sec.slug}
                  href={href}
                  tabIndex={compactVisible ? 0 : -1}
                  data-track-type="nav_click"
                  data-target={href}
                  className={`inline-flex h-[52px] items-center border-b-2 px-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? 'border-[var(--accent-editorial)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {sec.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={compactVisible ? 0 : -1}
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar matérias (Ctrl+K)"
              className="grid h-11 w-11 shrink-0 place-items-center border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              <Search size={15} aria-hidden="true" />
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
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} editionIsoDate={editionIsoDate} />
    </>
  );
}
