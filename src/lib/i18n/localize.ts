import type { Dictionary } from './dictionaries';

const CATEGORY_MAP: Record<string, keyof Dictionary['categories']> = {
  games: 'Games',
  'cinema & séries': 'Cinema & Séries',
  'cinema & series': 'Cinema & Séries',
  cinema: 'Cinema & Séries',
  séries: 'Cinema & Séries',
  series: 'Cinema & Séries',
  tech: 'Tech',
  tecnologia: 'Tech',
  reviews: 'Reviews',
  review: 'Reviews',
};

/**
 * Localiza o rótulo de categoria/editoria de interface (ex.: "Cinema & Séries" -> "Cinema & Series")
 * sem alterar nenhum texto editorial armazenado em content/posts/.
 */
export function localizeCategory(category: string, t: Dictionary): string {
  const key = CATEGORY_MAP[category.trim().toLowerCase()];
  if (key) return t.categories[key];
  return category;
}

export function localizeKicker(
  kicker: string | undefined,
  category: string,
  t: Dictionary,
): string {
  const raw = kicker?.trim();
  if (!raw) return localizeCategory(category, t);
  const mapped = CATEGORY_MAP[raw.toLowerCase()];
  if (mapped) return t.categories[mapped];
  return raw;
}
