import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Padrão: Chromium próprio do Playwright (`npx playwright install chromium`;
// neste sandbox, o download oficial é bloqueado e o mirror funciona:
// PLAYWRIGHT_DOWNLOAD_HOST=https://cdn.npmmirror.com/binaries/playwright).
// Se PLAYWRIGHT_CHROMIUM_PATH apontar para um Chromium externo (ex.: o do
// runtime Hatch), ele exige uma política de domínios WebGL válida na
// inicialização; geramos uma mínima (o site não usa WebGL). Atenção: esse
// Chromium externo bloqueia navegação para 127.0.0.1 (política de rede local
// do sandbox), então ele não serve para os testes E2E locais.
function systemChromiumOptions() {
  const exe = process.env.PLAYWRIGHT_CHROMIUM_PATH;
  if (!exe || !fs.existsSync(exe)) return undefined;
  const policy = 'hatch-webgl-allowed-domains-v1\nexample.com\n';
  const policyFile = path.join(os.tmpdir(), 'aether-webgl-policy.txt');
  fs.writeFileSync(policyFile, policy);
  const sha256 = crypto.createHash('sha256').update(policy).digest('hex');
  return {
    executablePath: exe,
    args: [
      `--hatch-webgl-allowed-domains-file=${policyFile}`,
      `--hatch-webgl-allowed-domains-sha256=${sha256}`,
    ],
  };
}
const launchOptions = systemChromiumOptions();

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      // Chromium com viewport de tablet (o device iPad Mini usaria WebKit,
      // que não faz parte desta suíte — ver comentário no topo do arquivo).
      name: 'tablet',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 768, height: 1024 },
        hasTouch: true,
      },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'mobile-360',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `npm run start -- -H 127.0.0.1 -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
