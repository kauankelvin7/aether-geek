'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Article } from '@/lib/domain';
import { EDITORIAS_LIST, isEditoriaSlug } from '@/lib/editorias';
import { EmptyState } from '@/design-system/ui/EmptyState';
import { StoryCard } from './editorial/StoryCard';

const PAGE_SIZE = 6;

interface LatestGridProps {
  /** Matérias estritamente deduplicadas em relação aos blocos acima (D6). */
  posts: Article[];
  /** Lista completa da edição (para contagem nas abas e filtro explícito por editoria). */
  allPosts?: Article[];
  inFeedSlot?: React.ReactNode;
}

/**
 * C10 — Últimas Matérias:
 * - Filtro em abas de texto (sem pílulas) com contagem por editoria
 * - Estado sincronizado na URL (`?editoria=`)
 * - Na aba padrão "Todas", exibe estritamente as matérias ainda não mostradas acima (D6)
 * - Paginação explícita "Carregar mais" (sem scroll infinito)
 */
export default function LatestGrid({ posts, allPosts, inFeedSlot }: LatestGridProps) {
  const searchParams = useSearchParams();
  const pool = allPosts && allPosts.length > 0 ? allPosts : posts;

  const initialTab = (() => {
    const param = searchParams?.get('editoria');
    return param && isEditoriaSlug(param) ? param : 'todas';
  })();

  const [filter, setFilter] = useState<string>(initialTab);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const param = searchParams?.get('editoria');
    if (param && isEditoriaSlug(param)) {
      setFilter(param);
    }
  }, [searchParams]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { todas: pool.length };
    for (const ed of EDITORIAS_LIST) {
      map[ed.slug] =
        ed.slug === 'reviews'
          ? pool.filter((p) => Boolean(p.review) || p.editorias.includes('reviews')).length
          : pool.filter((p) => p.editorias.includes(ed.slug)).length;
    }
    return map;
  }, [pool]);

  const filters = useMemo(
    () => [
      { slug: 'todas', label: 'Todas', count: counts.todas },
      ...EDITORIAS_LIST.map((ed) => ({
        slug: ed.slug,
        label: ed.label,
        count: counts[ed.slug] ?? 0,
      })),
    ],
    [counts],
  );

  const filtered = useMemo(() => {
    if (filter === 'todas') return posts;
    if (filter === 'reviews') {
      return pool.filter((p) => Boolean(p.review) || p.editorias.includes('reviews'));
    }
    return pool.filter((p) => p.editorias.includes(filter as Article['editorias'][number]));
  }, [filter, posts, pool]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  function selectTab(slug: string) {
    setFilter(slug);
    setVisibleCount(PAGE_SIZE);
    try {
      const url = new URL(window.location.href);
      if (slug === 'todas') url.searchParams.delete('editoria');
      else url.searchParams.set('editoria', slug);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore in non-browser tests
    }
  }

  return (
    <div>
      {/* Abas de texto editorial (sem pílulas, sublinhado em acento) */}
      <div
        role="tablist"
        aria-label="Filtrar últimas matérias por editoria"
        className="rail-fade scrollbar-none -mx-4 flex flex-nowrap gap-1 overflow-x-auto border-b border-[var(--rule)] px-4 snap-x snap-mandatory min-[768px]:mx-0 min-[768px]:flex-wrap min-[768px]:overflow-visible min-[768px]:px-0"
      >
        {filters.map((f) => {
          const active = filter === f.slug;
          return (
            <button
              key={f.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTab(f.slug)}
              className={`inline-flex min-h-[44px] shrink-0 snap-start items-center gap-1.5 border-b-2 px-3 font-mono text-xs uppercase tracking-[0.06em] transition-colors ${
                active
                  ? 'border-[var(--accent-editorial)] font-semibold text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{f.label}</span>
              <span className="text-[11px]">({f.count})</span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {filtered.length} matérias encontradas
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {visible.map((post) => (
              <StoryCard key={post.id} post={post} variant="standard" showSave />
            ))}
          </div>

          {inFeedSlot ? <div>{inFeedSlot}</div> : null}

          {hasMore ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="min-h-[48px] w-full border border-[var(--ink)] bg-[var(--paper)] px-6 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--on-ink)] sm:w-auto"
              >
                Carregar mais matérias
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            title="Nenhuma matéria restante nesta editoria"
            description="Todas as matérias desta editoria já estão em destaque acima ou ainda entrarão na próxima pauta."
          />
        </div>
      )}
    </div>
  );
}
