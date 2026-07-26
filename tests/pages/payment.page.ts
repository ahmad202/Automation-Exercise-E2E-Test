import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { TEST_CARD } from '../utils/test-data';

/** The card form at /payment. Every control carries a `data-qa` hook. */
export class PaymentPage extends BasePage {
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;

  constructor(page: Page) {
    super(page);

    this.nameOnCardInput = page.getByTestId('name-on-card');
    this.cardNumberInput = page.getByTestId('card-number');
    this.cvcInput = page.getByTestId('cvc');
    this.expiryMonthInput = page.getByTestId('expiry-month');
    this.expiryYearInput = page.getByTestId('expiry-year');
    this.payButton = page.getByTestId('pay-button');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/payment/);
    await expect(this.payButton).toBeVisible();
  }

  async payWith(card: typeof TEST_CARD = TEST_CARD): Promise<void> {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.number);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
    await this.payButton.click();
  }
}
