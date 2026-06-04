import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrderConfirmationPage extends BasePage {
  readonly orderPlacedHeading: Locator;
  readonly successMessage: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);

    this.orderPlacedHeading  = page.getByRole('heading', { name: 'Order Placed!' });
    this.successMessage      = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: /download invoice/i });
    this.continueButton      = page.getByRole('link', { name: 'Continue' });
  }

  async isOrderConfirmed(): Promise<boolean> {
    return this.orderPlacedHeading.isVisible();
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
    await this.waitForReady();
  }
}
