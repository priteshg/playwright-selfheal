import { createBdd } from 'playwright-bdd';
import { test } from './pageFixtures';

const { Before } = createBdd(test);

/**
 * CSS injected into every page via addInitScript.
 *
 * Goals:
 *  1. Freeze all CSS animations / transitions so frames are deterministic.
 *  2. Hide elements whose content or position changes between runs:
 *     - Banner/hero carousel (random slide position)
 *     - "Recommended products" section (randomised item order)
 *     - Cookie / consent overlays (timing-dependent)
 *     - Ad slots (already network-blocked, but hide any residual containers)
 */
export const STABILITY_CSS = `
  /* ── Freeze motion ───────────────────────────────────────────────────────── */
  *, *::before, *::after {
    animation-duration:        0s !important;
    animation-delay:           0s !important;
    transition-duration:       0s !important;
    transition-delay:          0s !important;
    scroll-behavior:           auto !important;
  }

  /* ── Remove layout-contributing dynamic elements ────────────────────────── */
  /*
   * Use display:none (not visibility:hidden) so these elements are removed
   * from the document flow entirely.  visibility:hidden preserves layout space,
   * which causes page-height differences between runs when images load at
   * different speeds (e.g. the hero slider may be 0 px or 500 px tall
   * depending on whether its images arrived before networkidle).
   */

  /* Hero banner slider — height is image-dependent, varies per run */
  #slider,
  .owl-carousel,
  .nivo-slider,
  .nivo-controlNav,
  .nivo-directionNav,
  .owl-dots,
  .owl-nav,
  /* Carousel wrapper on the home page */
  #slider-carousel,
  .carousel-inner,

  /* "Recommended Items" — item order randomised per request */
  .recommended_items,
  #recommended-item-carousel,

  /* Floating subscribe / cookie popups */
  #subscribeModal,
  .modal-backdrop,
  .fc-consent-root,
  #cookieConsent,

  /* Ad containers (belt-and-braces on top of network blocking) */
  .adsbygoogle,
  [id^="google_ads"],
  iframe[src*="doubleclick"],
  iframe[src*="googlesyndication"] {
    display:        none !important;
  }
`;

/**
 * Before hook scoped to **@visual** scenarios only.
 *
 * - Registers `addInitScript` so the stability CSS is injected on every page
 *   load for the duration of the test (including the Background step's
 *   `homePage.goto()` which fires after this hook).
 * - Bumps the default action timeout; visual waits (networkidle + fonts) are
 *   slower than typical functional assertions.
 */
Before({ tags: '@visual' }, async ({ page }) => {
  // Pass as a string so TypeScript does not try to resolve browser globals
  // (document, etc.) against the Node lib.  The script is evaluated verbatim
  // in the page context before every navigation in this test.
  await page.addInitScript(`
    (function () {
      var style = document.createElement('style');
      style.id = '__pw-visual-stability__';
      style.textContent = ${JSON.stringify(STABILITY_CSS)};
      document.head.appendChild(style);
    })();
  `);

  // Visual scenarios wait for networkidle and can span multiple navigations —
  // give them generous timeouts so a briefly slow CDN doesn't fail the run.
  page.setDefaultTimeout(30_000);
  page.setDefaultNavigationTimeout(60_000);
});
