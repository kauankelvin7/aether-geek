'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { readStoredConsent } from '@/lib/consent';
import { isAnalyticsEventType, type AnalyticsEventType } from '@/lib/analytics-events';

export type { AnalyticsEventType };

/**
 * Métricas do Éter Geek — front.
 *
 * DUAS COISAS DIFERENTES, com regras de consentimento diferentes:
 *
 * 1. VIEWS (`trackView`): contagem agregada e anônima de visualizações por
 *    matéria (tabela `post_views`: só `slug` + contador). NÃO depende de
 *    consentimento — não identifica ninguém, não usa cookie, não envia IP
 *    nem userAgent; é o equivalente a contar quantas vezes a porta da
 *    banca abriu. Dedupe: 1 view por slug por sessão do navegador
 *    (sessionStorage `aether-viewed-slugs`).
 *
 * 2. EVENTOS (`trackEvent` + delegação no `<Analytics />`): cliques
 *    agregados por tipo (tabela `events`: só `type`, `slug`, `target`).
 *    SÓ são enviados se houver consentimento de analytics: o registro de
 *    consentimento do site vive em localStorage na chave
 *    `aether-cookie-consent-v1` (ver `src/lib/consent.ts` — a chave
 *    `aether_consent` é o NOME DO COOKIE espelho, não a chave do
 *    localStorage). O consentimento é lido de novo a cada evento
 *    (`readStoredConsent()`), então aceitar no banner depois da página
 *    carregada já vale para os próximos cliques, sem recarregar.
 *
 * Nada aqui envia IP, userAgent, cookie, fingerprint ou qualquer dado
 * pessoal. Os envios usam `sendBeacon`/`keepalive` para não travar a
 * navegação, e qualquer falha é silenciosa (métrica nunca quebra a página).
 */

const VIEWED_SESSION_KEY = 'aether-viewed-slugs';

export function hasAnalyticsConsent(): boolean {
  try {
    return readStoredConsent()?.analytics === true;
  } catch {
    return false;
  }
}

function sendJson(path: string, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(path, blob)) return;
    }
  } catch {
    // cai para o fetch abaixo
  }
  try {
    void fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => {
      /* métrica best-effort: falha silenciosa */
    });
  } catch {
    /* fetch indisponível (ex.: SSR): ignora */
  }
}

const NOTRACK_KEY = 'eg-notrack';

/**
 * Opt-out das nossas próprias verificações: abrir qualquer página com
 * ?eg_notrack=1 grava a flag neste navegador e as views param de
 * contar aqui (?eg_notrack=0 desfaz). Sem isso, conferir matéria no
 * celular vira "leitura" nas métricas.
 */
function isNotrack(): boolean {
  try {
    const param = new URLSearchParams(window.location.search).get('eg_notrack');
    if (param === '1') window.localStorage.setItem(NOTRACK_KEY, '1');
    if (param === '0') window.localStorage.removeItem(NOTRACK_KEY);
    return window.localStorage.getItem(NOTRACK_KEY) === '1';
  } catch {
    return false;
  }
}

/** Só o host do referrer (sem caminho nem query): de onde o leitor veio. */
function referrerHost(): string | undefined {
  try {
    if (!document.referrer) return undefined;
    return new URL(document.referrer).hostname || undefined;
  } catch {
    return undefined;
  }
}

/** Conta 1 view por slug por sessão do navegador. Não exige consentimento. */
export function trackView(slug: string): void {
  if (!slug || typeof window === 'undefined') return;
  if (isNotrack()) return;
  try {
    const raw = window.sessionStorage.getItem(VIEWED_SESSION_KEY);
    const seen: unknown = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(seen) ? seen.filter((s): s is string => typeof s === 'string') : [];
    if (list.includes(slug)) return;
    window.sessionStorage.setItem(VIEWED_SESSION_KEY, JSON.stringify([...list, slug]));
  } catch {
    // sessionStorage indisponível: segue e conta mesmo assim (best-effort).
  }
  sendJson('/api/views', { slug, ref: referrerHost() });
}

/** Envia um evento agregado — só com consentimento de analytics. */
export function trackEvent(
  type: AnalyticsEventType,
  slug?: string,
  target?: string,
): void {
  if (typeof window === 'undefined') return;
  if (!hasAnalyticsConsent()) return;
  sendJson('/api/events', { type, slug, target });
}

/**
 * Componente a montar UMA VEZ no layout raiz.
 *
 * Delegação de eventos: um único listener global de `click` (e um de
 * `submit`) lê os atributos dos elementos clicados — nenhum componente
 * precisa importar `trackEvent` nem ter `onClick` próprio:
 *
 * - `data-track-type`: um dos tipos de `EVENT_TYPES` (obrigatório).
 * - `data-slug`: slug da matéria, quando o clique é sobre uma matéria.
 * - `data-target`: destino público do clique (URL de afiliado, editoria,
 *   canal de share...). Nunca colocar dado pessoal aqui.
 *
 * Ex.: `<Link href="/materia/x" data-track-type="card_click" data-slug="x">`.
 * Elementos sem esses atributos são ignorados.
 */
export function Analytics() {
  const pathname = usePathname();

  // CTR da home (job semanal): 1 `home_view` por visualização da home
  // (slug NULL, target '/'). Dispara no mount e a cada navegação SPA
  // para '/', com o mesmo consentimento de analytics dos demais eventos
  // (ver trackEvent). Sem esse evento, o CTR da home fica sem dados.
  useEffect(() => {
    if (pathname !== '/') return;
    trackEvent('home_view', undefined, '/');
  }, [pathname]);

  useEffect(() => {
    function handleTrackedElement(el: Element | null): void {
      if (!el) return;
      const type = el.getAttribute('data-track-type');
      if (!isAnalyticsEventType(type)) return;
      const slug = el.getAttribute('data-slug') ?? undefined;
      const target = el.getAttribute('data-target') ?? undefined;
      trackEvent(type, slug, target);
    }

    function onClick(event: MouseEvent): void {
      const target = event.target;
      if (!(target instanceof Element)) return;
      handleTrackedElement(target.closest('[data-track-type]'));
    }

    function onSubmit(event: Event): void {
      const target = event.target;
      if (!(target instanceof Element)) return;
      handleTrackedElement(target.closest('[data-track-type]'));
    }

    document.addEventListener('click', onClick);
    document.addEventListener('submit', onSubmit);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('submit', onSubmit);
    };
  }, []);

  return null;
}

/**
 * Dispara a contagem de view da matéria. Usado na página
 * `src/app/materia/[slug]/page.tsx` (server component) — este componente
 * client é o único ponto de contato entre a página e o `trackView`.
 */
export function TrackView({ slug }: { slug: string }) {
  useEffect(() => {
    trackView(slug);
  }, [slug]);
  return null;
}
