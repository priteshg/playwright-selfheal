import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import type { TestCard } from '../data/testData';

export class PaymentPage extends BasePage {
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payAndConfirmButton: Locator;

  constructor(page: Page) {
    super(page);

    // All inputs have data-qa attributes — resolved via testIdAttribute config
    this.nameOnCardInput   = page.getByTestId('name-on-card');
    this.cardNumberInput   = page.getByTestId('card-number');
    this.cvcInput          = page.getByTestId('cvc');
    this.expiryMonthInput  = page.getByTestId('expiry-month');
    this.expiryYearInput   = page.getByTestId('expiry-year');
    this.payAndConfirmButton = page.getByTestId('pay-button');
  }

  async fillPaymentDetails(card: TestCard): Promise<void> {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.number);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
  }

  async confirmPayment(): Promise<void> {
    await this.payAndConfirmButton.click();
    await this.waitForReady();
  }

  async payWithCard(card: TestCard): Promise<void> {
    await this.fillPaymentDetails(card);
    await this.confirmPayment();
  }
}
