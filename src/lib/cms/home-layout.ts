import type { Article, DensityMode, HomeEdition, HomeLayoutConfig } from '../domain';

/**
 * Calcula o modo de densidade da capa (Seção 5.6):
 * - Rica: 12 ou mais matérias
 * - Média: 6 a 11 matérias
 * - Enxuta: menos de 6 matérias (sem coluna lateral, lead maior)
 */
export function resolveDensityMode(count: number): DensityMode {
  if (count >= 12) return 'rich';
  if (count >= 6) return 'medium';
  return 'lean';
}

/**
 * Monta a edição da capa com curadoria por slots nomeados, fallback automático
 * e deduplicação estrita por ID no servidor (Seção 5.6 / 9.1):
 * uma matéria NUNCA aparece duas vezes na mesma capa.
 */
export function buildHomeEdition(
  publishedPosts: readonly Article[],
  config: HomeLayoutConfig = { editionNumber: 1 },
): HomeEdition {
  const density = resolveDensityMode(publishedPosts.length);
  const usedIds = new Set<string>();

  const takeBySlug = (slug?: string): Article | null => {
    if (!slug) return null;
    const hit = publishedPosts.find((p) => p.slug === slug && !usedIds.has(p.id));
    if (hit) usedIds.add(hit.id);
    return hit ?? null;
  };

  const takeMatching = (predicate: (p: Article) => boolean): Article | null => {
    const hit = publishedPosts.find((p) => !usedIds.has(p.id) && predicate(p));
    if (hit) usedIds.add(hit.id);
    return hit ?? null;
  };

  const takeMany = (
    preferredSlugs: readonly string[] | undefined,
    limit: number,
    fallbackPredicate?: (p: Article) => boolean,
  ): Article[] => {
    const picked: Article[] = [];
    if (preferredSlugs) {
      for (const slug of preferredSlugs) {
        if (picked.length >= limit) break;
        const item = takeBySlug(slug);
        if (item) picked.push(item);
      }
    }
    if (fallbackPredicate) {
      while (picked.length < limit) {
        const item = takeMatching(fallbackPredicate);
        if (!item) break;
        picked.push(item);
      }
    }
    while (picked.length < limit) {
      const item = takeMatching(() => true);
      if (!item) break;
      picked.push(item);
    }
    return picked;
  };

  // 1. Lead principal
  const lead =
    takeBySlug(config.leadSlug) ??
    takeMatching((p) => p.isHero) ??
    takeMatching(() => true);

  // 2. Review em destaque (somente se realmente tiver bloco review, deduplicada em relação à lead)
  const featuredReview =
    (config.featuredReviewSlug
      ? takeMatching((p) => p.slug === config.featuredReviewSlug && Boolean(p.review))
      : null) ??
    takeMatching((p) => p.isFeaturedReview && Boolean(p.review)) ??
    takeMatching((p) => Boolean(p.review));

  let column: Article[] = [];
  let secondary: Article[] = [];
  let trending: Article[] = [];
  let latest: Article[] = [];

  if (density === 'lean') {
    // Menos de 6 matérias: sem coluna lateral, lead maior e lista enxuta abaixo
    latest = publishedPosts.filter((p) => !usedIds.has(p.id));
    latest.forEach((p) => usedIds.add(p.id));
  } else if (density === 'medium') {
    // 6 a 11 matérias: lead + coluna de texto (2) + em alta (2–3 se sobrar espaço) + últimas
    column = takeMany(config.columnSlugs, 2);
    const remainingCount = publishedPosts.length - usedIds.size;
    if (remainingCount >= 5) {
      trending = takeMany(config.trendingSlugs, Math.min(3, remainingCount - 3), (p) => p.isTrending);
    } else if (remainingCount >= 4) {
      trending = takeMany(config.trendingSlugs, 2, (p) => p.isTrending);
    }
    latest = publishedPosts.filter((p) => !usedIds.has(p.id));
    latest.forEach((p) => usedIds.add(p.id));
  } else {
    // 12 ou mais matérias: capa rica de 3 zonas (lead + coluna só texto + coluna mídia)
    column = takeMany(config.columnSlugs, 3);
    secondary = takeMany(config.secondarySlugs, 2);
    trending = takeMany(config.trendingSlugs, 4, (p) => p.isTrending);
    latest = publishedPosts.filter((p) => !usedIds.has(p.id));
    latest.forEach((p) => usedIds.add(p.id));
  }

  // Ticker "Em pauta" (curadoria manual ou 5 mais recentes)
  const ticker: Article[] = [];
  if (config.tickerSlugs && config.tickerSlugs.length > 0) {
    for (const slug of config.tickerSlugs) {
      const hit = publishedPosts.find((p) => p.slug === slug);
      if (hit && !ticker.some((t) => t.id === hit.id)) ticker.push(hit);
    }
  }
  if (ticker.length === 0) {
    ticker.push(...publishedPosts.slice(0, 5));
  }

  return {
    editionNumber: config.editionNumber,
    density,
    totalPublished: publishedPosts.length,
    lead,
    column,
    secondary,
    featuredReview,
    trending,
    latest,
    ticker,
  };
}
