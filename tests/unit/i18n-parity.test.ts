import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '@/lib/i18n/config';
import { DICTIONARIES } from '@/lib/i18n/dictionaries';

function flattenKeys(obj: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof obj !== 'object' || obj === null) return result;
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      result[next] = value;
    } else if (typeof value === 'object' && value !== null) {
      Object.assign(result, flattenKeys(value, next));
    }
  }
  return result;
}

describe('Unificação i18n (P0.2) — Paridade profunda e zero vazamento de idioma', () => {
  it('define pt-BR como idioma padrão', () => {
    expect(DEFAULT_LOCALE).toBe('pt-BR');
  });

  it('mantém paridade profunda de todas as chaves folha em pt-BR, en e es sem strings vazias', () => {
    const base = flattenKeys(DICTIONARIES['pt-BR']);
    const baseKeys = Object.keys(base).sort();
    expect(baseKeys.length).toBeGreaterThan(100);

    for (const loc of SUPPORTED_LOCALES) {
      const flat = flattenKeys(DICTIONARIES[loc]);
      expect(Object.keys(flat).sort()).toEqual(baseKeys);
      for (const [key, value] of Object.entries(flat)) {
        expect(value.trim().length, `${loc}.${key} não pode estar vazio`).toBeGreaterThan(0);
      }
    }
  });

  it('não deixa rótulos portugueses vazarem para o dicionário inglês', () => {
    const enFlat = flattenKeys(DICTIONARIES.en);
    const forbiddenPtPhrases = [
      'EDIÇÃO SEMANAL',
      'METODOLOGIA',
      'TRANSPARÊNCIA',
      'BRIEFING DE SÁBADO',
      'PUBLICIDADE',
      'Leia também',
      'Continue lendo',
      'EM PAUTA',
      'Salvo na sua lista',
    ];
    for (const [key, value] of Object.entries(enFlat)) {
      for (const pt of forbiddenPtPhrases) {
        expect(value, `Chave en.${key} vazou termo PT "${pt}"`).not.toContain(pt);
      }
    }
  });

  it('não deixa rótulos ingleses de UI vazarem para o dicionário português', () => {
    const ptFlat = flattenKeys(DICTIONARIES['pt-BR']);
    const forbiddenEnPhrases = [
      'ON THE WIRE',
      'IN THIS EDITION',
      'REVIEW OF THE WEEK',
      'Latest stories',
      'Read full review',
      'ADVERTISEMENT',
      'Continue reading',
    ];
    for (const [key, value] of Object.entries(ptFlat)) {
      for (const en of forbiddenEnPhrases) {
        expect(value, `Chave pt-BR.${key} vazou termo EN "${en}"`).not.toContain(en);
      }
    }
  });
});
