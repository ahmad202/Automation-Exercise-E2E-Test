import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export type CategoryParent = 'Women' | 'Men' | 'Kids';

/**
 * The catalogue at /products, plus the category and brand result pages that
 * share its markup.
 *
 * Product cards carry no role or landmark of their own, so the card wrapper is
 * addressed by class — the one documented CSS fallback in this suite. Every
 * locator *inside* a card is then derived from that scope, which also solves a
 * strict-mode trap: each card renders two identical `.add-to-cart` links (a
 * base one and a hover-overlay copy), so on this page 34 cards yield 68 links.
 */
export class ProductsPage extends BasePage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly resultsTitle: Locator;
  readonly categoryAccordion: Locator;
  readonly brandList: Locator;

  constructor(page: Page) {
    super(page);

    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.searchInput = page.getByRole('textbox', { name: 'Search Product' });
    // No accessible name on this button — it renders as a bare icon.
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.resultsTitle = page.locator('.features_items .title');
    this.categoryAccordion = page.locator('#accordian');
    this.brandList = page.locator('.brands-name');
  }

  async goto(): Promise<void> {
    await this.navigate('/products');
  }

  /**
   * Submits a product search. The form does not submit on Enter, so the button
   * must be clicked.
   */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  card(index: number): Locator {
    return this.productCards.nth(index);
  }

  /**
   * Adds a card's product to the cart the way a user does: hover the card to
   * reveal the overlay, then click the overlay's button. The overlay sits on
   * top of the base button, so clicking the base one is liable to be
   * intercepted.
   */
  async addCardToCart(index: number): Promise<void> {
    await this.waitForHandlersBound();
    const card = this.card(index);
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await card.locator('.product-overlay .add-to-cart').click();
  }

  /** The product id the card's controls are bound to. */
  async cardProductId(index: number): Promise<string> {
    const id = await this.card(index).locator('.add-to-cart').first().getAttribute('data-product-id');
    if (!id) throw new Error(`Card ${index} has no data-product-id`);
    return id;
  }

  async cardName(index: number): Promise<string> {
    return (await this.card(index).locator('.productinfo p').first().innerText()).trim();
  }

  async openCardDetails(index: number): Promise<void> {
    await this.card(index).getByRole('link', { name: 'View Product' }).click();
  }

  /**
   * Expands a top-level category (Women / Men / Kids).
   *
   * Matched on an end-anchored regex rather than a plain name, because both
   * simpler options are wrong here: the accessible name is prefixed with a Font
   * Awesome glyph so `exact: true` never matches, while loose substring
   * matching would let "Men" also select "Women".
   */
  async expandCategory(parent: CategoryParent): Promise<void> {
    await this.categoryAccordion.getByRole('link', { name: new RegExp(`${parent}$`) }).click();
  }

  /**
   * A child category link scoped to its parent panel. Scoping is mandatory:
   * "Dress" exists under both Women and Kids.
   */
  categoryLink(parent: CategoryParent, child: string): Locator {
    return this.page.locator(`#${parent}`).getByRole('link', { name: child, exact: true });
  }

  brandLink(brand: string): Locator {
    return this.brandList.getByRole('link', { name: brand });
  }

  /** The product count the sidebar advertises for a brand, e.g. "(6) Polo". */
  async advertisedBrandCount(brand: string): Promise<number> {
    const text = await this.brandLink(brand).innerText();
    const match = text.match(/\((\d+)\)/);
    if (!match) throw new Error(`No count found in brand link "${text}"`);
    return Number(match[1]);
  }

  async expectSearchResultsShown(): Promise<void> {
    await expect(this.searchedProductsHeading).toBeVisible();
    expect(await this.productCards.count()).toBeGreaterThan(0);
  }
}
