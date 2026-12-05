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

/** Liga a auditoria de console/rede/imagens numa página. */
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
  await page.waitForLoadState('networkidle');
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return imgs
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') ?? '(sem src)');
  });
  expect(broken, `imagens quebradas: ${broken.join(', ')}`).toEqual([]);
}

test.describe('Aether Geek — auditoria editorial', () => {
  test('SEO na raiz: sitemap, robots e rss respondem 200', async ({ request }) => {
    for (const route of ['/sitemap.xml', '/robots.txt', '/rss.xml']) {
      const res = await request.get(route);
      expect(res.status(), `${route} deve responder 200`).toBe(200);
    }
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/materia/gta-vi-vice-city-nova-era');
    expect(sitemap).toContain('/editoria/games');
    const rss = await (await request.get('/rss.xml')).text();
    expect(rss).toContain('GTA VI');
  });

  test('HTML inicial (sem JS) contém títulos das matérias e links das editorias', async ({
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
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);
    await context.close();
  });

  test('home limpa: zero erros de console, zero 4xx/5xx, zero imagens quebradas', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('GTA VI');
    await expectAllImagesLoaded(page);
    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('navegação completa: Busca -> Editoria -> Matéria -> Review -> Newsletter -> institucionais', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');

    // Busca Ctrl+K (com repetição: em CPU lenta a hidratação pode demorar)
    const searchInput = page.getByPlaceholder(/Buscar por jogo/i);
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(searchInput).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
    await searchInput.fill('elden');
    await page
      .getByRole('dialog', { name: 'Buscar matérias' })
      .getByRole('link', { name: /Elden Ring/i })
      .click();
    await expect(page).toHaveURL(new RegExp(`/materia/${REVIEW_SLUG}`));
    await expect(page.locator('h1')).toContainText('Elden Ring');

    // Review com nota e fontes primárias
    await expect(page.getByText('9,5/10').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fontes primárias' })).toBeVisible();
    await expectAllImagesLoaded(page);

    // Editoria Reviews
    await page.goto('/editoria/reviews');
    await expect(page.locator('h1')).toHaveText('Reviews');
    await page
      .locator('main')
      .getByRole('link', { name: /Elden Ring/i })
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`/materia/${REVIEW_SLUG}`));

    // Newsletter
    await page.goto('/#newsletter');
    await page.getByLabel('Seu e-mail').fill('leitor@exemplo.com');
    await page.getByLabel(/Aceito receber a newsletter/i).check();
    await page.getByRole('button', { name: 'Assinar grátis' }).click();
    await expect(page.getByText('Inscrição confirmada.')).toBeVisible();

    // Institucionais
    await page.goto('/sobre');
    await expect(page.locator('h1')).toContainText('Sobre');
    await expect(page.getByText(/curadoria é humana/i)).toBeVisible();
    await page.goto('/privacidade');
    await expect(page.locator('h1')).toContainText('Privacidade');
    await expect(page.getByText(/LGPD/).first()).toBeVisible();

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('editorias e matéria SSR: conteúdo completo no HTML', async ({ request }) => {
    const games = await (await request.get('/editoria/games')).text();
    expect(games).toContain('GTA VI');
    expect(games).toContain('Nintendo Switch 2');
    const materia = await (await request.get(`/materia/${REVIEW_SLUG}`)).text();
    expect(materia).toContain('Terra das Sombras');
    expect(materia).toContain('reviewRating');
    expect(materia).toContain('"ratingValue":9.5');
  });
});

test.describe('Aether Geek — Neo-Retrô: tema, salvos, ticker e responsividade', () => {
  test('tema claro/escuro: alternância manual persiste após reload', async ({ page }) => {
    const audit = watch(page);
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Alternar tema claro/escuro' });
    await expect(toggle).toBeVisible();
    const themeOf = () =>
      page.evaluate(() => document.documentElement.dataset.theme ?? null);
    const before = await themeOf();
    await toggle.click();
    await expect
      .poll(themeOf, { message: 'data-theme deve mudar ao alternar' })
      .not.toBe(before);
    const chosen = await themeOf();
    expect(chosen === 'dark' || chosen === 'light').toBeTruthy();
    await page.reload();
    await expect
      .poll(themeOf, { message: 'tema salvo deve persistir após reload' })
      .toBe(chosen);
    await toggle.click();
    await expect.poll(themeOf).not.toBe(chosen);
    expect(audit.consoleErrors).toEqual([]);
  });

  test('botão salvar: aria-pressed alterna e persiste no localStorage', async ({ page }) => {
    await page.goto('/');
    const grid = page.locator('section[aria-labelledby="ultimas"]');
    // Botão fixado no primeiro card (o aria-label muda ao salvar, então
    // ancoramos no artigo, não no texto do botão).
    const save = grid.locator('article').first().getByRole('button');
    await save.scrollIntoViewIfNeeded();
    await expect(save).toHaveAttribute('aria-pressed', 'false');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    const saveAfter = grid.locator('article').first().getByRole('button');
    await saveAfter.scrollIntoViewIfNeeded();
    await expect(saveAfter).toHaveAttribute('aria-pressed', 'true');
    await saveAfter.click();
    await expect(saveAfter).toHaveAttribute('aria-pressed', 'false');
  });

  test('ticker: botão de pausar alterna aria-pressed', async ({ page }) => {
    await page.goto('/');
    const pause = page.getByRole('button', { name: 'Pausar ticker' });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
    await pause.click();
    const resume = page.getByRole('button', { name: 'Retomar ticker' });
    await expect(resume).toHaveAttribute('aria-pressed', 'true');
    await resume.click();
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
  });

  test('responsividade: zero overflow horizontal e componentes-chave visíveis', async ({
    page,
  }) => {
    const audit = watch(page);
    const width = page.viewportSize()?.width ?? 0;
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.getByText('EM PAUTA')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
    const review = page.locator('#review-semana');
    await review.scrollIntoViewIfNeeded();
    await expect(review).toBeVisible();
    await expect(page.locator('#review-semana .score-track')).toBeVisible();
    await page.locator('#ultimas').scrollIntoViewIfNeeded();
    await expect(
      page.locator('section[aria-labelledby="ultimas"] article').first(),
    ).toBeVisible();
    const bottomNav = page.getByRole('navigation', { name: 'Navegação principal mobile' });
    if (width < 1024) {
      await expect(bottomNav).toBeVisible();
    } else {
      await expect(bottomNav).toBeHidden();
    }
    await expectAllImagesLoaded(page);
    for (const route of ['/', `/materia/${REVIEW_SLUG}`, '/editoria/games']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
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
