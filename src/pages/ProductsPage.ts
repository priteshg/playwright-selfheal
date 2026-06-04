import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  // ── Listing ────────────────────────────────────────────────────────────────
  readonly allProductsHeading: Locator;
  readonly productCards: Locator; // each .product-image-wrapper card
  readonly productNames: Locator; // <p> inside each card

  // ── Search ─────────────────────────────────────────────────────────────────
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsSection: Locator;

  // ── Post-add-to-cart modal ─────────────────────────────────────────────────
  readonly addToCartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page);

    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    // CSS fallback — no role or test-id on individual product cards
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.productNames = page.locator('.features_items .productinfo p');

    this.searchInput            = page.locator('#search_product');
    this.searchButton           = page.locator('#submit_search');
    this.searchedProductsSection = page.locator('#searched-products');

    this.addToCartModal         = page.locator('#cartModal');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartButton         = this.addToCartModal.getByRole('link', { name: 'View Cart' });
  }

  async goto(): Promise<void> {
    await super.goto('/products');
  }

  async waitForReady(): Promise<void> {
    await super.waitForReady();
    await this.allProductsHeading.waitFor({ state: 'visible' });
  }

  async searchFor(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchButton.click();
    // After search the heading changes to "SEARCHED PRODUCTS" — not "All Products"
    // so calling waitForReady() would time out. Use a plain load-state wait instead.
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Hovers a product card and clicks its "Add to cart" link.
   * @param index 0-based card index on the current page.
   */
  async addProductToCartByIndex(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await card.hover();
    // The overlay uses a CSS transition: pointer-events may still be 'none'
    // while opacity animates in.  force: true bypasses the actionability check
    // so the click lands as soon as the element is in the DOM.
    await card.locator('a.add-to-cart').first().click({ force: true });
    await this.addToCartModal.waitFor({ state: 'visible' });
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.addToCartModal.waitFor({ state: 'hidden' });
  }

  async viewCart(): Promise<void> {
    await this.viewCartButton.click();
    await this.waitForReady();
  }

  /** Clicks the "View" (detail) button for the card at the given index. */
  async viewProductDetailByIndex(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    // "View Product" is a sibling link to the hover overlay.
    // After navigation we are on /product_details/N, not the products listing,
    // so calling waitForReady() (which waits for "All Products" heading) would
    // time out.  Use a plain load-state wait instead.
    await card.getByRole('link', { name: 'View Product' }).click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }
}
