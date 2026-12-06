'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Command } from 'cmdk';
import { useTheme } from 'next-themes';
import { Bookmark, Mail, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import type { SearchItem } from '@/lib/content';
import { EDITORIAS_LIST, editoriaKicker } from '@/lib/editorias';
import { EditoriaPixelIcon } from '@/design-system/icons/EditoriaPixelIcons';
import { useDialogAccessibility } from '@/design-system/ui/useDialogAccessibility';
import { getSavedMotionPreference, setMotionPreference } from '@/lib/motion';
import { trackEvent } from '@/components/analytics/Track';
import { useLenis } from './SmoothScroll';

const RECENT_KEY = 'aether-recent-searches';

interface CommandSearchProps {
  index: SearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * C04 — Paleta de busca Ctrl+K baseada em cmdk:
 * - Grupos: Recentes (localStorage), Matérias, Editorias, Ações (tema, movimento, newsletter, salvos)
 * - role="dialog", focus trap, foco devolvido ao fechar, data-lenis-prevent, lenis.stop()/start()
 */
export function CommandSearch({ index, open, onOpenChange }: CommandSearchProps) {
  const router = useRouter();
  const lenis = useLenis();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? '[]');
      if (Array.isArray(saved)) setRecent(saved.slice(0, 4));
    } catch {
      // ignore
    }
  }, [open]);

  // Atalho global Ctrl+K / Cmd+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => {
      lenis.start();
    };
  }, [open, lenis]);

  useDialogAccessibility({
    open,
    onClose: () => onOpenChange(false),
    containerRef: dialogRef,
    initialFocusRef: inputRef,
  });

  if (!open || typeof document === 'undefined') return null;

  function saveRecent(term: string) {
    const clean = term.trim();
    if (clean.length < 2) return;
    const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 4);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function navigateTo(href: string, searchLabel?: string) {
    if (searchLabel) {
      saveRecent(searchLabel);
      // Métrica: escolha de resultado na busca. O texto digitado NÃO é
      // enviado (pode conter dado pessoal); só o destino público e o slug.
      const slugMatch = href.match(/^\/materia\/([a-z0-9-]+)$/);
      trackEvent('search_submit', slugMatch?.[1], href);
    }
    onOpenChange(false);
    setQuery('');
    router.push(href);
  }

  function toggleThemeAction() {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    onOpenChange(false);
  }

  function toggleMotionAction() {
    const next = getSavedMotionPreference() === 'reduced' ? 'normal' : 'reduced';
    setMotionPreference(next);
    onOpenChange(false);
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/55 px-4 pt-[10vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Paleta de busca rápida"
        data-lenis-prevent
        className="modal-surface-enter w-full max-w-2xl border-2 border-[var(--ink)] bg-[var(--surface-paper)]"
      >
        <Command label="Buscar no Éter Geek" className="flex flex-col">
          <div className="flex items-center gap-3 border-b border-[var(--rule)] px-4 py-3">
            <Search size={18} aria-hidden="true" className="shrink-0 text-[var(--ink-3)]" />
            <Command.Input
              ref={inputRef}
              value={query}
              onValueChange={setQuery}
              placeholder="Buscar matérias, editorias ou ações..."
              className="w-full border-0 bg-transparent font-sans text-base text-[var(--ink)] placeholder:text-[var(--ink-3)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Fechar busca"
              className="grid h-9 w-9 shrink-0 place-items-center border border-[var(--rule)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <Command.List className="max-h-[60vh] overflow-y-auto p-3">
            <Command.Empty className="py-8 text-center font-serif text-sm text-[var(--ink-2)]">
              Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
            </Command.Empty>

            {query.trim() === '' && recent.length > 0 ? (
              <Command.Group
                heading="Buscas recentes"
                className="mb-3 [&_[cmdk-group-heading]]:mb-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--ink-3)]"
              >
                {recent.map((term) => (
                  <Command.Item
                    key={term}
                    value={`recente ${term}`}
                    onSelect={() => setQuery(term)}
                    className="flex cursor-pointer items-center justify-between px-3 py-2 font-mono text-xs text-[var(--ink-2)] aria-selected:bg-[var(--paper-alt)] aria-selected:text-[var(--ink)]"
                  >
                    <span>{term}</span>
                    <span className="text-[10px] text-[var(--ink-3)]">filtrar</span>
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}

            <Command.Group
              heading="Matérias"
              className="mb-3 [&_[cmdk-group-heading]]:mb-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--ink-3)]"
            >
              {index.map((item) => {
                const kicker = editoriaKicker(item.editorias[0]);
                return (
                  <Command.Item
                    key={item.slug}
                    value={`${item.title} ${item.subtitle} ${kicker}`}
                    onSelect={() => navigateTo(`/materia/${item.slug}`, query || item.title)}
                    className="flex cursor-pointer flex-col gap-0.5 border-b border-[var(--rule)]/50 px-3 py-2.5 aria-selected:bg-[var(--paper-alt)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-editorial)]">
                        [ {kicker} ]
                      </span>
                      {typeof item.reviewScore === 'number' ? (
                        <span className="font-pixel text-xs font-bold text-[var(--ink)]">
                          {item.reviewScore.toFixed(1).replace('.', ',')}/10
                        </span>
                      ) : null}
                    </div>
                    <span className="font-display text-base font-semibold leading-snug text-[var(--ink)]">
                      {item.title}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Group
              heading="Editorias"
              className="mb-3 [&_[cmdk-group-heading]]:mb-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--ink-3)]"
            >
              {EDITORIAS_LIST.map((sec) => (
                <Command.Item
                  key={sec.slug}
                  value={`editoria ${sec.label} ${sec.description}`}
                  onSelect={() => navigateTo(`/editoria/${sec.slug}`)}
                  className="flex cursor-pointer items-center justify-between px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <EditoriaPixelIcon
                      slug={sec.slug}
                      size={16}
                      className="text-[var(--accent-editorial)]"
                    />
                    {sec.label}
                  </span>
                  <span className="text-[11px] text-[var(--ink-3)]">Ir para seção →</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Ações"
              className="[&_[cmdk-group-heading]]:mb-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--ink-3)]"
            >
              <Command.Item
                value="acao alternar tema claro escuro"
                onSelect={toggleThemeAction}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2 font-sans text-sm text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun size={15} aria-hidden="true" />
                ) : (
                  <Moon size={15} aria-hidden="true" />
                )}
                Alternar tema ({resolvedTheme === 'dark' ? 'Claro' : 'Escuro'})
              </Command.Item>
              <Command.Item
                value="acao assinar newsletter"
                onSelect={() => navigateTo('/#newsletter')}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2 font-sans text-sm text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
              >
                <Mail size={15} aria-hidden="true" />
                Assinar newsletter semanal
              </Command.Item>
              <Command.Item
                value="acao materias salvas"
                onSelect={() => navigateTo('/salvos')}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2 font-sans text-sm text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
              >
                <Bookmark size={15} aria-hidden="true" />
                Abrir matérias salvas
              </Command.Item>
              <Command.Item
                value="acao jardim tipografico type garden rosas experimento"
                onSelect={() => navigateTo('/jardim')}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2 font-sans text-sm text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
              >
                <Sparkles size={15} aria-hidden="true" />
                Abrir Jardim Tipográfico (Type Garden)
              </Command.Item>
              <Command.Item
                value="acao alternar movimento reduzido animacoes"
                onSelect={toggleMotionAction}
                className="flex cursor-pointer items-center gap-2.5 px-3 py-2 font-sans text-sm text-[var(--ink)] aria-selected:bg-[var(--paper-alt)]"
              >
                <Sparkles size={15} aria-hidden="true" />
                Alternar preferência de movimento (Normal / Reduzido)
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between border-t border-[var(--rule)] bg-[var(--paper-sunk)] px-4 py-2 font-mono text-[11px] text-[var(--ink-3)]">
            <span>↑↓ navegar · Enter abrir · Esc fechar</span>
            <button
              type="button"
              onClick={() => navigateTo(query ? `/busca?q=${encodeURIComponent(query)}` : '/busca')}
              className="underline underline-offset-4 hover:text-[var(--ink)]"
            >
              Busca avançada →
            </button>
          </div>
        </Command>
      </div>
    </div>,
    document.body,
  );
}
