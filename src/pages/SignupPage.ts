import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import type { UserData } from '../data/testData';

export class SignupPage extends BasePage {
  // ── Account information ────────────────────────────────────────────────────
  readonly mrRadio: Locator;
  readonly mrsRadio: Locator;
  readonly passwordInput: Locator;
  readonly dobDaySelect: Locator;
  readonly dobMonthSelect: Locator;
  readonly dobYearSelect: Locator;
  readonly newsletterCheckbox: Locator;
  readonly offersCheckbox: Locator;

  // ── Address information ────────────────────────────────────────────────────
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly address1Input: Locator;
  readonly address2Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileInput: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    super(page);

    // Radios use HTML ids (no data-qa)
    this.mrRadio  = page.locator('#id_gender1');
    this.mrsRadio = page.locator('#id_gender2');

    // data-qa attributes
    this.passwordInput = page.getByTestId('password');
    this.dobDaySelect   = page.getByTestId('days');
    this.dobMonthSelect = page.getByTestId('months');
    this.dobYearSelect  = page.getByTestId('years');

    this.newsletterCheckbox = page.locator('#newsletter');
    this.offersCheckbox     = page.locator('#optin');

    this.firstNameInput = page.getByTestId('first_name');
    this.lastNameInput  = page.getByTestId('last_name');
    this.companyInput   = page.getByTestId('company');
    this.address1Input  = page.getByTestId('address');
    this.address2Input  = page.getByTestId('address2');
    this.countrySelect  = page.getByTestId('country');
    this.stateInput     = page.getByTestId('state');
    this.cityInput      = page.getByTestId('city');
    this.zipcodeInput   = page.getByTestId('zipcode');
    this.mobileInput    = page.getByTestId('mobile_number');

    this.createAccountButton = page.getByTestId('create-account');
  }

  /** Fills and submits the full account-creation form (signup step 2). */
  async fillAccountDetails(user: UserData): Promise<void> {
    // Gender
    if (user.gender === 'Mr') {
      await this.mrRadio.check();
    } else {
      await this.mrsRadio.check();
    }

    await this.passwordInput.fill(user.password);

    // Date of birth
    await this.dobDaySelect.selectOption(user.dobDay);
    await this.dobMonthSelect.selectOption({ label: user.dobMonth });
    await this.dobYearSelect.selectOption(user.dobYear);

    // Optional: opt in to newsletter
    await this.newsletterCheckbox.check();

    // Address
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.address1Input.fill(user.address1);
    await this.address2Input.fill(user.address2);
    await this.countrySelect.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileInput.fill(user.mobileNumber);

    await this.createAccountButton.click();
  }
}
