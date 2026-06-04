import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { faker } from '@faker-js/faker';
import { test } from '../fixtures/pageFixtures';
import { logger } from '../utils/logger';

const { When, Then } = createBdd(test);

// ── Page transitions ──────────────────────────────────────────────────────────

When('I navigate to the login page', async ({ homePage }) => {
  await homePage.goToLoginSignup();
});

When('I navigate to the products page', async ({ homePage }) => {
  await homePage.goToProducts();
});

When('I navigate to the cart page', async ({ cartPage }) => {
  await cartPage.goto();
});

When('I navigate to the contact us page', async ({ contactUsPage }) => {
  await contactUsPage.goto();
});

Then('I should be on the login page', async ({ page }) => {
  await expect(page).toHaveURL(/\/login/);
});

// ── Newsletter subscription ───────────────────────────────────────────────────

When('I subscribe to the newsletter with a valid email', async ({ page, homePage, cartPage }) => {
  const email = faker.internet.email().toLowerCase();
  logger.info('Subscribing to newsletter', { email });

  const currentUrl = page.url();
  if (currentUrl.includes('view_cart')) {
    await cartPage.subscribeNewsletter(email);
  } else {
    await homePage.subscribeNewsletter(email);
  }
});

Then('I should see the subscription success message', async ({ page, homePage, cartPage }) => {
  const currentUrl = page.url();
  if (currentUrl.includes('view_cart')) {
    await expect(cartPage.subscribeSuccessAlert).toBeVisible();
  } else {
    await expect(homePage.subscribeSuccessAlert).toBeVisible();
  }
});
