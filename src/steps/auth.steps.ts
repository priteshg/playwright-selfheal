import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';
import { generateUser } from '../data/testData';
import { logger } from '../utils/logger';

const { Given, When, Then } = createBdd(test);

// ─── Shared setup step ────────────────────────────────────────────────────────

/**
 * Creates a brand-new account through the UI and stores credentials in
 * `userSession` for use by later login / checkout / delete steps.
 * Navigates back to the home page when done so subsequent steps start fresh.
 */
Given('I have a registered account', async ({
  page, loginPage, signupPage, accountCreatedPage, homePage, userSession,
}) => {
  const user = generateUser();
  Object.assign(userSession, user);
  logger.info('Registering background account', { email: user.email });

  await page.goto('/login');
  await loginPage.enterSignupDetails(user.name, user.email);
  await signupPage.fillAccountDetails(user);
  await accountCreatedPage.continue();
  // Continue lands on home with user logged in.
  // Log out so the "Signup / Login" nav link is visible for subsequent steps.
  await homePage.logout();
});

// ─── Registration steps ───────────────────────────────────────────────────────

When('I enter new user signup details', async ({ loginPage, userSession }) => {
  const user = generateUser();
  Object.assign(userSession, user);
  logger.info('Entering signup details', { email: user.email });
  await loginPage.enterSignupDetails(user.name, user.email);
});

When('I complete the account creation form', async ({ signupPage, userSession }) => {
  await signupPage.fillAccountDetails(userSession);
});

Then('the account created page should be displayed', async ({ accountCreatedPage }) => {
  await expect(accountCreatedPage.heading).toBeVisible();
});

When('I continue after account creation', async ({ accountCreatedPage }) => {
  await accountCreatedPage.continue();
});

When('I try to sign up with email {string}', async ({ loginPage, userSession }, email: string) => {
  const user = generateUser();
  Object.assign(userSession, user);
  // Use the provided email instead of the generated one
  userSession.email = email;
  await loginPage.enterSignupDetails(user.name, email);
});

Then('I should see the signup error {string}', async ({ loginPage }, _message: string) => {
  await expect(loginPage.signupErrorText).toBeVisible();
});

// ─── Login steps ──────────────────────────────────────────────────────────────

When('I login with valid credentials', async ({ loginPage, userSession }) => {
  logger.info('Logging in', { email: userSession.email });
  await loginPage.login(userSession.email, userSession.password);
});

When('I login with email {string} and password {string}',
  async ({ loginPage }, email: string, password: string) => {
    await loginPage.login(email, password);
  },
);

Then('I should be logged in', async ({ homePage }) => {
  await expect(homePage.loggedInBadge).toBeVisible();
});

Then('I should see the login error', async ({ loginPage }) => {
  await expect(loginPage.loginErrorText).toBeVisible();
});

// ─── Logout ───────────────────────────────────────────────────────────────────

When('I logout', async ({ homePage }) => {
  await homePage.logout();
});

// ─── Account deletion ─────────────────────────────────────────────────────────

When('I delete my account', async ({ page, homePage }) => {
  await homePage.deleteAccountLink.click();
  // Navigate to /delete_account — do NOT call homePage.waitForReady() because
  // that dispatches to HomePage.waitForReady() which expects .features_items.
  await page.waitForLoadState('domcontentloaded');
});

Then('the account deleted page should be displayed', async ({ accountDeletedPage }) => {
  await expect(accountDeletedPage.heading).toBeVisible();
});

// ─── Checkout registration prompt ─────────────────────────────────────────────

When('I register from the checkout prompt', async ({ cartPage }) => {
  await cartPage.clickRegisterLoginFromModal();
});
