import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // ── Hero / body ────────────────────────────────────────────────────────────
  readonly featuredProductsSection: Locator;

  // ── Footer subscription ────────────────────────────────────────────────────
  readonly subscriptionHeading: Locator;
  readonly subscribeEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly subscribeSuccessAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.featuredProductsSection = page.locator('.features_items');

    // Footer — CSS ids used because the site has no roles/test-ids here
    this.subscriptionHeading  = page.locator('#footer').getByText('Subscription', { exact: true });
    this.subscribeEmailInput  = page.locator('#susbscribe_email'); // note: site typo
    this.subscribeButton      = page.locator('#subscribe');
    this.subscribeSuccessAlert = page.locator('#success-subscribe').getByText('You have been successfully subscribed!');
  }

  async goto(): Promise<void> {
    await super.goto('/');
  }

  async waitForReady(): Promise<void> {
    await super.waitForReady();
    await this.featuredProductsSection.waitFor({ state: 'visible' });
  }

  async subscribeNewsletter(email: string): Promise<void> {
    await this.subscribeEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  async isSubscribeSuccessVisible(): Promise<boolean> {
    return this.subscribeSuccessAlert.isVisible();
  }
}
