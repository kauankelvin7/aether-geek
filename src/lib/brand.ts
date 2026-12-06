/**
 * Configuração centralizada da marca (ADENDO-01 D1 / Critério 5.3).
 * Qualquer alteração futura de nome, tagline, domínio ou e-mail ocorre em um único arquivo.
 */
export const BRAND = {
  name: 'Aether Geek',
  shortName: 'AetherGeek',
  uppercaseName: 'AETHER GEEK',
  tagline: 'Contexto, fontes primárias e zero clickbait.',
  subTagline: 'Cultura pop em alta definição',
  description:
    'Jornal digital de games, cinema, séries, tecnologia e reviews com contexto, fontes primárias e zero clickbait.',
  domain: 'aether-geek.vercel.app',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aether-geek.vercel.app',
  email: 'redacao@aethergeek.com.br',
  defaultAuthor: 'Atlas',
  locale: 'pt-BR',
  ogLocale: 'pt_BR',
  asciiWordmark: String.raw`
▄▀█ █▀▀ ▀█▀ █ █ █▀▀ █▀█   █▀▀ █▀▀ █▀▀ █▄▀
█▀█ ██▄  █  █▀█ ██▄ █▀▄   █▄█ ██▄ ██▄ █ █`.trim(),
} as const;

export type BrandConfig = typeof BRAND;
