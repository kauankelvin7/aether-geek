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

test.describe('Éter Geek — Edição Diária: contratos visuais, acessibilidade e conformidade', () => {
  test('Overflow horizontal zero em Home, Artigo, Editoria, /cookies e /salvos', async ({ page }) => {
    const audit = watchPage(page);
    const width = page.viewportSize()?.width ?? 0;

    for (const route of ['/', `/materia/${REVIEW_SLUG}`, '/editoria/games', '/cookies', '/salvos']) {
      await page.goto(route);
      await page.waitForLoadState('load');
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        metrics.scrollWidth,
        `Overflow horizontal em ${route} @${width}px: scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`,
      ).toBeLessThanOrEqual(metrics.innerWidth);
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('Placar 9,5/10 renderiza 20 blocos acessíveis (19 cheios + 1 vazio) com role="meter"', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of ['/', `/materia/${REVIEW_SLUG}`]) {
      await page.goto(route);
      const meter = page.locator('#review-verdict [role="meter"]').first();
      await meter.scrollIntoViewIfNeeded();
      await expect(meter).toBeVisible();
      await expect(meter).toHaveAttribute('aria-valuenow', '9.5');
      await expect(meter).toHaveAttribute('aria-valuemin', '0');
      await expect(meter).toHaveAttribute('aria-valuemax', '10');

      const states = await meter
        .locator('[data-segment-state]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('data-segment-state')));
      expect(states).toHaveLength(20);
      expect(states.filter((s) => s === 'full')).toHaveLength(19);
      expect(states.filter((s) => s === 'empty')).toHaveLength(1);
    }
  });

  test('Taxonomia D5 e D12 na Home: Na edição 01–03, Destaques, sem "Em Alta" separado e sem "CINEMA & SÉRIES"', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Na edição/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Destaques/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Em alta/i })).toHaveCount(0);
    await expect(page.locator('#on-the-wire-ticker')).not.toContainText(/CINEMA & SÉRIES/i);
    await expect(page.locator('#on-the-wire-ticker')).not.toContainText(/\[ TECH \]/i);
    await expect(page.getByText('Publicidade', { exact: true })).toHaveCount(0);
  });

  test('Bookmark: salvar em Últimas Matérias persiste após reload e aparece em /salvos', async ({
    page,
  }) => {
    await page.goto('/');
    const rejectBtn = page.locator('#cookie-consent-banner').getByRole('button', { name: 'Recusar' });
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click();
    }

    const latestSection = page.locator('section[aria-labelledby="ultimas-titulo"]');
    const firstSave = latestSection.locator('article').first().getByRole('button').first();
    await firstSave.scrollIntoViewIfNeeded();
    await expect(firstSave).toHaveAttribute('aria-pressed', 'false');
    await firstSave.click();
    await expect(firstSave).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await page.goto('/salvos');
    const savedItem = page.locator('[data-saved-item]').first();
    await expect(savedItem).toBeVisible();
    await savedItem.getByRole('button', { name: /Remover/i }).click();
    await expect(page.locator('[data-saved-item]')).toHaveCount(0);
  });

  test('Modal Ctrl+K abre por botão e atalho, fecha com Esc restaurando foco e navega por teclado', async ({
    page,
  }) => {
    await page.goto('/');
    const searchBtn = page
      .locator('#site-header [data-header-search-trigger="true"]:visible')
      .first();
    await searchBtn.click();
    const searchInput = page.getByPlaceholder(/Buscar matérias, editorias ou ações/i);
    await expect(searchInput).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(searchInput).toBeHidden();
    await expect(searchBtn).toBeFocused();

    await page.keyboard.press('Control+k');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('elden');
    await expect(page.getByRole('option', { name: /Elden Ring/i }).first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/materia/${REVIEW_SLUG}`));
  });

  test('Ticker pausa automaticamente em reducedMotion=reduce e alvos de toque >= 44x44px', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const track = page.locator('#on-the-wire-ticker .ticker-track');
    await expect(track).toHaveAttribute('data-paused', 'true');

    const tickerBtnBox = await page.locator('#on-the-wire-ticker button').boundingBox();
    expect(tickerBtnBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(tickerBtnBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    const filterBox = await page
      .locator('section[aria-labelledby="ultimas-titulo"] [role="tab"]')
      .first()
      .boundingBox();
    expect(filterBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  });

  test('Cookies e Consent Mode v2: default denied, cartão compacto no canto, recusa persiste e reabre pelo rodapé', async ({
    page,
  }) => {
    const audit = watchPage(page);
    await page.goto('/');

    const hasDefaultDenied = await page.evaluate(() => {
      const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
      return dl.some((entry) => {
        const arr = Array.from(entry as ArrayLike<unknown>);
        const payload = arr[2] as Record<string, unknown> | undefined;
        return (
          arr[0] === 'consent' &&
          arr[1] === 'default' &&
          payload?.ad_storage === 'denied' &&
          payload?.analytics_storage === 'denied'
        );
      });
    });
    expect(hasDefaultDenied).toBe(true);

    const banner = page.locator('#cookie-consent-banner');
    await expect(banner).toBeVisible();
    await banner.getByRole('button', { name: 'Recusar' }).click();
    await expect(banner).toBeHidden();

    expect(await page.locator('script[src*="googlesyndication"]').count()).toBe(0);

    await page.reload();
    await expect(page.locator('#cookie-consent-banner')).toBeHidden();

    const footerCookieBtn = page.locator('#site-footer').getByRole('button', {
      name: 'Preferências de Cookies',
    });
    await footerCookieBtn.scrollIntoViewIfNeeded();
    await footerCookieBtn.click();
    await expect(
      page.getByRole('dialog', { name: 'Preferências de Cookies' }),
    ).toBeVisible();

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('Conformidade: /cookies (tabela + opt-out Google), /ads.txt (200 OK) e AdSlot oculto por padrão', async ({
    page,
    request,
  }) => {
    const adsRes = await request.get('/ads.txt');
    expect(adsRes.status()).toBe(200);
    expect(await adsRes.text()).toContain('google.com');

    await page.goto('/');
    for (const id of [
      '#site-header',
      '#on-the-wire-ticker',
      '#hero-section',
      '#review-verdict',
      '#newsletter-box',
      '#site-footer',
    ]) {
      await expect(page.locator(id)).toBeAttached();
      await expect(page.locator(`${id} .ad-slot-wrapper`)).toHaveCount(0);
    }
    await expect(page.locator('.ad-slot-wrapper')).toHaveCount(0);

    await page.goto('/cookies');
    await expect(page.locator('h1')).toContainText('Política de Cookies');
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('a[href="https://adssettings.google.com"]')).toBeVisible();
    await expect(page.locator('a[href="https://www.aboutads.info/choices/"]')).toBeVisible();
  });

  test('Type Garden standalone (/type-garden.html) e rota /jardim funcionam sem erros', async ({
    page,
  }) => {
    const audit = watchPage(page);

    await page.goto('/type-garden.html?tgtest=1');
    await expect(page.locator('#tg-cv')).toBeVisible();

    await page.keyboard.type('eter geek');
    const stateAfterType = await page.evaluate(() => {
      const tg = (window as unknown as { __tg?: { liveText: () => string; letters: { cut?: number | null }[] } }).__tg;
      return {
        text: tg?.liveText() ?? '',
        hasCutOnSpace: !!tg?.letters.some((l) => l.cut != null),
      };
    });
    expect(stateAfterType.text).toBe('eter geek');
    expect(stateAfterType.hasCutOnSpace).toBe(true);

    // Backspace murcha a última letra, Enter limpa
    await page.keyboard.press('Backspace');
    expect(
      await page.evaluate(
        () => (window as unknown as { __tg?: { liveText: () => string } }).__tg?.liveText() ?? '',
      ),
    ).toBe('eter gee');

    await page.keyboard.press('Enter');
    expect(
      await page.evaluate(
        () => (window as unknown as { __tg?: { liveText: () => string } }).__tg?.liveText() ?? '',
      ),
    ).toBe('');

    // Modo Poster 1080x1080
    await page.getByRole('button', { name: 'Poster' }).click();
    await expect(page.locator('#tg-pcv')).toBeVisible();

    // Rota /jardim integrada ao Éter Geek
    await page.goto('/jardim');
    await expect(page.locator('h1')).toContainText('Type Garden');
    await expect(page.locator('iframe[src="/type-garden.html"]')).toBeVisible();

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });
});
