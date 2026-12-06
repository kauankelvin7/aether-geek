import { describe, expect, it } from 'vitest';
import { partitionLatestStories } from '@/lib/editorial-rhythm';

describe('Ritmo Editorial abaixo da dobra — partitionLatestStories (P1.2)', () => {
  it('mantém grade simples sem bloco assimétrico quando há menos de 3 matérias', () => {
    expect(partitionLatestStories([])).toEqual({
      hasAsymmetricLead: false,
      spotlight: null,
      briefs: [],
      grid: [],
    });

    const two = partitionLatestStories(['a', 'b']);
    expect(two.hasAsymmetricLead).toBe(false);
    expect(two.spotlight).toBeNull();
    expect(two.briefs).toEqual([]);
    expect(two.grid).toEqual(['a', 'b']);
  });

  it('separa 1 destaque + até 3 Notas Rápidas (Briefs) + grade restante sem perder nem duplicar itens', () => {
    for (const total of [3, 4, 5, 7, 12]) {
      const items = Array.from({ length: total }, (_, i) => `story-${i + 1}`);
      const part = partitionLatestStories(items);

      expect(part.hasAsymmetricLead).toBe(true);
      expect(part.spotlight).toBe('story-1');
      expect(part.briefs.length).toBeGreaterThanOrEqual(2);
      expect(part.briefs.length).toBeLessThanOrEqual(3);

      const combined = [part.spotlight!, ...part.briefs, ...part.grid];
      expect(combined).toEqual(items);
      expect(new Set(combined).size).toBe(total);
    }
  });
});
