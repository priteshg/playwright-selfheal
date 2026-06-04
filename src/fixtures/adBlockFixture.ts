import { test as base } from 'playwright-bdd';

/**
 * Hostnames whose requests should be aborted to reduce ad-driven flakiness.
 * automationexercise.com serves Google Ads that occasionally overlay clickable
 * elements and cause genuine test failures on the public site.
 */
const AD_HOSTNAMES = [
  'doubleclick.net',
  'googlesyndication.com',
  'google-analytics.com',
  'googletagmanager.com',
  'adservice.google.com',
  'pagead2.googlesyndication.com',
  'tpc.googlesyndication.com',
];

/**
 * Auto-fixture that aborts ad/tracking requests for every test.
 *
 * Using `{ auto: true }` means no step file or page object needs to reference
 * `_adBlock` — it is set up automatically before the test's `page` is used.
 * Because the route handler is attached to the BrowserContext, every page
 * opened in that context inherits the block.
 */
export const test = base.extend<{ _adBlock: void }>({
  // eslint-disable-next-line no-empty-pattern
  _adBlock: [async ({ context }, use) => {
    await context.route(
      (url) => AD_HOSTNAMES.some((host) => url.hostname.includes(host)),
      (route) => route.abort(),
    );
    await use();
  }, { auto: true }],
});
