import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';
import { TEST_CARD } from '../data/testData';

const { When, Then, Before } = createBdd(test);

// ── Slow-test annotation ──────────────────────────────────────────────────────
//
// Checkout scenarios span 4-5 pages (products → cart → checkout → payment →
// confirmation).  Tripling per-page timeouts keeps them stable without
// inflating the rest of the suite.

Before({ tags: '@slow' }, async ({ page }) => {
  page.setDefaultTimeout(30_000);
  page.setDefaultNavigationTimeout(90_000);
});

// ── Checkout assertions ───────────────────────────────────────────────────────

Then('I should see the checkout address and order summary', async ({ checkoutPage }) => {
  await expect(checkoutPage.deliveryAddressBlock).toBeVisible();
  await expect(checkoutPage.placeOrderButton).toBeVisible();
});

Then('the delivery address should contain my registered details',
  async ({ checkoutPage, userSession }) => {
    const lines = await checkoutPage.getDeliveryAddressLines();
    const combined = lines.join(' ').toLowerCase();
    expect(combined).toContain(userSession.firstName.toLowerCase());
    expect(combined).toContain(userSession.city.toLowerCase());
  },
);

// ── Checkout actions ──────────────────────────────────────────────────────────

When('I place the order with a comment and payment details',
  async ({ checkoutPage, paymentPage }) => {
    await checkoutPage.addComment('Automated test order — please ignore');
    await checkoutPage.placeOrder();
    await paymentPage.payWithCard(TEST_CARD);
  },
);

Then('the order should be confirmed', async ({ orderConfirmationPage }) => {
  await expect(orderConfirmationPage.orderPlacedHeading).toBeVisible();
});
