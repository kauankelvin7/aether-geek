'use client';

import React, { useEffect, useState } from 'react';
import { IconBookmark, IconBookmarkFilled } from '@/design-system/icons';
import { useToast } from '@/design-system/ui/Toast';
import { useI18n } from '@/lib/i18n/I18nProvider';

const STORAGE_KEY = 'aether-saved';

function readSaved(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

/** Botão Salvar editorial com ícone pixelado, aria-pressed e persistência local. */
export default function SaveButton({ slug, title }: { slug: string; title: string }) {
  const { t } = useI18n();
  const { notify } = useToast();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(slug));
  }, [slug]);

  function toggle() {
    const current = readSaved();
    const isNowSaved = !current.includes(slug);
    const next = isNowSaved ? [...current, slug] : current.filter((s) => s !== slug);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSaved(isNowSaved);
    notify(isNowSaved ? t.article.savedToast : t.article.removedToast);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `${t.article.removeSaved}: ${title}` : `${t.article.saveStory}: ${title}`}
      title={saved ? t.article.removeSaved : t.article.saveStory}
      className={`grid h-9 w-9 place-items-center border bg-[var(--paper)] transition-colors duration-[var(--dur-fast)] ${
        saved
          ? 'border-[var(--ember)] text-[var(--ember)]'
          : 'border-[var(--rule)] text-[var(--ink-2)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
      }`}
    >
      {saved ? <IconBookmarkFilled size={16} /> : <IconBookmark size={16} />}
    </button>
  );
}
