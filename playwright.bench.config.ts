import { defineConfig, devices } from '@playwright/test';

/**
 * PF-001 input-latency benchmark (TS-BUILD-002 Workstream D).
 * Separate from the functional suite so benchmark variance can never
 * destabilise ordinary CI signal. Chromium only (documented procedure);
 * results are machine-specific measurements, not guarantees.
 */
export default defineConfig({
  testDir: './tests/benchmark',
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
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
