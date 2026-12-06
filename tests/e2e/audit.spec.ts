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
  await page.waitForLoadState('networkidle');
  const broken = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return imgs
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') ?? '(sem src)');
  });
  expect(broken, `imagens quebradas: ${broken.join(', ')}`).toEqual([]);
}

test.describe('Aether Geek — Direção A: auditoria editorial, SEO e acessibilidade', () => {
  test('SEO na raiz: sitemap, news-sitemap, robots, rss geral, rss por editoria e OG respondem 200', async ({
    request,
  }) => {
    for (const route of [
      '/sitemap.xml',
      '/news-sitemap.xml',
      '/robots.txt',
      '/rss.xml',
      '/editoria/games/rss.xml',
      '/api/og?title=Teste&kicker=GAMES',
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
    expect(rss).toContain('GTA VI');
  });

  test('HTML inicial (sem JS) contém todas as matérias sem duplicar artigos na capa', async ({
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

    // Exatamente um h1 na página
    expect(await page.locator('h1').count()).toBe(1);

    // Zero matérias duplicadas dentro de <main> (dedupe por ID no servidor)
    const mainStoryLinks = await page.evaluate(() => {
      const links = Array.from(
        document.querySelectorAll('main a[href^="/materia/"]'),
      ).map((a) => a.getAttribute('href'));
      // Na review da semana há 2 links (título e CTA "Ler a review completa") dentro da mesma section #review-semana,
      // então contamos por seção/artigo único.
      const articleLinks = Array.from(
        document.querySelectorAll('main article a[href^="/materia/"], main #em-alta ~ ol a[href^="/materia/"]'),
      ).map((a) => a.getAttribute('href'));
      return { all: links.length, uniqueArticles: new Set(articleLinks).size, totalArticles: articleLinks.length };
    });
    expect(mainStoryLinks.uniqueArticles).toBe(mainStoryLinks.totalArticles);

    await context.close();
  });

  test('home limpa: zero erros de console, zero 4xx/5xx, zero imagens quebradas e zero violações axe WCAG AA', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('GTA VI');
    await expectAllImagesLoaded(page);

    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(axeResults.violations, JSON.stringify(axeResults.violations, null, 2)).toEqual([]);

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });

  test('navegação completa: Command Search (Ctrl+K) -> Matéria -> ReviewScore (role=meter) -> Newsletter -> Institucionais', async ({
    page,
  }) => {
    const audit = watch(page);
    await page.goto('/');

    // Busca Command Palette Ctrl+K agrupada por editoria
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

    // ReviewScore acessível (role=meter) + SourcesBox
    const meter = page.getByRole('meter').first();
    await expect(meter).toBeVisible();
    await expect(meter).toHaveAttribute('aria-valuenow', '9.5');
    await expect(page.getByRole('heading', { name: 'Fontes primárias' })).toBeVisible();
    await expectAllImagesLoaded(page);

    // Axe na página de matéria
    const axeArticle = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(axeArticle.violations, JSON.stringify(axeArticle.violations, null, 2)).toEqual([]);

    // Newsletter com double opt-in e sprite de moeda
    await page.goto('/#newsletter');
    const rejectCookiesBtn = page.getByRole('button', { name: 'Recusar não essenciais' });
    if (await rejectCookiesBtn.isVisible()) {
      await rejectCookiesBtn.click();
    }
    await page.getByLabel('Seu e-mail').fill('leitor@exemplo.com');
    await page.getByLabel(/Aceito receber a newsletter/i).check();
    await page.getByRole('button', { name: 'Assinar grátis' }).click();
    await expect(page.getByText('Inscrição confirmada.')).toBeVisible();

    // Institucionais e conformidade BR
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
    ] as const) {
      await page.goto(route);
      await expect(page.locator('h1')).toContainText(heading);
    }

    expect(audit.consoleErrors).toEqual([]);
    expect(audit.badResponses).toEqual([]);
  });
});

test.describe('Aether Geek — Preferências: idioma inteligente, tema Papel/CRT, salvos, ticker e responsividade', () => {
  test('idioma padrão PT-BR na primeira carga e alternância persistente nas preferências (Auto/EN/ES)', async ({
    browser,
  }) => {
    // 1. Mesmo em navegador en-US, primeira carga abre em PT-BR por padrão (Bloco A.1)
    const enContext = await browser.newContext({ locale: 'en-US' });
    const enPage = await enContext.newPage();
    await enPage.goto('/');
    await expect(enPage.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(enPage.getByText('EM PAUTA', { exact: true })).toBeVisible();

    // 2. Alternar nas preferências para Automático (detecta en-US) e depois para Español com persistência
    const menuBtn = enPage.getByRole('button', { name: 'Abrir menu' });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      await enPage
        .getByRole('dialog', { name: 'Abrir menu' })
        .getByRole('button', { name: /Preferências/i })
        .click();
    } else {
      await enPage
        .locator('#site-header')
        .getByRole('button', { name: /Preferências/i })
        .first()
        .click();
    }
    const dialog = enPage.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Automático (idioma do sistema)' }).click();
    await expect(enPage.locator('html')).toHaveAttribute('lang', 'en');
    await dialog.getByRole('button', { name: /Español/i }).click();
    await dialog.getByRole('button', { name: /Listo/i }).click();
    await expect(enPage.locator('html')).toHaveAttribute('lang', 'es');
    await expect(enPage.getByText('EN PAUTA', { exact: true })).toBeVisible();

    await enPage.reload();
    await expect(enPage.locator('html')).toHaveAttribute('lang', 'es');
    await enContext.close();
  });

  test('tema Papel/CRT: alternância manual persiste após reload', async ({ page }) => {
    const audit = watch(page);
    await page.goto('/');
    const menuBtn = page.getByRole('button', { name: 'Abrir menu' });
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
    }
    const toggle = page.getByRole('button', { name: 'Alternar tema claro/escuro' }).first();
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

  test('botão salvar: aria-pressed alterna e persiste no localStorage', async ({ page }) => {
    await page.goto('/');
    const grid = page.locator('section[aria-labelledby="ultimas"]');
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

  test('ticker: botão de pausar persiste após reload', async ({ page }) => {
    await page.goto('/');
    const pause = page.getByRole('button', { name: 'Pausar ticker' });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveAttribute('aria-pressed', 'false');
    await pause.click();
    const resume = page.getByRole('button', { name: 'Retomar ticker' });
    await expect(resume).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Retomar ticker' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('responsividade: zero overflow horizontal de 320px a 1440px', async ({ page }) => {
    const audit = watch(page);
    const width = page.viewportSize()?.width ?? 0;

    for (const route of ['/', `/materia/${REVIEW_SLUG}`, '/editoria/games', '/busca']) {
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
