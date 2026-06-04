import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';

const { Given, Then, When } = createBdd(test);

// ── Home page ─────────────────────────────────────────────────────────────────

Given('I am on the home page', async ({ homePage }) => {
  await homePage.goto();
});

When('I go back to the home page', async ({ homePage }) => {
  await homePage.goto();
});

Then('I should be on the home page', async ({ page }) => {
  await expect(page).toHaveURL('/');
});
