/**
 * Particionamento puro para quebrar monotonia abaixo da dobra em "Últimas matérias" (P1.2).
 * Alterna um bloco editorial assimétrico (1 destaque + coluna de Notas Rápidas / Briefs
 * separadas por filetes) seguido da grade de 3 colunas — sem remover nem duplicar matérias.
 */

export interface LatestPartition<T> {
  hasAsymmetricLead: boolean;
  spotlight: T | null;
  briefs: T[];
  grid: T[];
}

export function partitionLatestStories<T>(posts: readonly T[]): LatestPartition<T> {
  if (posts.length < 3) {
    return {
      hasAsymmetricLead: false,
      spotlight: null,
      briefs: [],
      grid: [...posts],
    };
  }

  const briefsCount = Math.min(3, posts.length - 1);
  return {
    hasAsymmetricLead: true,
    spotlight: posts[0],
    briefs: posts.slice(1, 1 + briefsCount),
    grid: posts.slice(1 + briefsCount),
  };
}
