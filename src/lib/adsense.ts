/**
 * Configuração híbrida do Google AdSense (P3.1):
 * - Variáveis de ambiente opcionais (sem erro quando indefinidas em dev/preview)
 * - Reserva de altura mínima por formato para CLS ≈ 0
 * - Exclusão explícita de páginas legais/utilitárias
 * - Âncoras semânticas fixas para exclusão no Google Auto Ads
 */

export type AdPlacement = 'home-mid' | 'in-feed' | 'in-article' | 'sidebar' | 'article-end';

export interface AdSlotSpec {
  placement: AdPlacement;
  minHeightPx: number;
  format: 'auto' | 'fluid';
  layout?: 'in-article';
  fullWidthResponsive?: boolean;
}

export const AD_SLOT_SPECS: Record<AdPlacement, AdSlotSpec> = {
  'home-mid': {
    placement: 'home-mid',
    minHeightPx: 100,
    format: 'auto',
    fullWidthResponsive: true,
  },
  'in-feed': {
    placement: 'in-feed',
    minHeightPx: 250,
    format: 'fluid',
    fullWidthResponsive: true,
  },
  'in-article': {
    placement: 'in-article',
    minHeightPx: 250,
    format: 'fluid',
    layout: 'in-article',
    fullWidthResponsive: true,
  },
  sidebar: {
    placement: 'sidebar',
    minHeightPx: 600,
    format: 'auto',
    fullWidthResponsive: false,
  },
  'article-end': {
    placement: 'article-end',
    minHeightPx: 250,
    format: 'auto',
    fullWidthResponsive: true,
  },
};

/** Rotas institucionais/utilitárias proibidas de exibir anúncios (P3.1). */
export const AD_EXCLUDED_PATHS = [
  '/privacidade',
  '/cookies',
  '/salvos',
  '/sobre',
  '/contato',
  '/termos',
  '/acessibilidade',
  '/correcoes',
  '/equipe',
  '/busca',
] as const;

/** IDs semânticos estáveis para configurar em "Excluded areas" no Google Auto Ads. */
export const AUTO_ADS_EXCLUDED_ANCHORS = [
  '#site-header',
  '#on-the-wire-ticker',
  '#hero-section',
  '#review-verdict',
  '#newsletter-box',
  '#site-footer',
] as const;

export function isAdAllowedOnPath(pathname: string | null | undefined): boolean {
  if (!pathname) return true;
  const normalized = pathname.trim().toLowerCase();
  return !AD_EXCLUDED_PATHS.some(
    (excluded) => normalized === excluded || normalized.startsWith(`${excluded}/`),
  );
}

/**
 * Só renderiza <AdSlot /> quando há um Publisher ID válido configurado (Bloco A.2)
 * e a rota atual não faz parte das páginas excluídas (legais/utilitárias).
 */
export function shouldRenderAdSlot(
  pathname: string | null | undefined,
  clientId: string | null,
): boolean {
  if (!clientId) return false;
  return isAdAllowedOnPath(pathname);
}

export function getAdSenseClientId(): string | null {
  const raw = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();
  if (!raw || !/^ca-pub-\d{10,}$/.test(raw)) return null;
  return raw;
}

export function getAdSenseSlotId(placement: AdPlacement): string | null {
  const map: Record<AdPlacement, string | undefined> = {
    'home-mid': process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID,
    'in-feed': process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID,
    'in-article': process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE,
    sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
    'article-end': process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_END,
  };
  const val = map[placement]?.trim();
  return val && val.length > 0 ? val : null;
}
