import { defineConfig, devices } from '@playwright/test';

/**
 * TS-BUILD-001/002 browser tests.
 * Chromium + Firefox + WebKit automation engines (Playwright builds).
 * NOTE: Playwright "WebKit" is evidence about the WebKit engine under
 * automation — it is NOT Safari-on-macOS/iOS certification, and Firefox
 * automation is not every Firefox/OS combination. See TS-BUILD-002_EVIDENCE.
 */
export default defineConfig({
  testDir: './tests/browser',
  // Firefox/WebKit headless engines on shared CI/local runners need more
  // than 30s for cold Vite module graphs; serial workers avoid one dev
  // server being hammered by three engines at once. This loosens *time*,
  // never assertions.
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    navigationTimeout: 60_000,
    // WebKit typing via Playwright can be seconds per character on
    // emulated/loaded runners; action timeout must cover a full sentence.
    actionTimeout: 180_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173',
    cwd: 'apps/web',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
