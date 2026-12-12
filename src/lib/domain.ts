import type { EditoriaSlug } from './editorias';

/**
 * Modelo de domínio editorial do Éter Geek ("Edição Diária").
 * A UI fala exclusivamente com estes tipos, isolando o armazenamento de conteúdo.
 */

export type SectionSlug = EditoriaSlug;
export type CategoryLabel = 'Games' | 'Cinema' | 'Séries' | 'Tecnologia' | 'Reviews';

export type DateRule = 'published' | 'updated' | 'revisited';

export interface SourceItem {
  name: string;
  url: string;
  type: 'primary' | 'secondary';
  publisher?: string;
  publishedAt?: string;
  accessedAt?: string;
}

export interface CorrectionItem {
  date: string;
  note: string;
}

export interface FactSheetItem {
  label: string;
  value: string;
}

export interface FactSheetData {
  title?: string;
  items: FactSheetItem[];
}

export interface MediaAsset {
  type: 'image' | 'video' | 'loop' | 'embed';
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license?: string;
  aspectRatio?: '16/9' | '4/3' | '3/2' | '1/1';
  width?: 'reading' | 'wide' | 'full';
  focalPoint?: { x: number; y: number };
  durationSeconds?: number;
  captionsVttUrl?: string;
  transcript?: string;
  posterUrl?: string;
  blurDataURL?: string;
  lqip?: string;
}

export interface AffiliateLink {
  label: string;
  url: string;
  store: string;
  priceHint?: string;
  verifiedAt?: string;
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

export interface TimelineEntry {
  date: string;
  title: string;
  description: string;
}

export type BodyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'image'; asset: MediaAsset }
  | { type: 'video'; asset: MediaAsset }
  | {
      type: 'heroVideo';
      title: string;
      videoUrl: string;
      posterUrl: string;
      alt: string;
      caption?: string;
      credit: string;
      durationSeconds?: number;
    }
  | { type: 'loop'; asset: MediaAsset }
  | { type: 'gallery'; items: MediaAsset[]; title?: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'sources'; items: SourceItem[] }
  | { type: 'review'; review: ReviewData }
  | { type: 'embed'; url: string; title: string; provider?: string; credit: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'spoiler'; warning: string; content: string }
  | { type: 'context'; title: string; content: string }
  | { type: 'ficha'; ficha: FactSheetData }
  | {
      type: 'comparator';
      before: { src: string; alt: string; label: string };
      after: { src: string; alt: string; label: string };
      caption: string;
      credit: string;
    }
  | { type: 'timeline'; title?: string; items: TimelineEntry[] };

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
  category: CategoryLabel;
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
    /**
     * Presente quando a imagem oficial da capa está guardada em base64
     * no banco (cover.base64 no jsonb `posts.cover`, decisão de
     * 12/12/2026): o front serve a capa via /api/covers/<slug> e usa
     * `src` só como fallback. O base64 em si nunca entra no Article —
     * listagens não carregam os bytes da imagem.
     */
    mime?: string;
    /** Hash curto (sha256 truncado) dos bytes da capa: versiona a URL. */
    sha?: string;
  };
  isHero: boolean;
  isTrending: boolean;
  isFeaturedReview: boolean;
  status: 'draft' | 'published' | 'archived';
  sources: SourceItem[];
  corrections: CorrectionItem[];
  ficha?: FactSheetData;
  review?: ReviewData;
  affiliateLinks?: AffiliateLink[];
  blocks?: BodyBlock[];
  contentHtml: string;
}

export interface HomeLayoutConfig {
  editionNumber: number;
  leadSlug?: string;
  columnSlugs?: string[];
  highlightsSlugs?: string[];
  secondarySlugs?: string[];
  trendingSlugs?: string[];
  tickerSlugs?: string[];
  featuredReviewSlug?: string;
}

export type DensityMode = 'rich' | 'medium' | 'lean';

/** Origem do slot mostRead: 'views' = ranking real por visualizações (Supabase); 'recent' = fallback por recência. */
export type MostReadSource = 'views' | 'recent';

export interface HomeEdition {
  editionNumber: number;
  density: DensityMode;
  totalPublished: number;
  lead: Article | null;
  /** "Na edição" — 3 itens numerados 01–03 (absorve "Em Alta" conforme D12). */
  column: Article[];
  /** "Destaques" — 3 colunas separadas por réguas verticais com thumb 4:3. */
  highlights: Article[];
  secondary: Article[];
  featuredReview: Article | null;
  /** Mantido vazio por D12 ("Em Alta" fundido em "Na edição") para compatibilidade de tipo. */
  trending: Article[];
  /** "Mais lidas" — 5 itens numerados 01–05 por visualizações (ou, em fallback, as mais recentes). */
  mostRead: Article[];
  /** Origem do mostRead; define o título da seção ("Mais lidas" só com dados reais de views). */
  mostReadSource: MostReadSource;
  /** Restante estritamente deduplicado exibido por padrão em "Últimas matérias". */
  latest: Article[];
  /** Todas as matérias publicadas (para contagem nas abas e filtro explícito por editoria). */
  allPublished: Article[];
  ticker: Article[];
}
