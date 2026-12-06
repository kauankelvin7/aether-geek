import React from 'react';
import { Monogram } from '@/design-system/ui/Monogram';

/**
 * Fallback editorial sóbrio (Direção A v1.0):
 * exibido apenas se a imagem oficial falhar ao carregar.
 */
export default function EditorialCoverArt({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  return (
    <div
      role="img"
      aria-label={title}
      data-fallback="editorial"
      className="dither-lqip flex h-full w-full flex-col justify-between overflow-hidden border border-[var(--rule)] p-5"
    >
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[0.75rem] uppercase tracking-[0.06em] text-[var(--ember)]">
          {category}
        </span>
        <Monogram size={24} decorative />
      </div>
      <span className="line-clamp-3 font-display text-xl font-bold leading-snug text-[var(--ink)]">
        {title}
      </span>
    </div>
  );
}
