import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactUsPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageTextarea: Locator;
  readonly fileUploadInput: Locator;
  readonly submitButton: Locator;
  readonly successAlert: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    super(page);

    // data-qa attributes on this form
    this.nameInput        = page.getByTestId('name');
    this.emailInput       = page.getByTestId('email');
    this.subjectInput     = page.getByTestId('subject');
    this.messageTextarea  = page.getByTestId('message');
    this.fileUploadInput  = page.locator('input[name="upload_file"]');
    this.submitButton     = page.getByTestId('submit-button');
    // Scoped to #contact-page to avoid matching the newsletter success alert
    // which also uses .alert-success (strict mode would fail on 2 elements)
    this.successAlert     = page.locator('#contact-page .alert-success');
    this.homeButton       = page.getByRole('link', { name: 'Home' }).first();
  }

  async goto(): Promise<void> {
    await super.goto('/contact_us');
  }

  async fillForm(params: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<void> {
    await this.nameInput.fill(params.name);
    await this.emailInput.fill(params.email);
    await this.subjectInput.fill(params.subject);
    await this.messageTextarea.fill(params.message);

    // Attach a minimal in-memory file — no physical file needed
    await this.fileUploadInput.setInputFiles({
      name: 'attachment.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('playwright-selfheal test attachment'),
    });
  }

  async submit(): Promise<void> {
    // Register the dialog handler BEFORE clicking — the alert fires synchronously
    // on click so a post-click registration would miss it.
    this.page.once('dialog', (dialog) => void dialog.accept());
    await this.submitButton.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async isSuccessVisible(): Promise<boolean> {
    return this.successAlert.isVisible();
  }

  async goHome(): Promise<void> {
    await this.homeButton.click();
    await this.waitForReady();
  }
}
