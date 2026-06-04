import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  // ── Address review ─────────────────────────────────────────────────────────
  readonly deliveryAddressBlock: Locator;
  readonly billingAddressBlock: Locator;

  // ── Order comment & CTA ────────────────────────────────────────────────────
  readonly commentTextarea: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);

    this.deliveryAddressBlock = page.locator('#address_delivery');
    this.billingAddressBlock  = page.locator('#address_invoice');
    this.commentTextarea      = page.locator('textarea.form-control');
    this.placeOrderButton     = page.getByRole('link', { name: 'Place Order' });
  }

  async goto(): Promise<void> {
    await super.goto('/checkout');
  }

  async waitForReady(): Promise<void> {
    await super.waitForReady();
    await this.deliveryAddressBlock.waitFor({ state: 'visible' });
  }

  async addComment(comment: string): Promise<void> {
    await this.commentTextarea.fill(comment);
  }

  async placeOrder(): Promise<void> {
    // After clicking "Place Order" we navigate to /payment — the checkout page
    // elements (e.g. #address_delivery) no longer exist, so calling
    // waitForReady() would time out.  Use a plain load-state wait instead.
    await this.placeOrderButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getDeliveryAddressLines(): Promise<string[]> {
    const block = this.deliveryAddressBlock;
    const lines = await block.locator('li').allTextContents();
    return lines.map((l) => l.trim()).filter(Boolean);
  }

  async isAddressDisplayed(): Promise<boolean> {
    return this.deliveryAddressBlock.isVisible();
  }
}
