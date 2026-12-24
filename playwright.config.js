import { defineConfig } from '@playwright/test';

// E2E runs against the built dist via `vite preview` on :8124.
// Source-side gates (check.cjs / menu-test.cjs on :8123) live in
// scripts/pt-verify and are run manually.
export default defineConfig({
  testDir: 'test',
  testMatch: 'e2e.spec.js',
  timeout: 30000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8124',
    channel: 'chrome',
    viewport: { width: 1366, height: 900 },
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:8124',
    reuseExistingServer: true,
    timeout: 60000,
  },
});