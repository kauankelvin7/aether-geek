/**
 * Lista fechada de tipos de evento de métricas — fonte única de verdade,
 * usada pela rota `/api/events` (validação Zod) e pelo front
 * (`src/components/analytics/Track.tsx`, delegação de cliques).
 *
 * Para adicionar um tipo novo: inclua aqui, instrumente o elemento com
 * `data-track-type="<novo-tipo>"` e documente na Política de Privacidade.
 * Exceção: `home_view` e `page_view` não são cliques — são disparados
 * programaticamente via `trackEvent` (ver `Analytics` em Track.tsx).
 * `home_view` é o denominador do CTR da home no job semanal
 * (docs/ops/atlas-weekly-home-job.md); `page_view` é o fallback
 * documentado quando `home_view` está zerado (target = caminho da página).
 */

export const EVENT_TYPES = [
  'card_click', // clique num card de matéria (grade, relacionadas, busca)
  'lead_click', // clique na matéria de capa (lead) da home
  'ticker_click', // clique num item da faixa "Em Pauta"
  'affiliate_click', // clique num link de afiliado (target = URL pública)
  'newsletter_submit', // envio do formulário de newsletter
  'share_click', // clique em compartilhar (target = canal: copiar, whatsapp...)
  'search_submit', // escolha de resultado na busca (target = destino)
  'nav_click', // clique na navegação de editorias (target = destino)
  // Visualizações (disparo programático via trackEvent, não por clique):
  'home_view', // 1 evento por visualização da home — slug NULL, target '/'
  'page_view', // fallback documentado — target = caminho da página ('/' na home)
  'article_view', // 1 evento por visualização de matéria — slug da matéria,
  // target = host do referrer ('direto' sem referrer). Gravado pela rota
  // /api/views junto do contador agregado, sem IP nem dado pessoal:
  // é a série temporal que o post_views (só contador) não guarda.
] as const;

export type AnalyticsEventType = (typeof EVENT_TYPES)[number];

export function isAnalyticsEventType(value: unknown): value is AnalyticsEventType {
  return (
    typeof value === 'string' && (EVENT_TYPES as readonly string[]).includes(value)
  );
}
