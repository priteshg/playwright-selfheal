import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

const testDir = defineBddConfig({
  features: ['features/**/*.feature'],
  steps:    ['src/steps/**/*.ts', 'src/fixtures/**/*.ts'],
  outputDir: '.features-gen',
  tags: process.env['TAGS'],
});

export default defineConfig({
  testDir,

  // Runtime tag filter mirrors bddgen filter so TAGS works end-to-end.
  ...( process.env['TAGS'] ? { grep: new RegExp(process.env['TAGS']) } : {} ),

  fullyParallel: true,
  forbidOnly:   Boolean(process.env['CI']),
  retries:      process.env['CI'] ? 2 : 0,
  workers:      process.env['CI'] ? 1 : undefined,

  use: {
    baseURL: process.env['PLAYWRIGHT_BASE_URL'] ?? 'https://automationexercise.com',

    // data-qa is the site's test-id attribute — preferred over data-testid
    testIdAttribute: 'data-qa',

    actionTimeout:     10_000,
    navigationTimeout: 30_000,

    trace:      'on-first-retry',
    screenshot: 'only-on-failure',
    video:      'off',
  },

  // ── Visual snapshot defaults ────────────────────────────────────────────────
  //
  // Applied to every toHaveScreenshot() call project-wide.
  // Individual call-sites may tighten these values but should not loosen them.
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.01,   // 1 % pixel tolerance — absorbs AA noise
      animations:        'disabled',
      threshold:         0.2,    // per-pixel colour-distance threshold (0–1)
    },
  },

  // Baselines live in baselines/<projectName>/<snapshotName>.png so they are
  // easy to review in PRs and clearly separated from generated test artefacts.
  snapshotPathTemplate: 'baselines/{projectName}/{arg}{ext}',

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  projects: [
    // ── Functional project ────────────────────────────────────────────────────
    // Runs all non-visual tests.  grepInvert prevents @visual scenarios from
    // accidentally running here when TAGS=@regression is set.
    {
      name: 'chromium',
      grepInvert: /@visual/,
      use: { ...devices['Desktop Chrome'] },
    },

    // ── Visual regression project ─────────────────────────────────────────────
    // Fixed viewport + locale/timezone for pixel-perfect baseline consistency.
    // Only runs @visual-tagged scenarios regardless of TAGS env var.
    {
      name: 'visual-chromium',
      grep: /@visual/,
      use: {
        ...devices['Desktop Chrome'],
        viewport:         { width: 1280, height: 720 },
        deviceScaleFactor: 1,
        locale:           'en-GB',
        timezoneId:       'Europe/London',
        colorScheme:      'light',
      },
    },
  ],
});
