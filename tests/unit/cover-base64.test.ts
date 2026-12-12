import { describe, expect, it } from 'vitest';
import { absoluteCoverImageUrl, coverImageUrl } from '@/lib/cover';
import { mapPostRowToArticle, type PostRow } from '@/lib/supabase';

/**
 * Capas em base64 no banco (decisão de 12/12/2026): o front serve
 * /api/covers/<slug> quando cover.mime existe, cai para cover.src
 * sem mime, e as listagens nunca carregam os bytes da imagem.
 */

const LONG_HTML = `<p>${'Texto editorial de teste com conteúdo suficiente. '.repeat(12)}</p>`;

function makeRow(overrides: Partial<PostRow> = {}): PostRow {
  return {
    id: '99',
    slug: 'materia-teste-capa',
    title: 'Matéria de teste com capa em base64 no banco',
    subtitle: 'Subtítulo completo da matéria de teste de capa.',
    author: 'Kauan Kelvin',
    category: 'Games',
    editorias: ['games'],
    tags: ['teste'],
    status: 'published',
    published_at: '2026-12-12T10:00:00-03:00',
    updated_at: '2026-12-12T10:00:00-03:00',
    read_time_minutes: 5,
    is_hero: false,
    is_trending: false,
    is_featured_review: false,
    cover: {
      src: '/images/posts/materia-teste-capa.webp',
      alt: 'Imagem de capa editorial de teste',
      caption: 'Legenda editorial de teste.',
      credit: 'Redação',
    },
    sources: [{ name: 'Fonte oficial', url: 'https://example.com/fonte', type: 'primary' }],
    review: null,
    corrections: [],
    content_html: LONG_HTML,
    affiliate_links: null,
    ...overrides,
  };
}

describe('coverImageUrl', () => {
  it('com mime e sha, serve a rota versionada da capa em base64', () => {
    const post = {
      slug: 'materia-teste-capa',
      cover: {
        src: 'https://example.supabase.co/storage/v1/object/public/covers/materia-teste-capa.webp',
        alt: 'alt',
        caption: 'caption',
        credit: 'credit',
        mime: 'image/webp',
        sha: 'abc123def456',
      },
    };
    expect(coverImageUrl(post)).toBe('/api/covers/materia-teste-capa?v=abc123def456');
  });

  it('com mime sem sha, serve a rota sem versão', () => {
    const post = {
      slug: 'materia-teste-capa',
      cover: {
        src: '/images/posts/materia-teste-capa.webp',
        alt: 'alt',
        caption: 'caption',
        credit: 'credit',
        mime: 'image/webp',
      },
    };
    expect(coverImageUrl(post)).toBe('/api/covers/materia-teste-capa');
  });

  it('sem mime, cai para cover.src (fallback pré-backfill)', () => {
    const post = {
      slug: 'materia-teste-capa',
      cover: {
        src: '/images/posts/materia-teste-capa.webp',
        alt: 'alt',
        caption: 'caption',
        credit: 'credit',
      },
    };
    expect(coverImageUrl(post)).toBe('/images/posts/materia-teste-capa.webp');
  });

  it('absoluteCoverImageUrl é https absoluta, nunca data URI', () => {
    const post = {
      slug: 'materia-teste-capa',
      cover: {
        src: '/images/posts/materia-teste-capa.webp',
        alt: 'alt',
        caption: 'caption',
        credit: 'credit',
        mime: 'image/webp',
        sha: 'abc123def456',
      },
    };
    const url = absoluteCoverImageUrl(post);
    expect(url).toMatch(/^https:\/\//);
    expect(url).toContain('/api/covers/materia-teste-capa?v=abc123def456');
    expect(url.startsWith('data:')).toBe(false);
  });
});

describe('mapPostRowToArticle com capa extraída por subcampo', () => {
  it('monta cover a partir de cover_* sem trazer base64', () => {
    const row = makeRow({
      cover: null,
      cover_src: 'https://example.supabase.co/storage/v1/object/public/covers/materia-teste-capa.webp',
      cover_alt: 'Imagem de capa editorial de teste',
      cover_caption: 'Legenda editorial de teste.',
      cover_credit: 'Estúdio oficial',
      cover_mime: 'image/webp',
      cover_sha: 'abc123def456',
    });
    const article = mapPostRowToArticle(row);
    expect(article).not.toBeNull();
    expect(article?.cover.mime).toBe('image/webp');
    expect(article?.cover.sha).toBe('abc123def456');
    expect(article?.cover.credit).toBe('Estúdio oficial');
    expect(article?.cover).not.toHaveProperty('base64');
  });

  it('descarta base64 se ele vier junto no objeto cover', () => {
    const row = makeRow({
      cover: {
        src: '/images/posts/materia-teste-capa.webp',
        alt: 'Imagem de capa editorial de teste',
        caption: 'Legenda editorial de teste.',
        credit: 'Redação',
        mime: 'image/webp',
        sha: 'abc123def456',
        base64: 'UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAQAcJaQAA3AA/v3AgAA=',
      },
    });
    const article = mapPostRowToArticle(row);
    expect(article).not.toBeNull();
    expect(article?.cover.mime).toBe('image/webp');
    expect(JSON.stringify(article)).not.toContain('UklGRiQ');
  });
});
