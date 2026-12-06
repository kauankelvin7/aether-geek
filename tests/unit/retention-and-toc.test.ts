import { describe, expect, it } from 'vitest';
import {
  parseSavedSlugs,
  removeSavedSlug,
  toggleSavedSlug,
} from '@/lib/saved-articles';
import { extractTocAndInjectIds, slugifyHeading } from '@/lib/toc';

describe('Minha Lista / Salvos — Persistência pura (P2.1)', () => {
  it('faz parse seguro, deduplica e ignora payloads corrompidos', () => {
    expect(parseSavedSlugs(null)).toEqual([]);
    expect(parseSavedSlugs('')).toEqual([]);
    expect(parseSavedSlugs('{invalid-json')).toEqual([]);
    expect(parseSavedSlugs('{"not":"array"}')).toEqual([]);
    expect(parseSavedSlugs(JSON.stringify(['a', 'b', 'a', 123, '', 'c']))).toEqual(['a', 'b', 'c']);
  });

  it('alterna e remove slugs de forma imutável', () => {
    const added = toggleSavedSlug([], 'gta-vi');
    expect(added).toEqual({ next: ['gta-vi'], saved: true });

    const addedSecond = toggleSavedSlug(added.next, 'elden-ring');
    expect(addedSecond).toEqual({ next: ['gta-vi', 'elden-ring'], saved: true });

    const removed = toggleSavedSlug(addedSecond.next, 'gta-vi');
    expect(removed).toEqual({ next: ['elden-ring'], saved: false });

    expect(removeSavedSlug(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
  });
});

describe('Sumário colapsável (TOC) — Extração de H2 e injeção de IDs (P2.3)', () => {
  it('gera slugs limpos preservando legibilidade para acentos em português', () => {
    expect(slugifyHeading('Progressão que respeita o veterano')).toBe(
      'progressao-que-respeita-o-veterano',
    );
    expect(slugifyHeading('Ação & Reação: Capítulo 2!')).toBe('acao-reacao-capitulo-2');
    expect(slugifyHeading('   ')).toBe('secao');
  });

  it('não exibe TOC quando há menos de 3 subtítulos H2', () => {
    const html = '<p>Intro</p><h2>Primeiro</h2><p>Texto</p><h2>Segundo</h2><p>Fim</p>';
    const result = extractTocAndInjectIds(html);
    expect(result.headings).toHaveLength(2);
    expect(result.showToc).toBe(false);
    expect(result.html).toContain('<h2 id="primeiro">Primeiro</h2>');
  });

  it('ativa TOC para >= 3 subtítulos H2, resolve colisões de ID e preserva 100% do texto', () => {
    const html =
      '<p>Abertura</p><h2>Análise Técnica</h2><p>P1</p><h2>Análise Técnica</h2><p>P2</p><h2>Veredito Final</h2><p>P3</p>';
    const result = extractTocAndInjectIds(html);
    expect(result.showToc).toBe(true);
    expect(result.headings).toEqual([
      { id: 'analise-tecnica', text: 'Análise Técnica', level: 2 },
      { id: 'analise-tecnica-2', text: 'Análise Técnica', level: 2 },
      { id: 'veredito-final', text: 'Veredito Final', level: 2 },
    ]);
    expect(result.html).toContain('<h2 id="analise-tecnica">Análise Técnica</h2>');
    expect(result.html).toContain('<h2 id="analise-tecnica-2">Análise Técnica</h2>');
    expect(result.html).toContain('<h2 id="veredito-final">Veredito Final</h2>');
    expect(result.html).toContain('<p>Abertura</p>');
    expect(result.html).toContain('<p>P3</p>');
  });
});
