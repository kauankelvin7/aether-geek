import type { Article, DensityMode, HomeEdition, HomeLayoutConfig, MostReadSource } from '../domain';

/** Entrada do slot "Mais lidas": posts já resolvidos por getMostReadPosts + origem. */
export interface MostReadInput {
  posts: Article[];
  source: MostReadSource;
}

/**
 * Calcula o modo de densidade da capa:
 * - Rica: 12 ou mais matérias
 * - Média: 6 a 11 matérias (9 matérias atuais)
 * - Enxuta: menos de 6 matérias
 */
export function resolveDensityMode(count: number): DensityMode {
  if (count >= 12) return 'rich';
  if (count >= 6) return 'medium';
  return 'lean';
}

/**
 * Monta a Edição Diária da capa com deduplicação estrita por ID (ADENDO-01 D6 + D12):
 * Ordem de alocação:
 * 1. Capa (lead — 1 item)
 * 2. Review da Semana (featuredReview — 1 item com bloco review)
 * 3. "Na edição" (column — 3 itens numerados 01–03, absorvendo o antigo "Em Alta")
 * 4. "Destaques" (highlights — 3 colunas separadas por régua vertical com thumb 4:3)
 * 5. "Mais lidas" (mostRead — 5 itens numerados 01–05 por views, ou as mais recentes em fallback)
 * 6. "Últimas matérias" (latest — restante estritamente deduplicado)
 * O teletipo EM PAUTA é a única exceção autorizada.
 */
export function buildHomeEdition(
  publishedPosts: readonly Article[],
  config: HomeLayoutConfig = { editionNumber: 1 },
  mostReadInput?: MostReadInput,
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

  /** Mais recentes ainda não usadas, por publishedAt desc (fallback do slot mostRead). */
  const takeRecent = (limit: number): Article[] => {
    const picked: Article[] = [];
    const sorted = [...publishedPosts].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
    );
    for (const post of sorted) {
      if (picked.length >= limit) break;
      if (usedIds.has(post.id)) continue;
      usedIds.add(post.id);
      picked.push(post);
    }
    return picked;
  };

  /**
   * Slot "Mais lidas" (5 itens): consome o ranking já resolvido, com dedup
   * estrita contra lead, featuredReview, column e highlights (usedIds).
   * Sem entrada, ou se nada do ranking sobreviver à dedup, preenche com as
   * mais recentes — nesse caso a origem vira 'recent' e a UI titula "Em alta".
   * Com dados reais, NÃO completa com recentes: a seção mostra só o que é
   * de fato mais lido (01–0N), sem misturar rótulos.
   */
  const takeMostRead = (): { posts: Article[]; source: MostReadSource } => {
    if (mostReadInput) {
      const picked: Article[] = [];
      for (const post of mostReadInput.posts) {
        if (picked.length >= 5) break;
        if (usedIds.has(post.id)) continue;
        if (!publishedPosts.some((p) => p.id === post.id)) continue;
        usedIds.add(post.id);
        picked.push(post);
      }
      if (picked.length > 0) return { posts: picked, source: mostReadInput.source };
    }
    return { posts: takeRecent(5), source: 'recent' };
  };

  // 1. Capa da edição (lead)
  const lead =
    takeBySlug(config.leadSlug) ??
    takeMatching((p) => p.isHero) ??
    takeMatching(() => true);

  // 2. Review da semana (sempre deduplicada da capa)
  const featuredReview =
    (config.featuredReviewSlug
      ? takeMatching((p) => p.slug === config.featuredReviewSlug && Boolean(p.review))
      : null) ??
    takeMatching((p) => p.isFeaturedReview && Boolean(p.review)) ??
    takeMatching((p) => Boolean(p.review));

  let column: Article[] = [];
  let highlights: Article[] = [];
  const secondary: Article[] = [];
  let latest: Article[] = [];
  let mostRead: Article[] = [];
  let mostReadSource: MostReadSource = 'recent';

  if (density === 'lean') {
    // < 6 matérias: lead + até 2 em "Na edição" + restante em "Últimas"
    const remaining = publishedPosts.length - usedIds.size;
    if (remaining >= 3) {
      column = takeMany(config.columnSlugs, 2);
    }
    ({ posts: mostRead, source: mostReadSource } = takeMostRead());
    latest = publishedPosts.filter((p) => !usedIds.has(p.id));
    latest.forEach((p) => usedIds.add(p.id));
  } else {
    // Protótipo v2 + D12: 3 itens numerados 01–03 em "Na edição" + 3 colunas em "Destaques"
    const preferredInEdition = [
      ...(config.columnSlugs ?? []),
      ...(config.trendingSlugs ?? []),
    ];
    column = takeMany(preferredInEdition, 3, (p) => p.isTrending);

    const remainingBeforeHighlights = publishedPosts.length - usedIds.size;
    if (remainingBeforeHighlights >= 4) {
      highlights = takeMany(config.highlightsSlugs ?? config.secondarySlugs, 3);
    } else if (remainingBeforeHighlights >= 2) {
      highlights = takeMany(
        config.highlightsSlugs ?? config.secondarySlugs,
        Math.min(3, remainingBeforeHighlights - 1),
      );
    }

    // 5. "Mais lidas" — após Destaques, antes de "Últimas" (dedup estrita via usedIds)
    ({ posts: mostRead, source: mostReadSource } = takeMostRead());
    latest = publishedPosts.filter((p) => !usedIds.has(p.id));
    latest.forEach((p) => usedIds.add(p.id));
  }

  // Ticker EM PAUTA (única exceção à regra de dedup global — D6)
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
    highlights,
    secondary,
    featuredReview,
    trending: [],
    mostRead,
    mostReadSource,
    latest,
    allPublished: [...publishedPosts],
    ticker,
  };
}
