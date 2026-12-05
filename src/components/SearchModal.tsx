'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SearchItem } from '@/lib/content';

/**
 * Busca rápida Ctrl+K (padrão GlassModal do KKMovies).
 * Um dos únicos lugares com backdrop-filter, pela regra de performance.
 */
export default function SearchModal({ index }: { index: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    document.body.classList.remove('no-scroll');
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') close();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  useEffect(() => {
    if (open) {
      document.body.classList.add('no-scroll');
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open ]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index;
    return index.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    );
  }, [query, index]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buscar matérias (Ctrl+K)"
        className="glass-badge hidden min-h-[44px] items-center gap-2 px-3.5 py-1.5 font-mono text-sm text-secondary transition-colors hover:text-primary sm:inline-flex"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        Buscar
        <kbd className="border border-line px-1.5 font-mono text-[11px]">Ctrl+K</kbd>
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buscar matérias"
        className="grid h-11 w-11 place-items-center text-secondary sm:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center px-3 pt-[6vh] sm:px-4 sm:pt-[10vh]"
          style={{ background: 'color-mix(in srgb, var(--bg-void) 82%, transparent)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Buscar matérias"
          onClick={close}
        >
          <div
            className="glass-panel w-full max-w-xl p-3 shadow-[6px_6px_0_var(--accent-ether)] sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <label htmlFor="search-input" className="sr-only">
              Buscar matérias
            </label>
            <input
              id="search-input"
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por jogo, filme, série, hardware..."
              className="w-full border border-line bg-void px-4 py-3 text-base text-primary placeholder:text-secondary focus:outline-none"
            />
            <p aria-live="polite" className="sr-only">
              {results.length} {results.length === 1 ? 'resultado' : 'resultados'} na busca
            </p>
            <ul className="mt-3 max-h-[56vh] space-y-1 overflow-y-auto">
              {results.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/materia/${p.slug}`}
                    onClick={close}
                    className="block px-3 py-2.5 transition-colors hover:bg-panelAlt"
                  >
                    <span className="font-pixel text-[0.62rem] text-accent2">
                      {p.category}
                    </span>
                    <span className="block font-medium leading-snug text-primary">{p.title}</span>
                  </Link>
                </li>
              ))}
              {results.length === 0 && (
                <li className="px-3 py-4 text-sm text-secondary">
                  Nada por aqui com esse termo. Tente o nome de um jogo, filme ou console.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
