import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { parsePrice } from '../utils/test-data';

/**
 * The cart at /view_cart.
 *
 * Rows are keyed by `id="product-{id}"`, which is the app's own stable handle
 * for a line item — far safer than positional indexing once rows are removed.
 */
export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutLink: Locator;
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;
  readonly continueOnCartButton: Locator;

  constructor(page: Page) {
    super(page);

    this.rows = page.locator('#cart_info_table tbody tr');
    // Always present in the DOM behind `display:none`, so only `toBeVisible()`
    // distinguishes an empty cart from a populated one.
    this.emptyCartMessage = page.locator('#empty_cart');
    // Rendered as an <a> with no href, so it exposes no `link` role at all and
    // `getByRole('link', ...)` never matches it. Text is the next best handle.
    this.proceedToCheckoutLink = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
    this.registerLoginLink = this.checkoutModal.getByRole('link', { name: 'Register / Login' });
    this.continueOnCartButton = this.checkoutModal.getByRole('button', { name: 'Continue On Cart' });
  }

  async goto(): Promise<void> {
    await this.navigate('/view_cart');
  }

  row(productId: number | string): Locator {
    return this.page.locator(`#product-${productId}`);
  }

  description(productId: number | string): Locator {
    return this.row(productId).locator('.cart_description');
  }

  quantity(productId: number | string): Locator {
    return this.row(productId).locator('.cart_quantity');
  }

  unitPrice(productId: number | string): Locator {
    return this.row(productId).locator('.cart_price');
  }

  lineTotal(productId: number | string): Locator {
    return this.row(productId).locator('.cart_total_price');
  }

  async removeRow(productId: number | string): Promise<void> {
    await this.waitForHandlersBound();
    await this.row(productId).locator('.cart_quantity_delete').click();
    await expect(this.row(productId)).toHaveCount(0);
  }

  /** Asserts a line's quantity and that its total is unit price x quantity. */
  async expectLine(productId: number | string, quantity: number): Promise<void> {
    await expect(this.quantity(productId)).toHaveText(String(quantity));
    const unit = parsePrice(await this.unitPrice(productId).innerText());
    const total = parsePrice(await this.lineTotal(productId).innerText());
    expect(total, `line total for product ${productId}`).toBe(unit * quantity);
  }

  async expectEmpty(): Promise<void> {
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.emptyCartMessage).toContainText('Cart is empty!');
  }

  async proceedToCheckout(): Promise<void> {
    await this.waitForHandlersBound();
    await this.proceedToCheckoutLink.click();
  }

  /** The gate shown to signed-out shoppers instead of navigating to checkout. */
  async expectCheckoutGate(): Promise<void> {
    await expect(this.checkoutModal).toBeVisible();
    await expect(
      this.checkoutModal.getByText('Register / Login account to proceed on checkout.'),
    ).toBeVisible();
    await expect(this.registerLoginLink).toBeVisible();
    await expect(this.continueOnCartButton).toBeVisible();
  }
}
