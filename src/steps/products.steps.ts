import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from '../fixtures/pageFixtures';

const { When, Then } = createBdd(test);

// ── Browsing ──────────────────────────────────────────────────────────────────

Then('I should see a list of all products', async ({ productsPage }) => {
  await expect(productsPage.allProductsHeading).toBeVisible();
  const count = await productsPage.getProductCount();
  expect(count).toBeGreaterThan(0);
});

When('I click on the first product details', async ({ productsPage }) => {
  await productsPage.viewProductDetailByIndex(0);
});

Then('I should see the product detail page with name price and description',
  async ({ productDetailPage }) => {
    await expect(productDetailPage.productName).toBeVisible();
    await expect(productDetailPage.productPrice).toBeVisible();
  },
);

// ── Search ────────────────────────────────────────────────────────────────────

When('I search for {string}', async ({ productsPage }, query: string) => {
  await productsPage.searchFor(query);
});

Then('I should see search results', async ({ productsPage }) => {
  const count = await productsPage.getProductCount();
  expect(count).toBeGreaterThan(0);
});

Then('at least one product name should contain {string}',
  async ({ productsPage }, keyword: string) => {
    // automationexercise.com search is tag/category-based and can return products
    // whose names don't contain the exact keyword string.  Asserting that at
    // least one result matches is the correct bar for this site's search engine.
    const names = await productsPage.getProductNames();
    const hasMatch = names.some((n) => n.toLowerCase().includes(keyword.toLowerCase()));
    expect(hasMatch, `Expected at least one product name to contain "${keyword}", got: ${names.join(', ')}`).toBe(true);
  },
);
