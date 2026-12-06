'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bookmark, X } from 'lucide-react';
import { BRAND } from '@/lib/brand';
import { EDITORIAS_LIST } from '@/lib/editorias';
import { formatMastheadDate } from '@/lib/format';
import { EditoriaPixelIcon } from '@/design-system/icons/EditoriaPixelIcons';
import { Monogram } from '@/design-system/ui/Monogram';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import ThemeToggle from '../ThemeToggle';
import { useLenis } from './SmoothScroll';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  editionIsoDate: string;
}

/**
 * Drawer mobile em tela cheia (C03):
 * focus trap, Esc, data-lenis-prevent, lenis.stop()/start(), ícones pixel 16×16.
 */
export function MobileDrawer({ open, onClose, editionIsoDate }: MobileDrawerProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useDialogAccessibility({
    open,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: closeBtnRef,
  });

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => {
      lenis.start();
    };
  }, [open, lenis]);

  if (!open || typeof document === 'undefined') return null;

  const formattedDate = formatMastheadDate(new Date(editionIsoDate), 'pt-BR');

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        data-lenis-prevent
        className="modal-surface-enter flex h-full w-full max-w-sm flex-col overflow-y-auto border-r border-[var(--ink)] bg-[var(--surface-paper)]"
      >
        <div className="flex items-center justify-between border-b-2 border-[var(--ink)] px-5 py-4">
          <Link href="/" onClick={onClose} className="inline-flex items-center gap-2.5">
            <Monogram size={24} decorative />
            <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              {BRAND.name}
            </span>
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="grid h-11 w-11 place-items-center border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)]"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[var(--rule)] px-5 py-3">
          <time dateTime={editionIsoDate} className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-3)]">
            {formattedDate}
          </time>
        </div>

        <nav aria-label="Editorias" className="px-5 py-4">
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--ink-3)]">
            ▸ Editorias
          </p>
          <ul className="divide-y divide-[var(--rule)] border-y border-[var(--rule)]">
            {EDITORIAS_LIST.map((sec) => {
              const href = `/editoria/${sec.slug}`;
              const active = pathname === href;
              return (
                <li key={sec.slug}>
                  <Link
                    href={href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[48px] items-center justify-between font-mono text-sm font-semibold uppercase tracking-[0.06em] ${
                      active ? 'text-[var(--accent-editorial)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <EditoriaPixelIcon
                        slug={sec.slug}
                        size={16}
                        className="text-[var(--accent-editorial)]"
                      />
                      {sec.label}
                    </span>
                    <span aria-hidden="true" className="text-xs text-[var(--ink-3)]">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <nav aria-label="Institucional" className="px-5 py-2">
          <ul className="space-y-1 font-sans text-sm">
            {[
              { href: '/salvos', label: 'Matérias salvas', icon: true },
              { href: '/busca', label: 'Busca completa' },
              { href: '/sobre', label: 'Sobre e política editorial' },
              { href: '/equipe', label: 'Equipe editorial' },
              { href: '/correcoes', label: 'Correções' },
              { href: '/contato', label: 'Contato' },
              { href: '/jardim', label: 'Jardim Tipográfico' },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex min-h-[44px] items-center gap-2 text-[var(--ink-2)] hover:text-[var(--ink)]"
                >
                  {item.icon ? <Bookmark size={14} aria-hidden="true" /> : null}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto border-t border-[var(--rule)] px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <ThemeToggle />
            <a
              href="/#newsletter"
              onClick={onClose}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center border border-[var(--ink)] bg-[var(--ink)] px-3 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--on-ink)]"
            >
              Assinar
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
