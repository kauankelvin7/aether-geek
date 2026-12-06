'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  SAVED_CHANGE_EVENT,
  SAVED_STORAGE_KEY,
  readSavedSlugs,
  removeSavedSlug,
  toggleSavedSlug,
  writeSavedSlugs,
} from '@/lib/saved-articles';

export function useSavedArticles() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(readSavedSlugs());
    sync();

    const onStorage = (e: StorageEvent) => {
      if (e.key === SAVED_STORAGE_KEY) sync();
    };
    window.addEventListener(SAVED_CHANGE_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SAVED_CHANGE_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggle = useCallback((slug: string): boolean => {
    const current = readSavedSlugs();
    const { next, saved } = toggleSavedSlug(current, slug);
    writeSavedSlugs(next);
    setSlugs(next);
    return saved;
  }, []);

  const remove = useCallback((slug: string) => {
    const next = removeSavedSlug(readSavedSlugs(), slug);
    writeSavedSlugs(next);
    setSlugs(next);
  }, []);

  const clear = useCallback(() => {
    writeSavedSlugs([]);
    setSlugs([]);
  }, []);

  const isSaved = useCallback((slug: string) => slugs.includes(slug), [slugs]);

  return { slugs, count: slugs.length, isSaved, toggle, remove, clear };
}
