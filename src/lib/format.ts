import type { Locale } from './i18n/config';

/** Helpers puros de formatação — seguros para Client Components (sem fs/node). */

export function formatDate(iso: string, locale: Locale = 'pt-BR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}

export function formatMastheadDate(date: Date, locale: Locale = 'pt-BR'): string {
  const formatted = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function scoreLabel(score: number, locale: Locale = 'pt-BR'): string {
  const fixed = score.toFixed(1);
  return locale === 'en' ? fixed : fixed.replace('.', ',');
}
