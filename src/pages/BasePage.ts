import type { Page, Locator } from '@playwright/test';
import { logger } from '../utils/logger';

/**
 * Base class for all Page Objects.
 *
 * Locator priority used throughout this file and subclasses:
 *   1. getByRole  — most resilient, semantics-driven
 *   2. getByTestId — data-qa attributes (configured in playwright.config.ts)
 *   3. getByText  — visible text
 *   4. CSS / XPath — last resort, clearly commented
 */
export abstract class BasePage {
  // ── Shared header nav ──────────────────────────────────────────────────────
  protected readonly header: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly loginSignupLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  // "Logged in as <b>name</b>" list item
  readonly loggedInBadge: Locator;

  constructor(protected readonly page: Page) {
    this.header          = page.locator('#header');
    this.homeLink        = this.header.getByRole('link', { name: /home/i }).first();
    this.productsLink    = this.header.getByRole('link', { name: /products/i });
    this.cartLink        = this.header.getByRole('link', { name: /cart/i });
    this.loginSignupLink = this.header.getByRole('link', { name: /signup.*login/i });
    this.logoutLink      = this.header.getByRole('link', { name: /logout/i });
    this.deleteAccountLink = this.header.getByRole('link', { name: /delete account/i });
    this.loggedInBadge   = this.header.locator('li').filter({ hasText: 'Logged in as' });
  }

  // ── Navigation helpers ─────────────────────────────────────────────────────

  async goto(path: string): Promise<void> {
    logger.info('goto', { path });
    await this.page.goto(path);
    await this.waitForReady();
  }

  /** Wait for the page to be usable (DOM + network idle). */
  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ── Nav helpers ─────────────────────────────────────────────────────────────
  // These navigate AWAY from the current page, so we must NOT call
  // `this.waitForReady()` (which dispatches to the subclass and waits for
  // that page's own elements).  Use a plain domcontentloaded wait instead.

  async goHome(): Promise<void> {
    await this.homeLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async goToProducts(): Promise<void> {
    await this.productsLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async goToLoginSignup(): Promise<void> {
    await this.loginSignupLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ── State helpers ──────────────────────────────────────────────────────────

  async isLoggedIn(): Promise<boolean> {
    return this.loggedInBadge.isVisible();
  }

  async getLoggedInUsername(): Promise<string> {
    const text = await this.loggedInBadge.locator('b').textContent();
    return text?.trim() ?? '';
  }
}
