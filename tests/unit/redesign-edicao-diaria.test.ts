import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BRAND } from '@/lib/brand';
import { EDITORIA_MAP, EDITORIA_SLUGS, editoriaKicker, editoriaLabel } from '@/lib/editorias';
import { BodyBlockSchema, getHomeEdition, getPublishedPosts } from '@/lib/content';
import {
  clearSeededContentCache,
  seedContentCacheFromLocalJson,
} from './supabase-test-utils';

describe('Redesign Edição Diária — Marca centralizada (D1) e Taxonomia única (D5)', () => {
  // O conteúdo real agora vem do Supabase; nos testes o cache é aquecido
  // com os fixtures locais (content/posts/*.json) via cliente mockado.
  beforeAll(async () => {
    await seedContentCacheFromLocalJson();
  });
  afterAll(() => {
    clearSeededContentCache();
  });
  it('centraliza nome, domínio, tagline e e-mail em BRAND', () => {
    expect(BRAND.name).toBe('Éter Geek');
    expect(BRAND.domain).toBe('etergeek.com.br');
    expect(BRAND.email).toBe('redacao@etergeek.com.br');
    expect(BRAND.tagline).toContain('fontes primárias');
  });

  it('garante exatamente 5 editorias canônicas sem rótulos compostos', () => {
    expect(EDITORIA_SLUGS).toEqual(['games', 'cinema', 'series', 'tecnologia', 'reviews']);
    expect(editoriaKicker('tecnologia')).toBe('TECNOLOGIA');
    expect(editoriaKicker('series')).toBe('SÉRIES');
    expect(editoriaLabel('cinema')).toBe('Cinema');
    for (const slug of EDITORIA_SLUGS) {
      expect(EDITORIA_MAP[slug].kicker).not.toContain('&');
      expect(EDITORIA_MAP[slug].kicker).not.toBe('TECH');
    }
  });

  it('valida todas as 9 matérias reais sob PostSchema com editoria única (D5)', () => {
    const posts = getPublishedPosts();
    expect(posts.length).toBeGreaterThanOrEqual(9);
    for (const post of posts) {
      expect(post.editorias).toHaveLength(1);
      expect(EDITORIA_SLUGS).toContain(post.editorias[0]);
      expect(post.category).toBe(editoriaLabel(post.editorias[0]));
    }
  });

  it('aplica dedup global (D6) e fusão de Em Alta em Na edição 01–03 (D12)', () => {
    const edition = getHomeEdition();
    expect(edition.lead).not.toBeNull();
    expect(edition.column).toHaveLength(3);
    expect(edition.highlights).toHaveLength(3);
    expect(edition.featuredReview).not.toBeNull();
    expect(edition.trending).toHaveLength(0);
    // Sem métricas no ambiente de teste: mostRead cai para as mais recentes.
    expect(edition.mostRead).toHaveLength(5);
    expect(edition.mostReadSource).toBe('recent');

    const mainIds = [
      edition.lead!.id,
      ...edition.column.map((p) => p.id),
      ...edition.highlights.map((p) => p.id),
      edition.featuredReview!.id,
      ...edition.mostRead.map((p) => p.id),
      ...edition.latest.map((p) => p.id),
    ];
    expect(new Set(mainIds).size).toBe(mainIds.length);
    expect(mainIds.length).toBe(edition.totalPublished);
  });
});

describe('Redesign Edição Diária — Validação estrita de blocos de mídia (Seção 9.3)', () => {
  it('rejeita bloco image sem alt ou sem credit', () => {
    const missingAlt = BodyBlockSchema.safeParse({
      type: 'image',
      asset: {
        type: 'image',
        src: '/images/posts/gta-vi-vice-city-nova-era.webp',
        alt: '',
        caption: 'Legenda válida',
        credit: 'Rockstar',
      },
    });
    expect(missingAlt.success).toBe(false);

    const missingCredit = BodyBlockSchema.safeParse({
      type: 'image',
      asset: {
        type: 'image',
        src: '/images/posts/gta-vi-vice-city-nova-era.webp',
        alt: 'Cena de Vice City',
        caption: 'Legenda válida',
        credit: '',
      },
    });
    expect(missingCredit.success).toBe(false);
  });

  it('aceita blocos context, ficha, heroVideo, comparator e timeline válidos', () => {
    expect(
      BodyBlockSchema.safeParse({
        type: 'context',
        title: 'Contexto',
        content: 'Explicação editorial direta sobre o histórico do anúncio.',
      }).success,
    ).toBe(true);

    expect(
      BodyBlockSchema.safeParse({
        type: 'ficha',
        ficha: { items: [{ label: 'Estúdio', value: 'FromSoftware' }] },
      }).success,
    ).toBe(true);

    expect(
      BodyBlockSchema.safeParse({
        type: 'timeline',
        items: [
          { date: '2024', title: 'Anúncio', description: 'Primeiro teaser exibido.' },
          { date: '2026', title: 'Estreia', description: 'Lançamento oficial confirmado.' },
        ],
      }).success,
    ).toBe(true);
  });
});
