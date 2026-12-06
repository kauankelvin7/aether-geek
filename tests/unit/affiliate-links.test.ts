import { describe, expect, it } from 'vitest';
import { AffiliateLinkSchema, ReviewSchema } from '@/lib/content';

describe('Bloco E — Schema opcional de affiliateLinks no VERDICT (Fase Muse)', () => {
  it('mantém affiliateLinks 100% opcional para reviews sem links comerciais', () => {
    const parsed = ReviewSchema.safeParse({
      score: 9.5,
      verdict: 'Veredito editorial completo sem nenhum link de afiliado.',
      pros: ['Excelente direção de arte'],
      cons: ['Picos pontuais de dificuldade'],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.affiliateLinks).toBeUndefined();
    }
  });

  it('valida links de afiliado HTTPS com store, label e priceHint opcional', () => {
    const valid = AffiliateLinkSchema.safeParse({
      label: 'Elden Ring: Shadow of the Erdtree (PS5)',
      url: 'https://www.amazon.com.br/dp/B0EXAMPLE',
      store: 'Amazon BR',
      priceHint: 'R$ 199,90',
    });
    expect(valid.success).toBe(true);

    const insecureHttp = AffiliateLinkSchema.safeParse({
      label: 'Link HTTP inseguro',
      url: 'http://loja.example.com/item',
      store: 'Loja',
    });
    expect(insecureHttp.success).toBe(false);

    const javascriptUri = AffiliateLinkSchema.safeParse({
      label: 'XSS',
      url: 'javascript:alert(1)',
      store: 'Evil',
    });
    expect(javascriptUri.success).toBe(false);
  });
});
