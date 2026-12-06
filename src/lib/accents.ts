/**
 * Acentos editoriais Aether DS (Direção A v1.0):
 * A paleta é sóbria (papel, tinta, filete) com brasa (--ember) como único
 * acento editorial, usado em no máximo 1 destaque por bloco.
 * Mantemos o contrato de função para compatibilidade com rotas existentes.
 */
export type AccentName = 'ether' | 'ember' | 'mint' | 'gilt' | 'sky';

export const EDITORIA_ACCENT: Record<string, AccentName> = {
  games: 'ember',
  cinema: 'ember',
  series: 'ember',
  tecnologia: 'ember',
  reviews: 'ember',
  anime: 'mint',
};

export function accentVar(accent: AccentName): string {
  return accent === 'mint' ? 'var(--moss)' : 'var(--ember)';
}

export function accentForEditorias(editorias: readonly string[]): AccentName {
  return EDITORIA_ACCENT[editorias[0]] ?? 'ember';
}
