import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class AccountDeletedPage extends BasePage {
  readonly heading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading        = page.getByRole('heading', { name: 'Account Deleted!' });
    this.continueButton = page.getByTestId('continue-button');
  }

  async isDisplayed(): Promise<boolean> {
    return this.heading.isVisible();
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
    await this.waitForReady();
  }
}
