import path from 'path';
import { test, expect } from '../../fixtures/test.fixture';
import { uniqueEmail } from '../../utils/test-data';

const UPLOAD_FILE = path.join(__dirname, '../../fixtures/files/sample-upload.txt');

test.describe('Contact form', () => {
  test.beforeEach(async ({ contactPage }) => {
    await contactPage.goto();
    await expect(contactPage.getInTouchHeading).toBeVisible();
  });

  test('should submit the form with an attachment @smoke', async ({ page, contactPage }) => {
    const details = {
      name: 'AE Tester',
      email: uniqueEmail('contact'),
      subject: 'Automated end-to-end check',
      message: 'Submitted by the Playwright suite. No reply required.',
    };

    await contactPage.fillForm(details);
    await contactPage.attachFile(UPLOAD_FILE);

    await expect(contactPage.nameInput).toHaveValue(details.name);
    await expect(contactPage.emailInput).toHaveValue(details.email);
    await expect(contactPage.subjectInput).toHaveValue(details.subject);
    await expect(contactPage.messageInput).toHaveValue(details.message);

    // Submission is gated by a native confirm(); accept it.
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Press OK to proceed!');
      await dialog.accept();
    });

    await contactPage.submit();

    await contactPage.expectSubmissionSucceeded();
  });

  test('should not submit when the confirmation is dismissed', async ({ page, contactPage }) => {
    await contactPage.fillForm({
      name: 'AE Tester',
      email: uniqueEmail('contact'),
      subject: 'Dismissed submission',
      message: 'This message must never be sent.',
    });

    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toBe('Press OK to proceed!');
      await dialog.dismiss();
    });

    await contactPage.submit();

    // The form stays put and no success banner appears.
    await expect(contactPage.successBanner).toBeHidden();
    await expect(contactPage.submitButton).toBeVisible();
    await expect(contactPage.subjectInput).toHaveValue('Dismissed submission');
  });
});
