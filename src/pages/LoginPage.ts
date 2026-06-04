import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // ── Login form ─────────────────────────────────────────────────────────────
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;
  readonly loginErrorText: Locator;

  // ── Signup form (new user — step 1 of 2) ──────────────────────────────────
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;
  readonly signupErrorText: Locator;

  constructor(page: Page) {
    super(page);

    // Login section — data-qa attributes (resolved via testIdAttribute config)
    this.loginEmailInput    = page.getByTestId('login-email');
    this.loginPasswordInput = page.getByTestId('login-password');
    this.loginButton        = page.getByTestId('login-button');
    this.loginErrorText     = page.locator('.login-form').getByText('Your email or password is incorrect!');

    // Signup section
    this.signupNameInput  = page.getByTestId('signup-name');
    this.signupEmailInput = page.getByTestId('signup-email');
    this.signupButton     = page.getByTestId('signup-button');
    this.signupErrorText  = page.locator('.signup-form').getByText('Email Address already exist!');
  }

  async goto(): Promise<void> {
    await super.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
  }

  /** Fills step-1 signup (name + email) and clicks the signup button. */
  async enterSignupDetails(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
  }

  async isLoginErrorVisible(): Promise<boolean> {
    return this.loginErrorText.isVisible();
  }

  async isSignupErrorVisible(): Promise<boolean> {
    return this.signupErrorText.isVisible();
  }
}
