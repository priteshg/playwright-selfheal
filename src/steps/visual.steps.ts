import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';

// Import for side-effect: registers the @visual Before hook (stability CSS +
// timeout bump) so it is always active when this step file is loaded.
import '../fixtures/visualFixtures';

const { Then } = createBdd(test);

// ─── Named region map ─────────────────────────────────────────────────────────
//
// Maps the {string} region name used in feature steps to a CSS selector.
// Add new entries here when you need locator-scoped visual comparisons.

const REGION_SELECTORS: Record<string, string> = {
  // The <form> element by id — avoids ambiguity with the outer .contact-form
  // wrapper div which also matches `.contact-form` (strict mode violation).
  'contact-form':       '#contact-us-form',
  /** First product card on the listing / home page */
  'first-product-card': '.features_items .product-image-wrapper:first-child',
};

// ─── Stability helper ─────────────────────────────────────────────────────────

/**
 * Wait for the page to be fully settled before capturing a screenshot.
 *
 * Order matters:
 *  1. `networkidle` — all images, stylesheets and XHR requests have finished.
 *  2. `document.fonts.ready` — no FOUT / font-swap flash mid-render.
 *  3. 200 ms resting tick — any remaining RAF-driven repaints can flush.
 */
async function stabilise(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  // Pass as a string to avoid TypeScript resolving browser globals against
  // the Node lib.  Waits until all web fonts have finished loading.
  await page.evaluate('document.fonts.ready');
  await page.waitForTimeout(200);
}

// ─── Step definitions ─────────────────────────────────────────────────────────

/**
 * Full-page screenshot comparison.
 *
 * The {string} name becomes the snapshot filename: e.g. "home" → `home.png`.
 * On the first run (no baseline yet) Playwright writes the PNG and the test
 * passes.  On subsequent runs it compares against the saved baseline.
 */
Then('the {string} page should match its visual baseline',
  async ({ page }, name: string) => {
    await stabilise(page);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage:           true,
      animations:         'disabled',
      maxDiffPixelRatio:  0.01,
    });
  },
);

/**
 * Locator-scoped screenshot comparison.
 *
 * The {string} name must be a key in REGION_SELECTORS above.
 * Only the bounding box of the matched element is captured — useful for
 * isolating a form or card while ignoring surrounding chrome.
 */
Then('the {string} region should match its visual baseline',
  async ({ page }, name: string) => {
    const selector = REGION_SELECTORS[name];
    if (!selector) {
      throw new Error(
        `Unknown visual region "${name}". ` +
        `Add it to REGION_SELECTORS in src/steps/visual.steps.ts`,
      );
    }
    const locator = page.locator(selector);
    await locator.waitFor({ state: 'visible' });
    await stabilise(page);
    await expect(locator).toHaveScreenshot(`${name}.png`, {
      animations:        'disabled',
      maxDiffPixelRatio: 0.01,
    });
  },
);
