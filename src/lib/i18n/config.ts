/**
 * Configuração de internacionalização inteligente (i18n) do Aether Geek.
 * Detecta automaticamente o idioma do sistema (navigator.languages / Accept-Language)
 * e permite alternação persistente nas preferências do site.
 */

export const SUPPORTED_LOCALES = ['pt-BR', 'en', 'es'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export type LocalePreference = 'auto' | Locale;

export const DEFAULT_LOCALE: Locale = 'pt-BR';
export const LOCALE_STORAGE_KEY = 'aether-locale';
export const LOCALE_COOKIE_NAME = 'aether-locale';

export const LOCALE_LABELS: Record<Locale, { native: string; short: string; htmlLang: string }> = {
  'pt-BR': { native: 'Português (Brasil)', short: 'PT', htmlLang: 'pt-BR' },
  en: { native: 'English', short: 'EN', htmlLang: 'en' },
  es: { native: 'Español', short: 'ES', htmlLang: 'es' },
};

/** Mapeia um código BCP-47 (ex.: "en-US", "pt-PT", "es-AR") para um Locale suportado. */
export function matchLocaleTag(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const normalized = tag.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized.startsWith('pt')) return 'pt-BR';
  if (normalized.startsWith('en')) return 'en';
  if (normalized.startsWith('es')) return 'es';
  return null;
}

/** Resolve o melhor locale a partir de uma lista ordenada de tags (ex.: navigator.languages). */
export function detectLocaleFromLanguages(languages: readonly string[] | undefined): Locale {
  if (!languages || languages.length === 0) return DEFAULT_LOCALE;
  for (const lang of languages) {
    const matched = matchLocaleTag(lang);
    if (matched) return matched;
  }
  return DEFAULT_LOCALE;
}

/** Faz parse do header HTTP Accept-Language respeitando pesos q=... */
export function detectLocaleFromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return DEFAULT_LOCALE;
  const candidates = header
    .split(',')
    .map((part) => {
      const [rawLang, ...params] = part.trim().split(';');
      const qParam = params.find((p) => p.trim().startsWith('q='));
      const q = qParam ? parseFloat(qParam.trim().slice(2)) : 1;
      return { lang: rawLang.trim(), q: Number.isFinite(q) ? q : 0 };
    })
    .filter((c) => c.lang.length > 0 && c.q > 0)
    .sort((a, b) => b.q - a.q);

  return detectLocaleFromLanguages(candidates.map((c) => c.lang));
}

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

/**
 * Script inline executado antes da primeira pintura para sincronizar
 * `document.documentElement.lang` e `data-locale` com a preferência ou o sistema.
 */
export const LOCALE_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem('${LOCALE_STORAGE_KEY}');var m=function(t){if(!t)return null;var n=String(t).toLowerCase();if(n.indexOf('pt')===0)return 'pt-BR';if(n.indexOf('en')===0)return 'en';if(n.indexOf('es')===0)return 'es';return null;};var loc=(p==='pt-BR'||p==='en'||p==='es')?p:null;var src=loc?'manual':'auto';if(!loc){var langs=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language];for(var i=0;i<langs.length;i++){var hit=m(langs[i]);if(hit){loc=hit;break;}}}if(!loc)loc='${DEFAULT_LOCALE}';document.documentElement.lang=loc;document.documentElement.dataset.locale=loc;document.documentElement.dataset.localeSource=src;}catch(e){}})();`;
