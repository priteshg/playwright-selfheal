import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
  // ── Product info ───────────────────────────────────────────────────────────
  readonly productName: Locator;
  readonly productCategory: Locator;
  readonly productPrice: Locator;
  readonly productAvailability: Locator;

  // ── Add to cart controls ───────────────────────────────────────────────────
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;

  // ── Post-add modal ─────────────────────────────────────────────────────────
  readonly addToCartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartButton: Locator;

  constructor(page: Page) {
    super(page);

    // CSS selectors — the product-information section has no role/test-id
    this.productName         = page.locator('.product-information h2');
    this.productCategory     = page.locator('.product-information').getByText('Category:');
    this.productPrice        = page.locator('.product-information span span');
    this.productAvailability = page.locator('.product-information').getByText('Availability:');

    // Quantity input uses HTML id
    this.quantityInput    = page.locator('#quantity');
    this.addToCartButton  = page.getByRole('button', { name: /add to cart/i });

    this.addToCartModal         = page.locator('#cartModal');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartButton         = this.addToCartModal.getByRole('link', { name: 'View Cart' });
  }

  async setQuantity(qty: number): Promise<void> {
    await this.quantityInput.fill(String(qty));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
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

  async getProductName(): Promise<string> {
    return (await this.productName.textContent())?.trim() ?? '';
  }

  async getProductPrice(): Promise<string> {
    return (await this.productPrice.textContent())?.trim() ?? '';
  }

  async isDetailPageDisplayed(): Promise<boolean> {
    return this.productName.isVisible();
  }
}
