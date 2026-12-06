/**
 * Governança de Cookies (LGPD) e Google Consent Mode v2 (P3.2).
 * - Estado padrão estritamente negado ('denied') até consentimento explícito.
 * - Persistência versionada com timestamp em localStorage e cookie próprio.
 * - Sem dependências externas ou CMPs pagos.
 */

export const CONSENT_VERSION = 1;
export const CONSENT_STORAGE_KEY = 'aether-cookie-consent-v1';
export const CONSENT_COOKIE_NAME = 'aether_consent';
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 dias

export type ConsentSignal = 'granted' | 'denied';

export interface ConsentPreferences {
  version: number;
  timestamp: string;
  essential: true;
  analytics: boolean;
  advertising: boolean;
  embeds: boolean;
}

export interface GoogleConsentState {
  ad_storage: ConsentSignal;
  ad_user_data: ConsentSignal;
  ad_personalization: ConsentSignal;
  analytics_storage: ConsentSignal;
}

export const DEFAULT_DENIED_GOOGLE_CONSENT: GoogleConsentState = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};

export function toGoogleConsentState(prefs: ConsentPreferences | null): GoogleConsentState {
  if (!prefs) return { ...DEFAULT_DENIED_GOOGLE_CONSENT };
  const adSignal: ConsentSignal = prefs.advertising ? 'granted' : 'denied';
  const analyticsSignal: ConsentSignal = prefs.analytics ? 'granted' : 'denied';
  return {
    ad_storage: adSignal,
    ad_user_data: adSignal,
    ad_personalization: adSignal,
    analytics_storage: analyticsSignal,
  };
}

export function createConsentRecord(
  input: { analytics: boolean; advertising: boolean; embeds: boolean },
  now: Date = new Date(),
): ConsentPreferences {
  return {
    version: CONSENT_VERSION,
    timestamp: now.toISOString(),
    essential: true,
    analytics: Boolean(input.analytics),
    advertising: Boolean(input.advertising),
    embeds: Boolean(input.embeds),
  };
}

export function parseConsentRecord(raw: string | null | undefined): ConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== CONSENT_VERSION) return null;
    if (typeof obj.timestamp !== 'string' || !obj.timestamp) return null;
    if (typeof obj.analytics !== 'boolean' || typeof obj.advertising !== 'boolean') return null;
    return {
      version: CONSENT_VERSION,
      timestamp: obj.timestamp,
      essential: true,
      analytics: obj.analytics,
      advertising: obj.advertising,
      embeds: typeof obj.embeds === 'boolean' ? obj.embeds : false,
    };
  } catch {
    return null;
  }
}

export function serializeConsentCookie(prefs: ConsentPreferences): string {
  const payload = encodeURIComponent(
    JSON.stringify({
      v: prefs.version,
      t: prefs.timestamp,
      a: prefs.analytics ? 1 : 0,
      ad: prefs.advertising ? 1 : 0,
      e: prefs.embeds ? 1 : 0,
    }),
  );
  return `${CONSENT_COOKIE_NAME}=${payload}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function readStoredConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseConsentRecord(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function persistStoredConsent(prefs: ConsentPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    window.localStorage.setItem('aether-consent-embeds', String(prefs.embeds));
    document.cookie = serializeConsentCookie(prefs);
    window.dispatchEvent(new CustomEvent('aether-embeds-change', { detail: prefs.embeds }));
  } catch {
    // storage indisponível
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    adsbygoogle?: unknown[];
  }
}

export function pushGoogleConsentUpdate(prefs: ConsentPreferences): GoogleConsentState {
  const state = toGoogleConsentState(prefs);
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }
    window.gtag('consent', 'update', state);
  }
  return state;
}

/**
 * Script inline executado no <head> ANTES de qualquer script de anúncio ou métrica.
 * Define todos os estados do Google Consent Mode v2 como 'denied' por padrão com
 * wait_for_update: 500 e aplica atualização imediata caso já exista escolha válida salva.
 */
export const CONSENT_MODE_INIT_SCRIPT = `(function(){try{window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}window.gtag=window.gtag||gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});var raw=localStorage.getItem('${CONSENT_STORAGE_KEY}');if(raw){var c=JSON.parse(raw);if(c&&c.version===${CONSENT_VERSION}){var ad=c.advertising?'granted':'denied';var an=c.analytics?'granted':'denied';gtag('consent','update',{ad_storage:ad,ad_user_data:ad,ad_personalization:ad,analytics_storage:an});}}}catch(e){}})();`;
