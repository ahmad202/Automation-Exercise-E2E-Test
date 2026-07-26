import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/** The post-payment page at /payment_done/{amount}. */
export class OrderConfirmationPage extends BasePage {
  readonly orderPlacedHeading: Locator;
  readonly confirmationMessage: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);

    this.orderPlacedHeading = page.getByTestId('order-placed');
    this.confirmationMessage = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  async expectOrderPlaced(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment_done\/\d+/);
    await expect(this.orderPlacedHeading).toBeVisible();
    await expect(this.confirmationMessage).toBeVisible();
  }

  async continueShopping(): Promise<void> {
    await this.continueButton.click();
  }
}
