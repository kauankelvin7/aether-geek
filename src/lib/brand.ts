const resolvedSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://aether-geek.vercel.app');

const resolvedDomain = resolvedSiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

/**
 * Configuração centralizada da marca Éter Geek.
 * Qualquer ajuste de nome, tagline, domínio, e-mail ou wordmark ASCII ocorre aqui.
 */
export const BRAND = {
  name: 'Éter Geek',
  shortName: 'ÉterGeek',
  uppercaseName: 'ÉTER GEEK',
  tagline: 'Contexto, fontes primárias e zero clickbait.',
  subTagline: 'Cultura pop em alta definição',
  description:
    'Jornal digital de games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
  domain: resolvedDomain,
  url: resolvedSiteUrl,
  email: 'redacao@etergeek.com.br',
  defaultAuthor: 'Atlas',
  locale: 'pt-BR',
  ogLocale: 'pt_BR',
  asciiWordmark: String.raw`
 ▄▀
█▀▀ ▀█▀ █▀▀ █▀█   █▀▀ █▀▀ █▀▀ █▄▀
██▄  █  ██▄ █▀▄   █▄█ ██▄ ██▄ █ █`.trim(),
} as const;

export type BrandConfig = typeof BRAND;
