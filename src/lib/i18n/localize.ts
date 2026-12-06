import type { Dictionary } from './dictionaries';
import { EDITORIA_MAP, isEditoriaSlug, normalizeToEditoriaSlug, type EditoriaSlug } from '../editorias';

/**
 * Localiza o rótulo de editoria a partir do slug canônico ou rótulo de categoria (ADENDO-01 D5).
 * Nunca retorna "Cinema & Séries" nem "Tech".
 */
export function localizeEditoria(slug: EditoriaSlug, t?: Dictionary): string {
  if (!t) return EDITORIA_MAP[slug].label;
  return t.nav[slug] ?? EDITORIA_MAP[slug].label;
}

export function localizeCategory(category: string, t?: Dictionary): string {
  const slug = normalizeToEditoriaSlug(category);
  return localizeEditoria(slug, t);
}

export function localizeKicker(
  kicker: string | undefined,
  categoryOrSlug: string,
  t?: Dictionary,
): string {
  const raw = kicker?.trim();
  if (raw) {
    const lower = raw.toLowerCase();
    if (isEditoriaSlug(lower)) return localizeEditoria(lower, t);
    if (lower === 'tech' || lower === 'tecnologia') return localizeEditoria('tecnologia', t);
    if (lower === 'séries' || lower === 'series') return localizeEditoria('series', t);
    if (lower === 'cinema') return localizeEditoria('cinema', t);
    if (lower === 'games') return localizeEditoria('games', t);
    if (lower === 'reviews' || lower === 'review') return localizeEditoria('reviews', t);
    return raw;
  }
  return localizeCategory(categoryOrSlug, t);
}
