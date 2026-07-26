import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * The form at /contact_us.
 *
 * Submission is gated by a native `confirm("Press OK to proceed!")`, so every
 * test that clicks Submit must register a dialog handler first.
 */
export class ContactPage extends BasePage {
  readonly getInTouchHeading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectInput: Locator;
  readonly messageInput: Locator;
  readonly fileInput: Locator;
  readonly submitButton: Locator;
  readonly successBanner: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    super(page);

    this.getInTouchHeading = page.getByRole('heading', { name: 'Get In Touch' });
    this.nameInput = page.getByTestId('name');
    this.emailInput = page.getByTestId('email');
    this.subjectInput = page.getByTestId('subject');
    this.messageInput = page.getByTestId('message');
    // The file input has no label and no `data-qa` hook.
    this.fileInput = page.locator('input[name="upload_file"]');
    this.submitButton = page.getByTestId('submit-button');
    // Scoped to `.status` to distinguish it from the footer subscription
    // banner, which also carries `.alert-success` on this page.
    this.successBanner = page.locator('.status.alert-success');
    this.homeButton = page.getByRole('link', { name: 'Home' }).last();
  }

  async goto(): Promise<void> {
    await this.navigate('/contact_us');
  }

  async fillForm(fields: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<void> {
    await this.nameInput.fill(fields.name);
    await this.emailInput.fill(fields.email);
    await this.subjectInput.fill(fields.subject);
    await this.messageInput.fill(fields.message);
  }

  async attachFile(filePath: string): Promise<void> {
    await this.fileInput.setInputFiles(filePath);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async expectSubmissionSucceeded(): Promise<void> {
    await expect(this.successBanner).toBeVisible();
    await expect(this.successBanner).toContainText(
      'Success! Your details have been submitted successfully.',
    );
  }
}
