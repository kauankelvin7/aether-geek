'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import type { MediaAsset } from '@/lib/domain';
import { IconGallery } from '@/design-system/icons';
import { Button } from '@/design-system/ui/Button';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Galeria editorial acessível com navegação por botões/teclado e créditos visíveis. */
export function Gallery({ items, title }: { items: MediaAsset[]; title?: string }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;

  const current = items[index];

  return (
    <section
      aria-label={title ?? 'Galeria de imagens'}
      className="my-8 border border-[var(--rule)] bg-[var(--paper-alt)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-2.5">
        <span className="inline-flex items-center gap-2 font-pixel text-[0.75rem] uppercase text-[var(--ink)]">
          <IconGallery size={16} className="text-[var(--ember)]" />
          {title ?? 'Galeria'}
        </span>
        <span className="font-mono text-xs text-[var(--ink-3)]">
          {index + 1} / {items.length}
        </span>
      </div>

      <div className="dither-lqip relative aspect-video w-full overflow-hidden">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          sizes="(max-width: 900px) 100vw, 760px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] px-4 py-3">
        <p className="min-w-0 flex-1 font-sans text-xs leading-relaxed text-[var(--ink-2)]">
          {current.caption}{' '}
          <span className="font-semibold text-[var(--ink)]">
            {t.article.coverPhoto}: {current.credit}.
          </span>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label={t.media.galleryPrev}
            onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
          >
            ←
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label={t.media.galleryNext}
            onClick={() => setIndex((i) => (i + 1) % items.length)}
          >
            →
          </Button>
        </div>
      </div>
    </section>
  );
}
