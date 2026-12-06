import { expect, test, type Page } from '@playwright/test';

const REVIEW_SLUG = 'review-elden-ring-shadow-of-the-erdtree';

function watchPage(page: Page) {
  const consoleErrors: string[] = [];
  const badResponses: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('response', (res) => {
    if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
  });
  return { consoleErrors, badResponses };
}

test.describe('Fase 2 — Tipografia, Novo Logo, ReactDrops, PixelFX e Ajustes Finais', () => {
  test('Bloco B: document.fonts confirma carregamento de Newsreader, Source Serif 4, Geist e Geist Mono sem erro de rede', async ({
    page,
  }) => {
    const audit = watchPage(page);
    await page.goto(`/materia/${REVIEW_SLUG}`);
    await page.waitForLoadState('networkidle');

    const loadedFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      const set = new Set<string>();
      for (const face of document.fonts) {
        if (face.status === 'loaded') {
          set.add(face.family.replace(/^['"]|['"]$/g, ''));
        }
      }
      return Array.from(set);
    });

    const joined = loadedFamilies.join(' | ');
    expect(joined, `Fontes carregadas: ${joined}`).toMatch(/Newsreader/i);
    expect(joined, `Fontes carregadas: ${joined}`).toMatch(/Source Serif 4/i);
    expect(joined, `Fontes carregadas: ${joined}`).toMatch(/Geist(?! Mono)/i);
    expect(joined, `Fontes carregadas: ${joined}`).toMatch(/Geist Mono/i);

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('Bloco A.1 + A.2: primeira carga é 100% PT-BR mesmo em navegador en-US e sem caixas PUBLICIDADE sem Publisher ID', async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();
    const audit = watchPage(page);

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.getByText('EM PAUTA', { exact: true })).toBeVisible();
    await expect(page.getByText('Notas rápidas', { exact: true })).toBeVisible();
    await expect(page.locator('#cookie-consent-banner')).toContainText('Privacidade e Cookies');
    await expect(page.locator('#site-footer')).toContainText('Política de Cookies');

    // Zero caixas ou rótulos PUBLICIDADE / ADVERTISEMENT sem NEXT_PUBLIC_ADSENSE_CLIENT_ID
    await expect(page.locator('.ad-slot-wrapper')).toHaveCount(0);
    await expect(page.getByText('PUBLICIDADE', { exact: true })).toHaveCount(0);
    await expect(page.getByText('ADVERTISEMENT', { exact: true })).toHaveCount(0);

    await page.goto(`/materia/${REVIEW_SLUG}`);
    await expect(page.getByRole('heading', { name: 'Continue lendo' })).toBeVisible();
    await expect(page.locator('.ad-slot-wrapper')).toHaveCount(0);

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
    await context.close();
  });

  test('Bloco A.3: clique no link Política de Cookies do rodapé (mesmo com banner visível) navega para /cookies e /ads.txt responde 200', async ({
    page,
    request,
  }) => {
    const audit = watchPage(page);
    await page.goto('/');

    // Banner de cookies ainda visível: o link no rodapé NÃO pode ser interceptado
    const cookieLink = page.locator('#site-footer').getByRole('link', {
      name: 'Política de Cookies',
    });
    await cookieLink.scrollIntoViewIfNeeded();
    await cookieLink.click();

    await expect(page).toHaveURL(/\/cookies$/);
    await expect(page.locator('h1')).toContainText('Política de Cookies');
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('a[href="https://adssettings.google.com"]')).toBeVisible();
    await expect(page.locator('a[href="https://www.aboutads.info/choices/"]')).toBeVisible();

    const adsRes = await request.get('/ads.txt');
    expect(adsRes.status()).toBe(200);

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('Bloco C: Masthead renderiza novo monograma + Glass Slab no desktop sem erros e versão estática no mobile', async ({
    page,
  }) => {
    const audit = watchPage(page);
    const width = page.viewportSize()?.width ?? 1440;
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    if (width >= 768) {
      const brand = page.locator('#site-header [data-masthead-brand-mode]');
      await expect(brand).toBeVisible();
      const mode = await brand.getAttribute('data-masthead-brand-mode');
      expect(['glass-slab', 'form-video', 'static']).toContain(mode);
      if (mode === 'glass-slab') {
        await expect(page.locator('#site-header [data-masthead-glass-logo="true"]')).toBeVisible();
      }
    } else {
      // Mobile (< 768px): usa versão vetorial estática leve (sem canvas no header)
      await expect(page.locator('#site-header canvas')).toHaveCount(0);
      await expect(page.locator('#site-header a[href="/"] svg:visible').first()).toBeVisible();
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('Bloco D.1: Bookmark dispara <canvas> PixelFX e encerra loop; reducedMotion=reduce desativa efeito', async ({
    page,
  }) => {
    const audit = watchPage(page);
    await page.goto('/');
    const rejectBtn = page.getByRole('button', { name: 'Recusar não essenciais' });
    if (await rejectBtn.isVisible()) await rejectBtn.click();

    const saveBtn = page
      .locator('section[aria-labelledby="ultimas"] article button[aria-pressed]')
      .first();
    await saveBtn.scrollIntoViewIfNeeded();

    const canvas = saveBtn.locator('canvas[data-pixelfx-effect="collect"]');
    await expect(canvas).toBeAttached();
    await expect(canvas).toHaveAttribute('width', '48');
    await expect(canvas).toHaveAttribute('height', '48');

    // Dispara efeito ao salvar -> conclui em ~460ms encerrando rAF (state="done")
    await saveBtn.click();
    await expect(canvas).toHaveAttribute('data-pixelfx-state', 'done', { timeout: 3000 });

    // Sob prefers-reduced-motion: reduce, o efeito não roda (permanece "idle")
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const saveBtnReduced = page
      .locator('section[aria-labelledby="ultimas"] article button[aria-pressed]')
      .first();
    await saveBtnReduced.scrollIntoViewIfNeeded();
    // Primeiro desmarca, depois marca novamente sob reduced-motion
    if ((await saveBtnReduced.getAttribute('aria-pressed')) === 'true') {
      await saveBtnReduced.click();
    }
    await saveBtnReduced.click();
    const canvasReduced = saveBtnReduced.locator('canvas[data-pixelfx-effect="collect"]');
    await page.waitForTimeout(300);
    await expect(canvasReduced).toHaveAttribute('data-pixelfx-state', 'idle');

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });
});
