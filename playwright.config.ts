import { defineConfig, devices } from '@playwright/test';
import type { ReporterDescription } from '@playwright/test';

const reporters: ReporterDescription[] = [
  ['html', { open: 'never' }],
  ['json', { outputFile: 'test-results/results.json' }],
];

if (process.env.CI) {
  // `github` annotates failures inline on the run; `junit` gives the pipeline a
  // machine-readable result file to publish or archive.
  reporters.push(['junit', { outputFile: 'test-results/junit.xml' }], ['github']);
} else {
  reporters.push(['list']);
}

/**
 * End-to-end configuration for https://automationexercise.com
 *
 * Two deliberate departures from the stock template, both forced by how the
 * application actually behaves (each verified against the live site):
 *
 * 1. There is no `setup` project persisting a shared `storageState`. The server
 *    keeps the cart on the session cookie and *accumulates* quantity when the
 *    same product is added again (observed: 1 + 3 = 4). Two tests sharing one
 *    session would therefore corrupt each other's cart. Playwright already
 *    hands every test a fresh context, which is precisely the isolation this
 *    app needs. Tests that require an account use the `registeredUser`
 *    fixture, which registers a throwaway account and deletes it in teardown.
 *
 * 2. `testIdAttribute` is remapped to `data-qa` — the hook the application
 *    itself ships on its auth, signup, payment and contact controls. Role and
 *    label selectors remain first choice everywhere else; `getByTestId` is
 *    used where the accessible name is ambiguous or missing (see pages/).
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,

  /* The target is a shared public site; a single retry absorbs its occasional
   * slow responses without masking genuine regressions. */
  retries: process.env.CI ? 2 : 1,

  /* Capped rather than left to default: this suite drives a third-party site
   * we do not own, so we deliberately avoid saturating it. CI keeps 2 rather
   * than dropping to 1 — a single worker would push the full 5-project matrix
   * past 30 minutes, and 2 is still gentle on the target. */
  workers: process.env.CI ? 2 : 4,

  reporter: reporters,

  /* Registration walks an 18-field form before a test even begins its
   * assertions, and checkout chains registration -> cart -> payment. */
  timeout: 90_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: process.env.BASE_URL || 'https://automationexercise.com',
    testIdAttribute: 'data-qa',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],

  /* No `webServer`: the system under test is a deployed site, not a local app. */
});
