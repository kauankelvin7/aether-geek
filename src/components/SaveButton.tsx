'use client';

import { useEffect, useState } from 'react';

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

/**
 * Botão Salvar dos cards (DS v1.0, seções 2 e 3.5): funcional, persistido
 * em localStorage ('aether-saved' = array de slugs), com aria-pressed.
 * Alvo de toque de 36px (mínimo do DS para controles críticos).
 */
export default function SaveButton({ slug, title }: { slug: string; title: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(readSaved().includes(slug));
  }, [slug]);

  function toggle() {
    const current = readSaved();
    const next = current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [...current, slug];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next.includes(slug));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remover dos salvos: ${title}` : `Salvar matéria: ${title}`}
      title={saved ? 'Salvo — clique para remover' : 'Salvar para ler depois'}
      className={`glass-badge grid h-9 w-9 place-items-center font-mono text-base font-bold transition-colors ${
        saved ? 'text-mint' : 'text-primary hover:text-mint'
      }`}
    >
      <span aria-hidden="true">{saved ? '✓' : '+'}</span>
    </button>
  );
}
