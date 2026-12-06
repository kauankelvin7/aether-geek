'use client';

import React, { useState } from 'react';
import { IconBookmark, IconBookmarkFilled } from '@/design-system/icons';
import { useToast } from '@/design-system/ui/Toast';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useSavedArticles } from './saved/useSavedArticles';

/**
 * Botão Salvar editorial (P0.3 / P1.1 / P2.1):
 * - Alvo clicável mínimo de 44x44px (Lei de Fitts)
 * - Persistência sincronizada em localStorage via useSavedArticles
 * - Micro-animação discreta de confirmação (.bookmark-pop) + feedback tátil active:scale-[0.97]
 * - Toast curto (~2.5s) com aria-live="polite"
 */
export default function SaveButton({ slug, title }: { slug: string; title: string }) {
  const { t } = useI18n();
  const { notify } = useToast();
  const { isSaved, toggle } = useSavedArticles();
  const [popping, setPopping] = useState(false);

  const saved = isSaved(slug);

  function handleToggle() {
    const isNowSaved = toggle(slug);
    if (isNowSaved) {
      setPopping(true);
      window.setTimeout(() => setPopping(false), 240);
    }
    notify(isNowSaved ? t.article.savedToast : t.article.removedToast, 2500);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? `${t.article.removeSaved}: ${title}` : `${t.article.saveStory}: ${title}`}
      title={saved ? t.article.removeSaved : t.article.saveStory}
      className={`grid h-11 w-11 min-h-[44px] min-w-[44px] place-items-center border bg-[var(--surface-paper)] transition-[border-color,color,transform] duration-[var(--dur-micro)] ease-[var(--ease-organic)] active:scale-[0.97] ${
        saved
          ? 'border-[var(--accent-editorial)] text-[var(--accent-editorial)]'
          : 'border-[var(--rule)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
      }`}
    >
      <span className={popping ? 'bookmark-pop inline-flex' : 'inline-flex'}>
        {saved ? <IconBookmarkFilled size={16} /> : <IconBookmark size={16} />}
      </span>
    </button>
  );
}
