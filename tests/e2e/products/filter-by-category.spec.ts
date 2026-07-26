import { test, expect } from '../../fixtures/test.fixture';

test.describe('Category filtering', () => {
  test('should filter products by a category @smoke', async ({ page, productsPage }) => {
    await productsPage.goto();

    await productsPage.expandCategory('Women');
    const dressUnderWomen = productsPage.categoryLink('Women', 'Dress');
    await expect(dressUnderWomen).toBeVisible();

    await dressUnderWomen.click();

    await expect(page).toHaveURL(/\/category_products\/1/);
    // The app renders "Women -  Dress Products" with a double space, so this
    // matches on a whitespace-tolerant pattern rather than an exact string.
    await expect(productsPage.resultsTitle).toHaveText(/Women\s*-\s*Dress Products/i);
    expect(await productsPage.productCards.count()).toBeGreaterThan(0);
  });

  /**
   * "Dress" exists under both Women and Kids. Scoping each link to its own
   * accordion panel is what keeps the two apart — an unscoped
   * `getByRole('link', { name: 'Dress' })` would be ambiguous.
   */
  test('should distinguish same-named categories under different parents', async ({
    page,
    productsPage,
  }) => {
    await productsPage.goto();

    await productsPage.expandCategory('Kids');
    await productsPage.categoryLink('Kids', 'Dress').click();

    await expect(page).toHaveURL(/\/category_products\/4/);
    await expect(productsPage.resultsTitle).toHaveText(/Kids\s*-\s*Dress Products/i);
  });
});
