import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  DEFAULT_LOCALE_PREFERENCE,
  LOCALE_INIT_SCRIPT,
  resolveInitialLocaleState,
} from '@/lib/i18n/config';
import { DICTIONARIES } from '@/lib/i18n/dictionaries';
import { localizeCategory, localizeKicker } from '@/lib/i18n/localize';
import { shouldRenderAdSlot } from '@/lib/adsense';

describe('Bloco A.1 — PT-BR padrão inicial e tradução de categorias no ticker/cards', () => {
  it('inicia sempre em pt-BR quando não há preferência salva, mesmo em navegador en-US', () => {
    expect(DEFAULT_LOCALE).toBe('pt-BR');
    expect(DEFAULT_LOCALE_PREFERENCE).toBe('pt-BR');
    expect(resolveInitialLocaleState(null, 'en')).toEqual({
      preference: 'pt-BR',
      locale: 'pt-BR',
      source: 'default',
    });
    expect(resolveInitialLocaleState(undefined, 'es')).toEqual({
      preference: 'pt-BR',
      locale: 'pt-BR',
      source: 'default',
    });
    expect(LOCALE_INIT_SCRIPT).toContain("var loc='pt-BR';var src='default'");
  });

  it('respeita seleção explícita (en/es) ou modo auto salvo pelo usuário', () => {
    expect(resolveInitialLocaleState('en', 'pt-BR')).toEqual({
      preference: 'en',
      locale: 'en',
      source: 'manual',
    });
    expect(resolveInitialLocaleState('auto', 'en')).toEqual({
      preference: 'auto',
      locale: 'en',
      source: 'auto',
    });
  });

  it('traduz categorias como "Cinema & Séries" e "Tech" conforme o idioma ativo', () => {
    expect(localizeCategory('Cinema & Séries', DICTIONARIES.en)).toBe('Cinema & Series');
    expect(localizeCategory('Cinema & Séries', DICTIONARIES['pt-BR'])).toBe('Cinema & Séries');
    expect(localizeCategory('Cinema & Séries', DICTIONARIES.es)).toBe('Cine y Series');
    expect(localizeKicker(undefined, 'Cinema & Séries', DICTIONARIES.en)).toBe('Cinema & Series');
    expect(localizeKicker('Cinema & Séries', 'Cinema & Séries', DICTIONARIES.en)).toBe(
      'Cinema & Series',
    );
    expect(localizeCategory('Tech', DICTIONARIES['pt-BR'])).toBe('Tecnologia');
    expect(localizeCategory('Tech', DICTIONARIES.en)).toBe('Tech');
  });
});

describe('Bloco A.2 — Ocultação de <AdSlot /> sem NEXT_PUBLIC_ADSENSE_CLIENT_ID', () => {
  it('retorna false quando clientId está ausente ou vazio (zero caixas PUBLICIDADE vazias)', () => {
    expect(shouldRenderAdSlot('/', null)).toBe(false);
    expect(shouldRenderAdSlot('/materia/gta-vi-vice-city-nova-era', null)).toBe(false);
    expect(shouldRenderAdSlot('/', '')).toBe(false);
  });

  it('retorna true apenas com clientId válido em rotas editoriais permitidas', () => {
    const validId = 'ca-pub-1234567890123456';
    expect(shouldRenderAdSlot('/', validId)).toBe(true);
    expect(shouldRenderAdSlot('/materia/review-elden-ring-shadow-of-the-erdtree', validId)).toBe(
      true,
    );
    expect(shouldRenderAdSlot('/cookies', validId)).toBe(false);
    expect(shouldRenderAdSlot('/privacidade', validId)).toBe(false);
    expect(shouldRenderAdSlot('/salvos', validId)).toBe(false);
  });
});
