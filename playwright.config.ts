import { defineConfig, devices } from '@playwright/test';

// `npm run test:browser`: what the page tests can't see — clicks, scrolling, layout at
// phone and computer sizes, location, the theme button, and the signed-in pages with a
// made-up session. The site runs as in tests/support/browser-server.ts.
// Map tiles are never fetched (tests/browser/helpers.ts answers them with a blank image).

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4330',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'computer', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    // A phone, in the engine iPhones use.
    { name: 'phone', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'node tests/support/browser-server.ts',
    url: 'http://127.0.0.1:4330/en/',
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
});
