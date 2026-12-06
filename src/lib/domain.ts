/**
 * Modelo de domínio editorial do Aether Geek (Seção 9.1 / 9.2).
 * A UI fala exclusivamente com estes tipos de domínio, isolando a fonte de conteúdo
 * (repositório Git JSON / Muse hoje, ou CMS headless no futuro).
 */

export type SectionSlug = 'games' | 'cinema' | 'series' | 'tecnologia' | 'reviews';

export type DateRule = 'published' | 'updated' | 'revisited';

export interface SourceItem {
  name: string;
  url: string;
  type: 'primary' | 'secondary';
}

export interface CorrectionItem {
  date: string;
  note: string;
}

export interface MediaAsset {
  type: 'image' | 'video' | 'loop' | 'embed';
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license?: string;
  focalPoint?: { x: number; y: number };
  durationSeconds?: number;
  captionsVttUrl?: string;
  transcript?: string;
  posterUrl?: string;
  lqip?: string;
}

export interface AffiliateLink {
  label: string;
  url: string;
  store: string;
  priceHint?: string;
}

export interface ReviewData {
  score: number;
  subject?: string;
  platform?: string;
  verdict: string;
  pros: string[];
  cons: string[];
  affiliateLinks?: AffiliateLink[];
}

export type BodyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'image'; asset: MediaAsset }
  | { type: 'video'; asset: MediaAsset }
  | { type: 'loop'; asset: MediaAsset }
  | { type: 'gallery'; items: MediaAsset[]; title?: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'sources'; items: SourceItem[] }
  | { type: 'review'; review: ReviewData }
  | { type: 'embed'; url: string; title: string; credit?: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'spoiler'; warning: string; content: string };

export interface AuthorProfile {
  id: string;
  name: string;
  role: string;
  type: 'human' | 'ai-assisted';
  bio: string;
}

export interface Article {
  id: string;
  slug: string;
  kicker?: string;
  title: string;
  subtitle: string;
  category: 'Games' | 'Cinema & Séries' | 'Tech' | 'Reviews';
  editorias: SectionSlug[];
  tags: string[];
  author: string;
  publishedAt: string;
  updatedAt: string;
  dateRule: DateRule;
  readTimeMinutes: number;
  cover: {
    src: string;
    alt: string;
    caption: string;
    credit: string;
    license?: string;
  };
  isHero: boolean;
  isTrending: boolean;
  isFeaturedReview: boolean;
  status: 'draft' | 'published' | 'archived';
  sources: SourceItem[];
  corrections: CorrectionItem[];
  review?: ReviewData;
  affiliateLinks?: AffiliateLink[];
  blocks?: BodyBlock[];
  contentHtml: string;
}

export interface HomeLayoutConfig {
  editionNumber: number;
  leadSlug?: string;
  columnSlugs?: string[];
  secondarySlugs?: string[];
  trendingSlugs?: string[];
  tickerSlugs?: string[];
  featuredReviewSlug?: string;
}

export type DensityMode = 'rich' | 'medium' | 'lean';

export interface HomeEdition {
  editionNumber: number;
  density: DensityMode;
  totalPublished: number;
  lead: Article | null;
  column: Article[];
  secondary: Article[];
  featuredReview: Article | null;
  trending: Article[];
  latest: Article[];
  ticker: Article[];
}
