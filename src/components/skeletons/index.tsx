import React from 'react';
import { Skeleton } from '@/design-system/ui/Skeleton';
import { IconPlay } from '@/design-system/icons';

export type StoryCardVariant =
  | 'lead'
  | 'secondary'
  | 'compact'
  | 'textOnly'
  | 'media'
  | 'video';

/**
 * SkeletonStoryCard (Seção 8): herda exatamente as proporções do card final
 * (aspect-ratio reservado, linhas de manchete 95%/80%/60%, kicker curto)
 * mantendo CLS próximo de 0.
 */
export function SkeletonStoryCard({ variant = 'secondary' }: { variant?: StoryCardVariant }) {
  if (variant === 'textOnly') {
    return (
      <div className="py-4" role="status" aria-busy="true" aria-label="Carregando matéria">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-2.5 h-5 w-[95%]" />
        <Skeleton className="mt-1.5 h-5 w-[75%]" />
        <Skeleton className="mt-2.5 h-3.5 w-[90%]" />
        <Skeleton className="mt-1.5 h-3.5 w-[60%]" />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex gap-4 py-4" role="status" aria-busy="true" aria-label="Carregando matéria">
        <div className="min-w-0 flex-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-5 w-[95%]" />
          <Skeleton className="mt-1.5 h-5 w-[65%]" />
          <Skeleton className="mt-2.5 h-3 w-28" />
        </div>
        <Skeleton className="aspect-[4/3] w-24 shrink-0 sm:w-28" />
      </div>
    );
  }

  if (variant === 'video') {
    return <SkeletonVideo />;
  }

  const isLead = variant === 'lead';
  return (
    <div role="status" aria-busy="true" aria-label="Carregando matéria">
      <Skeleton className={isLead ? 'aspect-[16/9] w-full' : 'aspect-[3/2] w-full'} />
      <Skeleton className="mt-3.5 h-3 w-24" />
      <Skeleton className={`mt-2.5 ${isLead ? 'h-8' : 'h-5'} w-[95%]`} />
      <Skeleton className={`mt-1.5 ${isLead ? 'h-8' : 'h-5'} w-[80%]`} />
      {isLead ? <Skeleton className="mt-1.5 h-8 w-[60%]" /> : null}
      <Skeleton className="mt-3 h-4 w-[92%]" />
      <Skeleton className="mt-1.5 h-4 w-[68%]" />
      <Skeleton className="mt-3 h-3 w-40" />
    </div>
  );
}

/** SkeletonVideo: 16:9 com ícone de play estático (Seção 8). */
export function SkeletonVideo() {
  return (
    <div role="status" aria-busy="true" aria-label="Carregando vídeo">
      <div className="skeleton-step relative aspect-video w-full">
        <div className="absolute inset-0 grid place-items-center text-[var(--ink-3)]">
          <span className="grid h-12 w-12 place-items-center border border-[var(--rule)] bg-[var(--paper)]">
            <IconPlay size={20} />
          </span>
        </div>
      </div>
      <Skeleton className="mt-3 h-3 w-20" />
      <Skeleton className="mt-2 h-5 w-[90%]" />
      <Skeleton className="mt-1.5 h-5 w-[65%]" />
    </div>
  );
}

/** SkeletonRail: trilha de matérias em alta / relacionadas. */
export function SkeletonRail({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-busy="true"
      aria-label="Carregando destaques"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-3 border-t border-[var(--rule)] pt-4">
          <Skeleton className="h-8 w-8 shrink-0" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2 h-4 w-[95%]" />
            <Skeleton className="mt-1.5 h-4 w-[70%]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** SkeletonReviewScore: reserva altura exata do medidor de 10 segmentos. */
export function SkeletonReviewScore() {
  return (
    <div
      className="border-y border-[var(--ink)] py-5"
      role="status"
      aria-busy="true"
      aria-label="Carregando nota da review"
    >
      <div className="flex items-baseline justify-between">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="mt-4 grid grid-cols-10 gap-1">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-full" />
        ))}
      </div>
    </div>
  );
}

/** SkeletonArticle: estrutura completa de página de matéria. */
export function SkeletonArticle() {
  return (
    <div className="mx-auto mt-10 max-w-reading" role="status" aria-busy="true" aria-label="Carregando artigo">
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-4 h-10 w-[95%]" />
      <Skeleton className="mt-2 h-10 w-[80%]" />
      <Skeleton className="mt-2 h-10 w-[60%]" />
      <Skeleton className="mt-4 h-5 w-[92%]" />
      <Skeleton className="mt-2 h-5 w-[70%]" />
      <Skeleton className="mt-6 h-px w-full" />
      <Skeleton className="mt-6 aspect-video w-full" />
      <div className="mt-8 space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[96%]" />
        <Skeleton className="h-4 w-[92%]" />
        <Skeleton className="h-4 w-[65%]" />
      </div>
    </div>
  );
}

/** SkeletonSearchResults: lista de resultados da busca. */
export function SkeletonSearchResults({ count = 5 }: { count?: number }) {
  return (
    <div className="divide-y divide-[var(--rule)]" role="status" aria-busy="true" aria-label="Buscando matérias">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="py-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-4 w-[90%]" />
          <Skeleton className="mt-1.5 h-3.5 w-[65%]" />
        </div>
      ))}
    </div>
  );
}
