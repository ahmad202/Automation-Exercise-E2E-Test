import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { UserData, parsePrice } from '../utils/test-data';

/**
 * Order review at /checkout, reachable only when signed in.
 *
 * The two address blocks are the app's own ids and are the clearest evidence
 * that registration data survives all the way to the order.
 */
export class CheckoutPage extends BasePage {
  readonly addressDetailsHeading: Locator;
  readonly reviewOrderHeading: Locator;
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly commentBox: Locator;
  readonly placeOrderLink: Locator;
  readonly orderRows: Locator;
  readonly grandTotal: Locator;

  constructor(page: Page) {
    super(page);

    this.addressDetailsHeading = page.getByRole('heading', { name: 'Address Details' });
    this.reviewOrderHeading = page.getByRole('heading', { name: 'Review Your Order' });
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.commentBox = page.locator('textarea[name="message"]');
    this.orderRows = page.locator('#cart_info_table tbody tr').filter({ has: page.locator('.cart_total_price') });
    // The order table repeats `.cart_total_price` for every line and once more
    // for the order total, which is always the final occurrence.
    this.grandTotal = page.locator('.cart_total_price').last();
    // Same markup pattern as the cart's "Proceed To Checkout": an <a> carrying
    // a class and a click handler but no href, so it has no `link` role.
    this.placeOrderLink = page.getByText('Place Order');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/checkout/);
    await expect(this.addressDetailsHeading).toBeVisible();
    await expect(this.reviewOrderHeading).toBeVisible();
  }

  /** Asserts an address block reproduces every value given at registration. */
  async expectAddressMatches(block: Locator, user: UserData): Promise<void> {
    const expectedFragments = [
      `${user.title}. ${user.firstName} ${user.lastName}`,
      user.company,
      user.address1,
      user.address2,
      user.city,
      user.state,
      user.zipcode,
      user.country,
      user.mobile,
    ];

    for (const fragment of expectedFragments) {
      await expect(block, `address block should contain "${fragment}"`).toContainText(fragment);
    }
  }

  /**
   * Asserts the order total equals the sum of its line totals. The final
   * `.cart_total_price` is the order total, so the lines are everything before
   * it.
   */
  async expectTotalMatchesLines(): Promise<void> {
    const amounts = await this.page.locator('.cart_total_price').allInnerTexts();
    expect(amounts.length, 'order table should show line totals and an order total').toBeGreaterThan(1);

    const lineTotals = amounts.slice(0, -1).map(parsePrice);
    const orderTotal = parsePrice(amounts[amounts.length - 1]);
    const summed = lineTotals.reduce((total, line) => total + line, 0);

    expect(orderTotal, `order total should equal the sum of ${lineTotals.length} lines`).toBe(summed);
  }

  async addComment(comment: string): Promise<void> {
    await this.commentBox.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderLink.click();
  }
}
