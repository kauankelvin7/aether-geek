import { describe, expect, it } from 'vitest';
import { SEMANTIC_PALETTE, contrastRatio } from '@/design-system/tokens';
import { buildHomeEdition, resolveDensityMode } from '@/lib/cms/home-layout';
import type { Article } from '@/lib/domain';
import {
  detectLocaleFromAcceptLanguage,
  detectLocaleFromLanguages,
  matchLocaleTag,
} from '@/lib/i18n/config';
import { DICTIONARIES } from '@/lib/i18n/dictionaries';
import { resolveSafeEmbed, safeJsonLd, sanitizeEditorialHtml } from '@/lib/sanitize';
import { checkRateLimit, resetRateLimitStore } from '@/lib/rate-limit';
import { affectedRevalidationTargets } from '@/lib/cache';

function makeArticle(index: number, overrides: Partial<Article> = {}): Article {
  return {
    id: `post-${index}`,
    slug: `post-${index}`,
    title: `Matéria de teste número ${index} com título editorial`,
    subtitle: `Subtítulo completo da matéria ${index} para validar densidade e dedupe.`,
    category: 'Games',
    editorias: ['games'],
    tags: ['games'],
    author: 'Atlas',
    publishedAt: `2026-12-${String(Math.max(1, 28 - index)).padStart(2, '0')}T09:00:00-03:00`,
    updatedAt: `2026-12-${String(Math.max(1, 28 - index)).padStart(2, '0')}T09:00:00-03:00`,
    dateRule: 'published',
    readTimeMinutes: 6,
    cover: {
      src: '/images/posts/gta-vi-vice-city-nova-era.webp',
      alt: 'Imagem de capa editorial de teste',
      caption: 'Legenda editorial de teste.',
      credit: 'Redação',
    },
    isHero: index === 1,
    isTrending: index <= 5,
    isFeaturedReview: index === 4,
    status: 'published',
    sources: [{ name: 'Fonte oficial', url: 'https://example.com/fonte', type: 'primary' }],
    corrections: [],
    review:
      index === 4
        ? {
            score: 9.5,
            verdict: 'Veredito de teste completo e objetivo para validar review.',
            pros: ['Ponto positivo'],
            cons: ['Ponto negativo'],
          }
        : undefined,
    contentHtml: '<p>'.concat('Texto editorial de teste. '.repeat(12), '</p>'),
    ...overrides,
  };
}

