import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const TITLES = [
  'GTA VI: o retorno a Vice City e a nova era dos mundos abertos',
  'Nintendo Switch 2: evolução cirúrgica do console que mudou o jogo',
  'Duna: Parte Dois — o épico que recolocou a ficção científica no topo',
  'Elden Ring — Shadow of the Erdtree',
  'Vision Pro e a aposta da Apple na computação espacial',
  'Andor: como Star Wars cresceu',
];
const REVIEW_SLUG = 'review-elden-ring-shadow-of-the-erdtree';

function watch(page: Page) {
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

async function expectAllImagesLoaded(page: Page) {
  await page.waitForLoadState('load');
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return imgs
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') ?? '(sem src)');
  });
  expect(broken, `imagens quebradas: ${broken.join(', ')}`).toEqual([]);
}

test.describe('Aether Geek — Edição Diária: auditoria editorial, SEO e acessibilidade', () => {
  test('SEO na raiz: sitemap, news-sitemap, robots, rss geral, rss por editoria e OG respondem 200', async ({
    request,
  }) => {
    for (const route of [
      '/sitemap.xml',
      '/news-sitemap.xml',
      '/robots.txt',
      '/rss.xml',
      '/editoria/games/rss.xml',
      '/api/og?title=Teste&kicker=REVIEWS&score=9.5',
    ]) {
      const res = await request.get(route);
      expect(res.status(), `${route} deve responder 200`).toBe(200);
    }

    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/materia/gta-vi-vice-city-nova-era');
    expect(sitemap).toContain('/editoria/games');
    expect(sitemap).toContain('/correcoes');
    expect(sitemap).toContain('/acessibilidade');
    expect(sitemap).toContain('/equipe');

    const rss = await (await request.get('/rss.xml')).text();
    expect(rss).toContain('Aether Geek');
    expect(rss).toContain('GTA VI');
  });

  test('HTML inicial (sem JS) contém todas as matérias sem duplicação em <main> e sem rótulos legados D5', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const html = await page.content();

    for (const title of TITLES) {
      expect(html, `HTML inicial deve conter: ${title}`).toContain(title.slice(0, 40));
    }
    for (const href of [
      '/editoria/games',
      '/editoria/cinema',
      '/editoria/series',
      '/editoria/tecnologia',
      '/editoria/reviews',
    ]) {
      expect(html).toContain(href);
    }

    // Sem rótulo composto Cinema & Séries na UI (D5)
    expect(html).not.toContain('Cinema &amp; Séries');
    expect(html).not.toContain('CINEMA &amp; SÉRIES');

    // Exatamente um h1 na página
    expect(await page.locator('h1').count()).toBe(1);

    // Zero matérias duplicadas dentro de <main> (dedupe global D6)
    const dedup = await page.evaluate(() => {
      const seenPerArticle: string[] = [];
      for (const art of document.querySelectorAll('main article')) {
        const firstLink = art.querySelector('a[href^="/materia/"]');
        if (firstLink) {
          const href = firstLink.getAttribute('href');
          if (href) seenPerArticle.push(href);
        }
      }
      return { total: seenPerArticle.length, unique: new Set(seenPerArticle).size };
    });
    expect(dedup.unique).toBe(dedup.total);

    await context.close();
  });

  test('home limpa: zero erros, zero 4xx/5xx, zero imagens quebradas e zero violações axe WCAG 2.2 AA', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('GTA VI');
    await expect(page.locator('#site-header')).toContainText(/Aether Geek/i);
    await expectAllImagesLoaded(page);

    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeResults.violations, JSON.stringify(axeResults.violations, null, 2)).toEqual([]);

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('navegação completa: Paleta Ctrl+K (cmdk) -> Matéria -> Placar 20 blocos -> Fontes -> Newsletter -> Institucionais', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');

    // Abre Paleta Ctrl+K (cmdk)
    const searchInput = page.getByPlaceholder(/Buscar matérias, editorias ou ações/i);
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(searchInput).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });

    await searchInput.fill('elden');
    await page.getByRole('option', { name: /Elden Ring/i }).first().click();

    await expect(page).toHaveURL(new RegExp(`/materia/${REVIEW_SLUG}`));
    await expect(page.locator('h1')).toContainText('Elden Ring');

    // Barra de leitura em 20 blocos + Placar 20 blocos (role=meter) + Fontes verificáveis
    await expect(page.locator('[data-reading-blocks="20"]')).toBeAttached();
    const meter = page.getByRole('meter').first();
    await expect(meter).toBeVisible();
    await expect(meter).toHaveAttribute('aria-valuenow', '9.5');
    await expect(page.getByRole('heading', { name: /Fontes verificáveis/i })).toBeVisible();
    await expectAllImagesLoaded(page);

    // Axe na página de matéria
    const axeArticle = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeArticle.violations, JSON.stringify(axeArticle.violations, null, 2)).toEqual([]);

    // Newsletter inline com LGPD e barra de 20 blocos no sucesso
    await page.goto('/#newsletter');
    const rejectCookiesBtn = page.locator('#cookie-consent-banner').getByRole('button', { name: 'Recusar' });
    if (await rejectCookiesBtn.isVisible()) {
      await rejectCookiesBtn.click();
    }
    await page.getByLabel('Seu endereço de e-mail').fill('leitor@exemplo.com');
    await page.getByLabel(/Concordo em receber o resumo semanal/i).check();
    await page.locator('#newsletter-box').getByRole('button', { name: 'Assinar' }).click();
    await expect(page.getByText(/Confira seu e-mail/i)).toBeVisible();

    // Institucionais, Design System e conformidade BR
    for (const [route, heading] of [
      ['/sobre', 'Sobre'],
      ['/equipe', 'Equipe'],
      ['/correcoes', 'Correções'],
      ['/privacidade', 'Privacidade'],
      ['/cookies', 'Política de Cookies'],
      ['/salvos', 'Matérias salvas'],
      ['/termos', 'Termos'],
      ['/acessibilidade', 'Acessibilidade'],
      ['/busca', 'Buscar'],
      ['/design-system', 'Aether Geek'],
    ] as const) {
      await page.goto(route);
      await expect(page.locator('h1')).toContainText(heading);
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });
});

