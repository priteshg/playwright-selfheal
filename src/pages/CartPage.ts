import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  // ── Table ──────────────────────────────────────────────────────────────────
  readonly cartTable: Locator;
  readonly cartRows: Locator;      // one <tr> per product line
  readonly emptyCartMessage: Locator;

  // ── Footer subscription (cart page also has the newsletter widget) ─────────
  readonly subscribeEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly subscribeSuccessAlert: Locator;

  // ── Actions ────────────────────────────────────────────────────────────────
  readonly proceedToCheckoutButton: Locator;
  // Modal shown when user is NOT logged in
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;

  constructor(page: Page) {
    super(page);

    this.cartTable    = page.locator('#cart_info table');
    this.cartRows     = page.locator('#cart_info tbody tr');
    this.emptyCartMessage = page.getByText('Cart is empty!');

    // Footer subscription (same ids as on the home page)
    this.subscribeEmailInput  = page.locator('#susbscribe_email');
    this.subscribeButton      = page.locator('#subscribe');
    this.subscribeSuccessAlert = page.locator('#success-subscribe').getByText('You have been successfully subscribed!');

    // CSS selector avoids ad-iframe overlay that blocks role-based click
    this.proceedToCheckoutButton = page.locator('a.check_out');
    this.checkoutModal           = page.locator('#checkoutModal');
    this.registerLoginLink       = this.checkoutModal.getByRole('link', { name: 'Register / Login' });
  }

  async goto(): Promise<void> {
    await super.goto('/view_cart');
  }

  async proceedToCheckout(): Promise<void> {
    // force: true bypasses any ad-iframe overlay sitting on top of the button
    await this.proceedToCheckoutButton.click({ force: true });
  }

  /** When not logged in, a modal offers Register / Login. */
  async clickRegisterLoginFromModal(): Promise<void> {
    await this.checkoutModal.waitFor({ state: 'visible' });
    await this.registerLoginLink.click();
    await this.waitForReady();
  }

  async removeProductByIndex(index: number): Promise<void> {
    await this.cartRows.nth(index).locator('.cart_quantity_delete').click();
  }

  async getItemCount(): Promise<number> {
    return this.cartRows.count();
  }

  async getProductQuantityByIndex(index: number): Promise<number> {
    const text = await this.cartRows
      .nth(index)
      .locator('.cart_quantity button')
      .textContent();
    return parseInt(text?.trim() ?? '0', 10);
  }

  async isCartEmpty(): Promise<boolean> {
    return this.emptyCartMessage.isVisible();
  }

  async subscribeNewsletter(email: string): Promise<void> {
    await this.subscribeEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  async isSubscribeSuccessVisible(): Promise<boolean> {
    return this.subscribeSuccessAlert.isVisible();
  }
}
