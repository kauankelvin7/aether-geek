/**
 * Acentos por editoria (Design System Neo-Retrô v1.0, seção 3.2).
 * Módulo PURO, sem Node/fs — seguro para Client Components.
 * (O mapa editorial completo, EDITORIAS, vive em src/lib/content.ts.)
 */
export type AccentName = 'ether' | 'ember' | 'mint' | 'gilt' | 'sky';

export const EDITORIA_ACCENT: Record<string, AccentName> = {
  games: 'ember',
  cinema: 'gilt',
  series: 'ether',
  tecnologia: 'sky',
  reviews: 'gilt',
  anime: 'mint', // reservado — editoria futura
};

/** Variável CSS do acento (ex.: accentVar('ember') -> 'var(--accent-ember)'). */
export function accentVar(accent: AccentName): string {
  return `var(--accent-${accent})`;
}

/** Acento dominante a partir da lista de editorias de um post. */
export function accentForEditorias(editorias: readonly string[]): AccentName {
  return EDITORIA_ACCENT[editorias[0]] ?? 'ether';
}