test.describe('Aether Geek — Tema, Movimento Reduzido em 2 camadas, Ticker, Salvos e Responsividade', () => {
  test('tema Claro/Escuro alterna data-theme e persiste após reload', async ({ page }) => {
    const audit = watch(page);
    await page.goto('/');
    const menuBtn = page.getByRole('button', { name: 'Abrir menu de navegação' });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
    }
    const toggle = page.getByRole('button', { name: /Ativar tema (escuro|claro)/i }).first();
    await expect(toggle).toBeVisible();
    const themeOf = () => page.evaluate(() => document.documentElement.dataset.theme ?? null);
    const before = await themeOf();
    await toggle.click();
    await expect.poll(themeOf).not.toBe(before);
    const chosen = await themeOf();
    await page.reload();
    await expect.poll(themeOf).toBe(chosen);
    expect(audit.consoleErrors).toEqual([]);
  });

  test('movimento reduzido manual no rodapé aplica data-motion="reduced" e persiste após reload', async ({
    page,
  }) => {
    await page.goto('/');
    const motionBtn = page.locator('[data-motion-toggle="true"]');
    await motionBtn.scrollIntoViewIfNeeded();
    await expect(motionBtn).toHaveAttribute('aria-pressed', 'false');
    await motionBtn.click();
    await expect(motionBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  });

  test('ticker EM PAUTA: botão pausar/retomar persiste após reload', async ({ page }) => {
    await page.goto('/');
    const pause = page.getByRole('button', { name: 'Pausar pauta' });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
    await pause.click();
    const resume = page.getByRole('button', { name: 'Retomar pauta' });
    await expect(resume).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Retomar pauta' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('responsividade: zero overflow horizontal nas rotas principais', async ({ page }) => {
    const audit = watch(page);
    const width = page.viewportSize()?.width ?? 0;

    for (const route of ['/', `/materia/${REVIEW_SLUG}`, '/editoria/games', '/busca', '/design-system']) {
      await page.goto(route);
      await page.waitForLoadState('load');
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        metrics.scrollWidth,
        `overflow horizontal em ${route} @${width}px: scrollWidth=${metrics.scrollWidth} innerWidth=${metrics.innerWidth}`,
      ).toBeLessThanOrEqual(metrics.innerWidth);
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });
});