describe('Éter DS — Contraste WCAG 2.2 AA (Papel, Papel Alt & CRT)', () => {
  it('tema claro (Papel e Papel Alt) atinge >= 4.5:1 para todos os textos e acentos', () => {
    const p = SEMANTIC_PALETTE.light;
    for (const bg of [p.paper, p.paperAlt]) {
      expect(contrastRatio(p.ink, bg)).toBeGreaterThanOrEqual(12);
      expect(contrastRatio(p.ink2, bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(p.ink3, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.ember, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.moss, bg)).toBeGreaterThanOrEqual(4.5);
    }
    // Borda de input (SC 1.4.11 >= 3:1) usa --ink-3
    expect(contrastRatio(p.ink3, p.paper)).toBeGreaterThanOrEqual(3);
  });

  it('tema escuro (CRT e CRT Alt) atinge >= 4.5:1 para todos os textos e acentos', () => {
    const p = SEMANTIC_PALETTE.dark;
    for (const bg of [p.paper, p.paperAlt]) {
      expect(contrastRatio(p.ink, bg)).toBeGreaterThanOrEqual(12);
      expect(contrastRatio(p.ink2, bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(p.ink3, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.ember, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.moss, bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(p.ink3, p.paper)).toBeGreaterThanOrEqual(3);
  });
});

describe('Capa editorial — Modos de densidade e dedupe por ID no servidor', () => {
  it('seleciona corretamente Enxuta (<6), Média (6–11) e Rica (>=12)', () => {
    expect(resolveDensityMode(0)).toBe('lean');
    expect(resolveDensityMode(5)).toBe('lean');
    expect(resolveDensityMode(6)).toBe('medium');
    expect(resolveDensityMode(11)).toBe('medium');
    expect(resolveDensityMode(12)).toBe('rich');
    expect(resolveDensityMode(20)).toBe('rich');
  });

  for (const count of [3, 6, 9, 14]) {
    it(`nunca repete nenhuma matéria na capa com ${count} posts publicados`, () => {
      const posts = Array.from({ length: count }, (_, i) => makeArticle(i + 1));
      const edition = buildHomeEdition(posts, { editionNumber: 42 });

      const renderedIds = [
        ...(edition.lead ? [edition.lead.id] : []),
        ...edition.column.map((p) => p.id),
        ...edition.highlights.map((p) => p.id),
        ...edition.secondary.map((p) => p.id),
        ...(edition.featuredReview ? [edition.featuredReview.id] : []),
        ...edition.mostRead.map((p) => p.id),
        ...edition.trending.map((p) => p.id),
        ...edition.latest.map((p) => p.id),
      ];

      expect(new Set(renderedIds).size).toBe(renderedIds.length);
      expect(renderedIds.length).toBe(count);
    });
  }

  it('ignora featuredReviewSlug se apontar para artigo sem review (não engole a matéria)', () => {
    const posts = Array.from({ length: 6 }, (_, i) => makeArticle(i + 1));
    const edition = buildHomeEdition(posts, {
      editionNumber: 42,
      featuredReviewSlug: 'post-2', // post-2 não tem review
    });
    expect(edition.featuredReview?.slug).toBe('post-4');
    const allIds = [
      edition.lead?.id,
      edition.featuredReview?.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      ...edition.mostRead.map((p) => p.id),
      ...edition.trending.map((p) => p.id),
      ...edition.latest.map((p) => p.id),
    ].filter(Boolean);
    expect(allIds).toContain('post-2');
    expect(allIds.length).toBe(6);
  });

  it('no modo Enxuto (<6), remove coluna lateral e mantém lead única', () => {
    const posts = Array.from({ length: 4 }, (_, i) => makeArticle(i + 1));
    const edition = buildHomeEdition(posts, { editionNumber: 1 });
    expect(edition.density).toBe('lean');
    expect(edition.column).toEqual([]);
    expect(edition.secondary).toEqual([]);
    expect(edition.trending).toEqual([]);
    expect(edition.lead).not.toBeNull();
  });
});

describe('Seleção inteligente de idioma (i18n)', () => {
  it('mapeia variações regionais para pt-BR, en e es', () => {
    expect(matchLocaleTag('pt-PT')).toBe('pt-BR');
    expect(matchLocaleTag('en-GB')).toBe('en');
    expect(matchLocaleTag('es-MX')).toBe('es');
    expect(matchLocaleTag('ja-JP')).toBeNull();
  });

  it('respeita ordem de preferência e fallback para pt-BR', () => {
    expect(detectLocaleFromLanguages(['fr-FR', 'es-AR', 'en-US'])).toBe('es');
    expect(detectLocaleFromLanguages(['de-DE', 'ja-JP'])).toBe('pt-BR');
  });

  it('faz parse correto de Accept-Language com pesos q', () => {
    expect(detectLocaleFromAcceptLanguage('fr-FR;q=0.9, en-US;q=0.8, pt-BR;q=0.5')).toBe('en');
    expect(detectLocaleFromAcceptLanguage('es-ES,es;q=0.9,en;q=0.8')).toBe('es');
    expect(detectLocaleFromAcceptLanguage(null)).toBe('pt-BR');
  });

  it('mantém paridade de seções nos 3 dicionários', () => {
    const keysPt = Object.keys(DICTIONARIES['pt-BR']).sort();
    expect(Object.keys(DICTIONARIES.en).sort()).toEqual(keysPt);
    expect(Object.keys(DICTIONARIES.es).sort()).toEqual(keysPt);
  });
});

describe('Segurança — Sanitização HTML (allowlist), JSON-LD, Embeds e Rate Limit', () => {
  it('bloqueia vetores XSS ofuscados (sem aspas, entidades HTML, barras e tags aninhadas)', () => {
    const payloads = [
      '<p onclick="alert(1)">Texto</p><script>evil()</script>',
      '<a href=javascript:alert(1)>unquoted</a>',
      '<a href="&#106;avascript:alert(1)">entity</a>',
      '<img/src=x/onerror=alert(1)>',
      '<svg/onload=alert(1)>',
      '<scr<script>ipt>alert(1)</scr</script>ipt>',
      '<iframe src="https://evil.com"></iframe>',
    ];
    for (const dirty of payloads) {
      const clean = sanitizeEditorialHtml(dirty);
      expect(clean).not.toMatch(/<script/i);
      expect(clean).not.toMatch(/<iframe/i);
      expect(clean).not.toMatch(/<svg/i);
      expect(clean).not.toMatch(/on(click|error|load)=/i);
      expect(clean).not.toMatch(/javascript:/i);
    }
    expect(sanitizeEditorialHtml('<p>Texto <strong>seguro</strong></p>')).toBe(
      '<p>Texto <strong>seguro</strong></p>',
    );
  });

  it('escapa </script> em blocos JSON-LD', () => {
    const serialized = safeJsonLd({ title: 'Teste </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });

  it('converte YouTube para youtube-nocookie e bloqueia domínios fora da allowlist', () => {
    const yt = resolveSafeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(yt?.embedUrl).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
    );
    const vimeo = resolveSafeEmbed('https://vimeo.com/123456789');
    expect(vimeo?.embedUrl).toBe('https://player.vimeo.com/video/123456789?dnt=1');
    expect(resolveSafeEmbed('https://evil.example.com/embed/123')).toBeNull();
    expect(resolveSafeEmbed('http://youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('aplica rate limit por janela deslizante e libera após expiração', () => {
    resetRateLimitStore();
    const t0 = 1_000_000;
    expect(checkRateLimit('ip:1', { limit: 2, windowMs: 10_000, now: t0 }).allowed).toBe(true);
    expect(checkRateLimit('ip:1', { limit: 2, windowMs: 10_000, now: t0 + 100 }).allowed).toBe(true);
    const blocked = checkRateLimit('ip:1', { limit: 2, windowMs: 10_000, now: t0 + 200 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(checkRateLimit('ip:1', { limit: 2, windowMs: 10_000, now: t0 + 10_500 }).allowed).toBe(
      true,
    );
  });

  it('calcula todas as tags e paths afetados na revalidação', () => {
    const targets = affectedRevalidationTargets('meu-post', ['games', 'reviews']);
    expect(targets.tags).toEqual(
      expect.arrayContaining(['home', 'rss', 'article:meu-post', 'section:games', 'section:reviews']),
    );
    expect(targets.paths).toEqual(
      expect.arrayContaining([
        '/',
        '/materia/meu-post',
        '/editoria/games',
        '/editoria/games/rss.xml',
        '/rss.xml',
        '/news-sitemap.xml',
      ]),
    );
  });
});
