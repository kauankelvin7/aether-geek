/**
 * Mapa único de editorias — fonte única de verdade (ADENDO-01 D5 / Critério 5.3).
 * Elimina os rótulos legados "CINEMA & SÉRIES" e "TECH".
 * Cada matéria pertence a exatamente uma editoria canônica.
 */

export const EDITORIA_SLUGS = ['games', 'cinema', 'series', 'tecnologia', 'reviews'] as const;

export type EditoriaSlug = (typeof EDITORIA_SLUGS)[number];

export interface EditoriaDefinition {
  slug: EditoriaSlug;
  label: string;
  kicker: string;
  description: string;
}

export const EDITORIA_MAP: Record<EditoriaSlug, EditoriaDefinition> = {
  games: {
    slug: 'games',
    label: 'Games',
    kicker: 'GAMES',
    description: 'Lançamentos, hardware de consoles e a indústria de jogos, sem hype vazio.',
  },
  cinema: {
    slug: 'cinema',
    label: 'Cinema',
    kicker: 'CINEMA',
    description: 'Filmes, diretores e bilheteria com contexto, direto das fontes primárias.',
  },
  series: {
    slug: 'series',
    label: 'Séries',
    kicker: 'SÉRIES',
    description: 'Séries, animações e streaming analisados como obra, não como algoritmo.',
  },
  tecnologia: {
    slug: 'tecnologia',
    label: 'Tecnologia',
    kicker: 'TECNOLOGIA',
    description: 'Hardware, computação espacial e produtos que mudam o uso real.',
  },
  reviews: {
    slug: 'reviews',
    label: 'Reviews',
    kicker: 'REVIEWS',
    description: 'Análises com nota, prós, contras e veredito. Sem nota comprada.',
  },
};

export const EDITORIAS_LIST: readonly EditoriaDefinition[] = EDITORIA_SLUGS.map(
  (slug) => EDITORIA_MAP[slug],
);

export function isEditoriaSlug(value: string): value is EditoriaSlug {
  return (EDITORIA_SLUGS as readonly string[]).includes(value);
}

export function getEditoria(slug: string): EditoriaDefinition | undefined {
  return isEditoriaSlug(slug) ? EDITORIA_MAP[slug] : undefined;
}

/** Resolve o label oficial (ex.: "Tecnologia", "Séries") a partir do slug canônico. */
export function editoriaLabel(slug: EditoriaSlug): string {
  return EDITORIA_MAP[slug].label;
}

/** Resolve o kicker canônico em caixa alta (ex.: "TECNOLOGIA", "SÉRIES"). */
export function editoriaKicker(slug: EditoriaSlug): string {
  return EDITORIA_MAP[slug].kicker;
}

/**
 * Converte rótulos legados ("Tech", "Cinema & Séries") ou slugs para o slug canônico.
 * Usado apenas como camada defensiva em filtros/compatibilidade.
 */
export function normalizeToEditoriaSlug(input: string, fallback: EditoriaSlug = 'games'): EditoriaSlug {
  const clean = input.trim().toLowerCase();
  if (isEditoriaSlug(clean)) return clean;
  if (clean === 'tech' || clean === 'tecnologia') return 'tecnologia';
  if (clean === 'séries' || clean === 'series') return 'series';
  if (clean === 'cinema') return 'cinema';
  if (clean === 'review' || clean === 'reviews') return 'reviews';
  if (clean === 'games' || clean === 'game') return 'games';
  return fallback;
}
