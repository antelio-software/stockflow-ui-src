import { defineConfig, devices } from '@playwright/test';

const testPort = 5176;
export const testBaseURL = `http://localhost:${testPort}`;

export default defineConfig({
  testDir: './tests/e2e/features',
  fullyParallel: true,
  timeout: 60 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
  retries: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: testBaseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      // E2E selectors/assertions are written against the English UI.
      use: { ...devices['Desktop Chrome'], locale: 'en-US' },
    },
  ],
  webServer: {
    command: `pnpm dev --host 127.0.0.1 --port ${testPort}`,
    url: testBaseURL,
    timeout: 60_000,
  },
});
