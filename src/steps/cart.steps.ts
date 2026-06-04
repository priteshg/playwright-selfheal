import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';

const { When, Then } = createBdd(test);

// ── Adding to cart from the products listing ──────────────────────────────────

When('I add the first product to cart', async ({ productsPage }) => {
  await productsPage.addProductToCartByIndex(0);
  // Leave the modal open — caller decides whether to continue or view cart
});

When('I add the second product to cart', async ({ productsPage }) => {
  await productsPage.addProductToCartByIndex(1);
});

When('I continue shopping', async ({ productsPage }) => {
  await productsPage.continueShopping();
});

// ── Adding to cart from the product detail page ───────────────────────────────

When('I set the product quantity to {int}', async ({ productDetailPage }, qty: number) => {
  await productDetailPage.setQuantity(qty);
});

When('I add the product to cart from detail page', async ({ productDetailPage }) => {
  await productDetailPage.addToCart();
});

// ── Cart navigation ───────────────────────────────────────────────────────────

When('I view my cart', async ({ cartPage }) => {
  await cartPage.goto();
});

When('I proceed to checkout', async ({ cartPage }) => {
  await cartPage.proceedToCheckout();
});

// ── Cart assertions ───────────────────────────────────────────────────────────

Then('my cart should contain {int} items', async ({ cartPage }, expected: number) => {
  const actual = await cartPage.getItemCount();
  expect(actual).toBe(expected);
});

Then('the product in cart should have quantity {int}', async ({ cartPage }, expected: number) => {
  const actual = await cartPage.getProductQuantityByIndex(0);
  expect(actual).toBe(expected);
});

When('I remove the first product from cart', async ({ page, cartPage }) => {
  await cartPage.removeProductByIndex(0);
  // Brief wait for the row-removal animation to settle
  await page.waitForTimeout(500);
});

Then('my cart should be empty', async ({ cartPage }) => {
  await expect(cartPage.emptyCartMessage).toBeVisible();
});
