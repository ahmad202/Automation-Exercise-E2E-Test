import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * A single product at /product_details/{id}, including the add-to-cart modal.
 *
 * The modal is a Bootstrap 3 widget with no `dialog` role, so it is addressed
 * by id; its contents are then located by role within that scope.
 */
export class ProductDetailPage extends BasePage {
  readonly details: Locator;
  readonly productName: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;

  readonly cartModal: Locator;
  readonly viewCartLink: Locator;
  readonly continueShoppingButton: Locator;

  readonly reviewForm: Locator;
  readonly reviewNameInput: Locator;
  readonly reviewEmailInput: Locator;
  readonly reviewTextInput: Locator;
  readonly reviewSubmitButton: Locator;
  readonly reviewSuccess: Locator;
  readonly writeReviewTab: Locator;

  constructor(page: Page) {
    super(page);

    this.details = page.locator('.product-information');
    this.productName = this.details.getByRole('heading').first();
    this.category = this.details.getByText('Category:');
    this.price = this.details.locator('span span').first();
    // These three labels sit inside a <b> nested in the <p> that also holds the
    // value, so `getByText('Availability:')` resolves to the <b> alone and can
    // never contain "In Stock". Filtering the paragraph gets the whole line.
    this.availability = this.details.locator('p').filter({ hasText: 'Availability:' });
    this.condition = this.details.locator('p').filter({ hasText: 'Condition:' });
    this.brand = this.details.locator('p').filter({ hasText: 'Brand:' });
    this.quantityInput = page.locator('#quantity');
    this.addToCartButton = this.details.getByRole('button', { name: 'Add to cart' });

    this.cartModal = page.locator('#cartModal');
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });

    // Scoped to the review form: the footer's "Your email address" input would
    // otherwise also match "Email Address" under Playwright's case-insensitive
    // substring matching, making the locator ambiguous.
    this.reviewForm = page.locator('#review-form');
    this.reviewNameInput = this.reviewForm.getByRole('textbox', { name: 'Your Name' });
    this.reviewEmailInput = this.reviewForm.getByRole('textbox', { name: 'Email Address' });
    this.reviewTextInput = this.reviewForm.getByRole('textbox', { name: 'Add Review Here!' });
    this.reviewSubmitButton = this.reviewForm.getByRole('button', { name: 'Submit' });
    this.reviewSuccess = page.locator('#review-section').getByText('Thank you for your review.');
    this.writeReviewTab = page.getByRole('link', { name: 'Write Your Review' });
  }

  /**
   * Submits a product review.
   *
   * The handler is entirely client-side (`return false`) and reveals the
   * confirmation for **2 seconds only** before hiding it again and clearing the
   * fields — so the confirmation must be asserted immediately after submitting,
   * never after other work.
   */
  async submitReview(review: { name: string; email: string; text: string }): Promise<void> {
    await this.waitForHandlersBound();
    await this.reviewNameInput.fill(review.name);
    await this.reviewEmailInput.fill(review.email);
    await this.reviewTextInput.fill(review.text);
    await this.reviewSubmitButton.click();
  }

  /** The fields are cleared when the confirmation auto-hides after ~2s. */
  async expectReviewFormReset(): Promise<void> {
    await expect(this.reviewNameInput).toHaveValue('');
    await expect(this.reviewEmailInput).toHaveValue('');
    await expect(this.reviewTextInput).toHaveValue('');
  }

  async goto(productId: number | string): Promise<void> {
    await this.navigate(`/product_details/${productId}`);
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.waitForHandlersBound();
    await this.addToCartButton.click();
    await expect(this.cartModal).toBeVisible();
  }

  async expectAddedToCartModal(): Promise<void> {
    await expect(this.cartModal).toBeVisible();
    await expect(this.cartModal.getByText('Your product has been added to cart.')).toBeVisible();
    await expect(this.viewCartLink).toBeVisible();
    await expect(this.continueShoppingButton).toBeVisible();
  }

  async goToCartFromModal(): Promise<void> {
    await this.viewCartLink.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await expect(this.cartModal).toBeHidden();
  }
}
