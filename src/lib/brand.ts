const resolvedSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://etergeek.com.br');

const resolvedDomain = resolvedSiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

/**
 * Configuração centralizada da marca Éter Geek.
 * Qualquer ajuste de nome, tagline, domínio, e-mail, redes ou wordmark ASCII ocorre aqui.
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
  defaultAuthor: 'Kauan Kelvin',
  locale: 'pt-BR',
  ogLocale: 'pt_BR',
  socials: {
    instagram: {
      label: 'Instagram do Éter Geek',
      shortLabel: 'Instagram',
      handle: '@etergeek',
      url: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? 'https://www.instagram.com/etergeek',
    },
    linkedin: {
      label: 'LinkedIn de Kauan Kelvin',
      shortLabel: 'LinkedIn',
      handle: 'Kauan Kelvin',
      url: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? 'https://www.linkedin.com/in/kauan-kelvin',
    },
    github: {
      label: 'GitHub de Kauan Kelvin',
      shortLabel: 'GitHub',
      handle: 'kauankelvin7',
      url: process.env.NEXT_PUBLIC_GITHUB_URL ?? 'https://github.com/kauankelvin7',
    },
  },
  asciiWordmark: String.raw`
 ▄▀
█▀▀ ▀█▀ █▀▀ █▀█   █▀▀ █▀▀ █▀▀ █▄▀
██▄  █  ██▄ █▀▄   █▄█ ██▄ ██▄ █ █`.trim(),
} as const;

export type BrandConfig = typeof BRAND;
