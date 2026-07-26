import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * The landing page. Navigation and the footer subscription live in
 * {@link BasePage} because they are global; what remains here is the carousel,
 * the recommended-items strip and the scroll-to-top control.
 */
export class HomePage extends BasePage {
  readonly featuresItemsHeading: Locator;
  readonly recommendedItemsHeading: Locator;
  readonly categoryHeading: Locator;
  readonly brandsHeading: Locator;
  readonly slider: Locator;
  readonly recommendedItems: Locator;
  readonly scrollUpButton: Locator;

  constructor(page: Page) {
    super(page);

    this.featuresItemsHeading = page.getByRole('heading', { name: 'Features Items' });
    this.recommendedItemsHeading = page.getByRole('heading', { name: 'recommended items' });
    this.categoryHeading = page.getByRole('heading', { name: 'Category' });
    this.brandsHeading = page.getByRole('heading', { name: 'Brands' });
    this.slider = page.locator('#slider-carousel');
    this.recommendedItems = page.locator('.recommended_items');
    // A bare icon anchor with no accessible name; hidden until the page scrolls.
    this.scrollUpButton = page.locator('#scrollUp');
  }

  async goto(): Promise<void> {
    await this.navigate('/');
  }

  /**
   * Only the carousel's active slide is interactable, so cards are scoped to
   * it. Unlike the main catalogue grid, these cards carry a single
   * `.add-to-cart` link rather than a base plus a hover-overlay duplicate.
   */
  recommendedCards(): Locator {
    return this.recommendedItems.locator('.carousel-inner .item.active .product-image-wrapper');
  }

  async recommendedProductId(index: number): Promise<string> {
    const id = await this.recommendedCards()
      .nth(index)
      .locator('.add-to-cart')
      .first()
      .getAttribute('data-product-id');
    if (!id) throw new Error(`Recommended card ${index} has no data-product-id`);
    return id;
  }

  async addRecommendedToCart(index: number): Promise<void> {
    await this.waitForHandlersBound();
    const card = this.recommendedCards().nth(index);
    await card.scrollIntoViewIfNeeded();
    await card.locator('.add-to-cart').first().click();
  }

  async scrollToBottom(): Promise<void> {
    await this.page.keyboard.press('End');
    await expect(this.scrollUpButton).toBeVisible();
  }

  async scrollPosition(): Promise<number> {
    return this.page.evaluate(() => Math.round(window.scrollY));
  }
}
