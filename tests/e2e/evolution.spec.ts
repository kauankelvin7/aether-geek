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

test.describe('Evolução Aether Geek — Auditoria Completa (P0, P1, P2, P3)', () => {
  test('Overflow horizontal zero em Home, Artigo, Editoria, /cookies e /salvos', async ({ page }) => {
    const audit = watchPage(page);
    const width = page.viewportSize()?.width ?? 0;

    for (const route of ['/', `/materia/${REVIEW_SLUG}`, '/editoria/games', '/cookies', '/salvos']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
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

  test('P0.1: Barra VERDICT 9.5/10 reflete 9 blocos cheios + 1 meio-bloco e atributos ARIA válidos', async ({
    page,
  }) => {
    for (const route of ['/', `/materia/${REVIEW_SLUG}`]) {
      await page.goto(route);
      const meter = page.locator('#review-verdict [role="meter"]').first();
      await meter.scrollIntoViewIfNeeded();
      await expect(meter).toBeVisible();
      await expect(meter).toHaveAttribute('aria-valuenow', '9.5');
      await expect(meter).toHaveAttribute('aria-valuemin', '0');
      await expect(meter).toHaveAttribute('aria-valuemax', '10');
      const ariaLabel = await meter.getAttribute('aria-label');
      expect(ariaLabel && ariaLabel.trim().length > 0).toBe(true);

      const segmentStates = await meter.locator('[data-segment-state]').evaluateAll((els) =>
        els.map((el) => ({
          state: el.getAttribute('data-segment-state'),
          fill: el.getAttribute('data-segment-fill'),
        })),
      );
      expect(segmentStates).toHaveLength(10);
      expect(segmentStates.filter((s) => s.state === 'full')).toHaveLength(9);
      expect(segmentStates.filter((s) => s.state === 'half')).toHaveLength(1);
      expect(segmentStates[9]).toEqual({ state: 'half', fill: '50' });
    }
  });

  test('P0.2: Consistência de i18n sem mistura PT/EN ao alternar idioma', async ({ page }) => {
    await page.goto('/');

    // Em PT-BR padrão: marca Éter Geek e rótulos PT presentes, zero rótulo EN vazando
    await expect(page.locator('#site-header a[href="/"]:visible').first()).toContainText('Éter Geek');
    await expect(page.getByText('EM PAUTA', { exact: true })).toBeVisible();
    await expect(page.getByText('EDIÇÃO SEMANAL', { exact: true })).toBeVisible();
    await expect(page.getByText('METODOLOGIA', { exact: true })).toBeVisible();
    await expect(page.getByText('TRANSPARÊNCIA', { exact: true })).toBeVisible();
    await expect(page.getByText('PUBLICIDADE', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('ON THE WIRE', { exact: true })).toHaveCount(0);
    await expect(page.getByText('ADVERTISEMENT', { exact: true })).toHaveCount(0);

    // Alternar para EN via preferências
    const menuBtn = page.getByRole('button', { name: 'Abrir menu' });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await page
        .getByRole('dialog', { name: 'Abrir menu' })
        .getByRole('button', { name: /Preferências/i })
        .click();
    } else {
      await page
        .locator('#site-header')
        .getByRole('button', { name: /Preferências/i })
        .first()
        .click();
    }
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /English/i }).click();
    await dialog.getByRole('button', { name: /Done/i }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByText('ON THE WIRE', { exact: true })).toBeVisible();
    await expect(page.getByText('WEEKLY EDITION', { exact: true })).toBeVisible();
    await expect(page.getByText('METHODOLOGY', { exact: true })).toBeVisible();
    await expect(page.getByText('TRANSPARENCY', { exact: true })).toBeVisible();
    await expect(page.getByText('ADVERTISEMENT', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('EDIÇÃO SEMANAL', { exact: true })).toHaveCount(0);
    await expect(page.getByText('BRIEFING DE SÁBADO', { exact: true })).toHaveCount(0);
    await expect(page.getByText('PUBLICIDADE', { exact: true })).toHaveCount(0);
  });

  test('P1.1 + P2.1: Fluxo de Bookmark (toast, contador no header, reload e /salvos)', async ({
    page,
  }) => {
    await page.goto('/');
    const rejectBtn = page.getByRole('button', { name: 'Recusar não essenciais' });
    if (await rejectBtn.isVisible()) {
      await rejectBtn.click();
    }

    const latestSection = page.locator('section[aria-labelledby="ultimas"]');
    const firstSave = latestSection.locator('article').first().getByRole('button').first();
    await firstSave.scrollIntoViewIfNeeded();
    await firstSave.click();

    // Toast de confirmação + contador no header
    await expect(page.getByRole('status').getByText('Salvo na sua lista')).toBeVisible();
    const headerLink = page.locator('#site-header [data-saved-header-link="true"]:visible').first();
    await expect(headerLink).toHaveAttribute('data-saved-count', '1');
    await expect(headerLink.locator('[data-saved-badge="true"]')).toHaveText('1');

    // Persiste após reload
    await page.reload();
    const headerLinkAfter = page
      .locator('#site-header [data-saved-header-link="true"]:visible')
      .first();
    await expect(headerLinkAfter).toHaveAttribute('data-saved-count', '1');

    // Abre /salvos e verifica item + remoção
    await headerLinkAfter.click();
    await expect(page).toHaveURL(/\/salvos$/);
    const savedItem = page.locator('[data-saved-item]').first();
    await expect(savedItem).toBeVisible();
    await savedItem.getByRole('button', { name: /Remover/i }).click();
    await expect(page.locator('[data-saved-item]')).toHaveCount(0);
    await expect(page.getByText('Sua lista ainda está vazia')).toBeVisible();
  });

  test('P1.1: Modal Ctrl+K abre por atalho e botão, filtra, navega por teclado e fecha com Esc restaurando foco', async ({
    page,
  }) => {
    await page.goto('/');

    // Abre pelo botão de busca visível e fecha com Esc restaurando foco
    const searchBtn = page
      .locator('#site-header [data-header-search-trigger="true"]:visible')
      .first();
    await searchBtn.click();
    const searchInput = page.getByPlaceholder(/Buscar por jogo/i);
    await expect(searchInput).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(searchInput).toBeHidden();
    await expect(searchBtn).toBeFocused();

    // Abre via Ctrl+K, filtra e navega via ArrowDown + Enter
    await page.keyboard.press('Control+k');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('elden');
    await expect(
      page.getByRole('dialog', { name: 'Buscar matérias' }).getByRole('link', { name: /Elden Ring/i }),
    ).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/materia/${REVIEW_SLUG}`));
  });

  test('P0.3: Ticker pausa automaticamente com reducedMotion=reduce e alterna estado no botão', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const track = page.locator('#on-the-wire-ticker .ticker-track');
    await expect(track).toHaveAttribute('data-paused', 'true');
    const toggleBtn = page.locator('#on-the-wire-ticker button');
    await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');

    // Sem reduced motion, alterna corretamente
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    const pauseBtn = page.getByRole('button', { name: 'Pausar ticker' });
    await expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');
    await pauseBtn.click();
    await expect(page.getByRole('button', { name: 'Retomar ticker' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('P0.3: Header mobile limpo (< 768px) e alvos de toque >= 44x44px', async ({ page }) => {
    const width = page.viewportSize()?.width ?? 1440;
    await page.goto('/');

    // Ticker pause button >= 44x44
    const tickerBtnBox = await page.locator('#on-the-wire-ticker button').boundingBox();
    expect(tickerBtnBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(tickerBtnBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    // Filter buttons height >= 44px
    const filterBox = await page
      .locator('section[aria-labelledby="ultimas"] [role="group"] button')
      .first()
      .boundingBox();
    expect(filterBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    // Save button >= 44x44
    const saveBox = await page
      .locator('section[aria-labelledby="ultimas"] article button')
      .first()
      .boundingBox();
    expect(saveBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(saveBox?.height ?? 0).toBeGreaterThanOrEqual(44);

    if (width < 768) {
      // Controles mobile no topo: menu, salvos e busca todos >= 44x44
      const menuBtn = page.locator('#site-header button[aria-label="Abrir menu"]');
      const searchBtn = page
        .locator('#site-header [data-header-search-trigger="true"]:visible')
        .first();
      const savedLink = page
        .locator('#site-header [data-saved-header-link="true"]:visible')
        .first();

      for (const locator of [menuBtn, searchBtn, savedLink]) {
        const box = await locator.boundingBox();
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      }

      // Controles secundários ficam dentro da gaveta mobile
      await menuBtn.click();
      const drawer = page.getByRole('dialog', { name: 'Abrir menu' });
      await expect(drawer).toBeVisible();
      await expect(drawer.getByRole('button', { name: 'Alternar tema claro/escuro' })).toBeVisible();
    }
  });

  test('P3.2: Cookies e Consent Mode v2 (default denied, recusa persiste, nenhum script de anúncio ativado, reabertura pelo rodapé)', async ({
    page,
  }) => {
    const audit = watchPage(page);
    await page.goto('/');

    // 1. Consent Mode v2 default denied no dataLayer
    const hasDefaultDenied = await page.evaluate(() => {
      const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
      return dl.some((entry) => {
        const arr = Array.from(entry as ArrayLike<unknown>);
        const payload = arr[2] as Record<string, unknown> | undefined;
        return (
          arr[0] === 'consent' &&
          arr[1] === 'default' &&
          payload?.ad_storage === 'denied' &&
          payload?.ad_user_data === 'denied' &&
          payload?.ad_personalization === 'denied' &&
          payload?.analytics_storage === 'denied'
        );
      });
    });
    expect(hasDefaultDenied).toBe(true);

    // 2. Banner compacto visível com 3 ações
    const banner = page.locator('#cookie-consent-banner');
    await expect(banner).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Aceitar todos' })).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Recusar não essenciais' })).toBeVisible();
    await expect(banner.getByRole('button', { name: 'Configurar preferências' })).toBeVisible();

    // 3. Recusar não essenciais -> sem script de anúncio, escolha persiste no reload
    await banner.getByRole('button', { name: 'Recusar não essenciais' }).click();
    await expect(banner).toBeHidden();

    const adScriptCount = await page.locator('script[src*="googlesyndication"]').count();
    expect(adScriptCount).toBe(0);

    await page.reload();
    await expect(page.locator('#cookie-consent-banner')).toBeHidden();

    // 4. Reabrir pelo link fixo no rodapé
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

  test('P3.1 + P2.2 + P2.3: Slots AdSense, min-height, colapso unfilled, TOC e continuidade', async ({
    page,
  }) => {
    const audit = watchPage(page);
    await page.goto('/');

    // Âncoras fixas para exclusão no Auto Ads
    for (const id of [
      '#site-header',
      '#on-the-wire-ticker',
      '#hero-section',
      '#review-verdict',
      '#newsletter-box',
      '#site-footer',
    ]) {
      await expect(page.locator(id)).toBeAttached();
      // Nenhum AdSlot dentro das zonas protegidas
      await expect(page.locator(`${id} .ad-slot-wrapper`)).toHaveCount(0);
    }

    // Slots previstos na Home com min-height reservado e <ins> visível antes do preenchimento
    const homeMid = page.locator('[data-ad-placement="home-mid"]');
    await expect(homeMid).toBeVisible();
    const minHeight = await homeMid.locator('ins.adsbygoogle').evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { display: style.display, minHeight: parseFloat(style.minHeight) };
    });
    expect(minHeight.display).not.toBe('none');
    expect(minHeight.minHeight).toBeGreaterThanOrEqual(100);

    // Simular data-ad-status="unfilled" -> wrapper inteiro colapsa sem deixar PUBLICIDADE órfão
    await homeMid.locator('ins.adsbygoogle').evaluate((el) => {
      el.setAttribute('data-ad-status', 'unfilled');
    });
    await expect(homeMid).toBeHidden();

    // Página de artigo: TOC (>= 3 H2s), In-Article slot, End slot, Newsletter CTA e Continue lendo
    await page.goto(`/materia/${REVIEW_SLUG}`);
    await expect(page.locator('[data-ad-placement="in-article"]').first()).toBeVisible();
    await expect(page.locator('[data-ad-placement="article-end"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Continue lendo' })).toBeVisible();
    await expect(page.locator('#article-end-newsletter-title')).toBeVisible();
    await expect(page.locator('nav[aria-label="Neste artigo"]').first()).toBeAttached();

    // Páginas legais/utilitárias nunca exibem AdSlot
    for (const excluded of ['/privacidade', '/cookies', '/salvos', '/sobre', '/contato']) {
      await page.goto(excluded);
      await expect(page.locator('.ad-slot-wrapper')).toHaveCount(0);
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('P3.1 + P3.2: Página /cookies (tabela + opt-out Google) e /ads.txt (200 OK)', async ({
    page,
    request,
  }) => {
    const adsRes = await request.get('/ads.txt');
    expect(adsRes.status()).toBe(200);
    const adsBody = await adsRes.text();
    expect(adsBody).toContain('google.com');
    expect(adsBody).toContain('f08c47fec0942fa0');

    await page.goto('/cookies');
    await expect(page.locator('h1')).toContainText('Política de Cookies');
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('a[href="https://adssettings.google.com"]')).toBeVisible();
    await expect(page.locator('a[href="https://www.aboutads.info/choices/"]')).toBeVisible();
  });
});
