import { describe, expect, it } from 'vitest';
import {
  CONSENT_MODE_INIT_SCRIPT,
  CONSENT_VERSION,
  DEFAULT_DENIED_GOOGLE_CONSENT,
  createConsentRecord,
  parseConsentRecord,
  serializeConsentCookie,
  toGoogleConsentState,
} from '@/lib/consent';
import {
  AD_EXCLUDED_PATHS,
  AD_SLOT_SPECS,
  AUTO_ADS_EXCLUDED_ANCHORS,
  isAdAllowedOnPath,
} from '@/lib/adsense';
import { countEditorialWords, splitArticleHtmlForAds } from '@/lib/article-slots';

describe('Governança de Cookies e Google Consent Mode v2 (P3.2)', () => {
  it('inicia todos os estados como denied por padrão no script inline e no mapeamento', () => {
    expect(toGoogleConsentState(null)).toEqual(DEFAULT_DENIED_GOOGLE_CONSENT);
    expect(CONSENT_MODE_INIT_SCRIPT).toContain("ad_storage:'denied'");
    expect(CONSENT_MODE_INIT_SCRIPT).toContain("ad_user_data:'denied'");
    expect(CONSENT_MODE_INIT_SCRIPT).toContain("ad_personalization:'denied'");
    expect(CONSENT_MODE_INIT_SCRIPT).toContain("analytics_storage:'denied'");
    expect(CONSENT_MODE_INIT_SCRIPT).toContain('wait_for_update:500');
  });

  it('mapeia corretamente consentimento granular (métricas vs publicidade)', () => {
    const onlyAnalytics = createConsentRecord({
      analytics: true,
      advertising: false,
      embeds: false,
    });
    expect(toGoogleConsentState(onlyAnalytics)).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
    });

    const allGranted = createConsentRecord({
      analytics: true,
      advertising: true,
      embeds: true,
    });
    expect(toGoogleConsentState(allGranted)).toEqual({
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    });
  });

  it('persiste versão + timestamp e rejeita payloads inválidos ou de versão antiga', () => {
    const fixedDate = new Date('2026-12-05T12:00:00.000Z');
    const record = createConsentRecord(
      { analytics: false, advertising: true, embeds: false },
      fixedDate,
    );
    expect(record.version).toBe(CONSENT_VERSION);
    expect(record.timestamp).toBe('2026-12-05T12:00:00.000Z');
    expect(record.essential).toBe(true);

    const parsed = parseConsentRecord(JSON.stringify(record));
    expect(parsed).toEqual(record);

    expect(parseConsentRecord(null)).toBeNull();
    expect(parseConsentRecord('{broken')).toBeNull();
    expect(parseConsentRecord(JSON.stringify({ ...record, version: 999 }))).toBeNull();

    const cookie = serializeConsentCookie(record);
    expect(cookie).toContain('aether_consent=');
    expect(cookie).toContain('SameSite=Lax');
  });
});

describe('Arquitetura Híbrida de Google AdSense (P3.1)', () => {
  it('bloqueia anúncios em páginas legais/utilitárias e permite em Home/Artigo/Editoria', () => {
    for (const path of AD_EXCLUDED_PATHS) {
      expect(isAdAllowedOnPath(path), `${path} deve excluir anúncios`).toBe(false);
    }
    expect(isAdAllowedOnPath('/')).toBe(true);
    expect(isAdAllowedOnPath('/materia/review-elden-ring-shadow-of-the-erdtree')).toBe(true);
    expect(isAdAllowedOnPath('/editoria/games')).toBe(true);
  });

  it('reserva alturas mínimas para evitar CLS e define todas as âncoras de exclusão do Auto Ads', () => {
    expect(AD_SLOT_SPECS['home-mid'].minHeightPx).toBe(100);
    expect(AD_SLOT_SPECS['in-feed'].minHeightPx).toBe(250);
    expect(AD_SLOT_SPECS['in-article'].minHeightPx).toBe(250);
    expect(AD_SLOT_SPECS['in-article'].layout).toBe('in-article');
    expect(AD_SLOT_SPECS.sidebar.minHeightPx).toBe(600);
    expect(AUTO_ADS_EXCLUDED_ANCHORS).toEqual(
      expect.arrayContaining([
        '#site-header',
        '#on-the-wire-ticker',
        '#hero-section',
        '#review-verdict',
        '#newsletter-box',
        '#site-footer',
      ]),
    );
  });

  it('divide HTML editorial sem perder nem alterar texto (1 slot em textos médios, 2 em longos >= 500 palavras)', () => {
    const shortHtml = '<p>Primeiro parágrafo.</p><p>Segundo parágrafo.</p>';
    const shortRes = splitArticleHtmlForAds(shortHtml);
    expect(shortRes.inArticleSlotsCount).toBe(0);
    expect(shortRes.chunks.join('')).toBe(shortHtml);

    const mediumHtml = [1, 2, 3, 4].map((i) => `<p>Parágrafo editorial número ${i}.</p>`).join('');
    const mediumRes = splitArticleHtmlForAds(mediumHtml);
    expect(mediumRes.inArticleSlotsCount).toBe(1);
    expect(mediumRes.chunks).toHaveLength(2);
    expect(mediumRes.chunks.join('')).toBe(mediumHtml);

    const longPara = `<p>${'palavra '.repeat(85).trim()}.</p>`;
    const longHtml = Array.from({ length: 8 }, () => longPara).join('');
    expect(countEditorialWords(longHtml)).toBeGreaterThanOrEqual(500);
    const longRes = splitArticleHtmlForAds(longHtml);
    expect(longRes.inArticleSlotsCount).toBe(2);
    expect(longRes.chunks).toHaveLength(3);
    expect(longRes.chunks.join('')).toBe(longHtml);
  });
});
