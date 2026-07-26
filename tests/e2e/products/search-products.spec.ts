import { test, expect } from '../../fixtures/test.fixture';

test.describe('Product search', () => {
  test('should return results for a matching term @smoke', async ({ page, productsPage }) => {
    await productsPage.goto();

    await productsPage.search('dress');

    await expect(page).toHaveURL(/\/products\?search=dress/);
    await productsPage.expectSearchResultsShown();
  });

  /**
   * Deliberately *not* asserting that every result name contains the term.
   * Search also matches a product's category, so "dress" legitimately returns
   * items such as "Sleeveless Unicorn Patch Gown - Pink". The meaningful
   * invariant is that the result set is a strict, non-empty subset of the
   * catalogue.
   */
  test('should narrow the catalogue rather than returning everything', async ({ productsPage }) => {
    await productsPage.goto();
    const totalProducts = await productsPage.productCards.count();

    await productsPage.search('dress');
    await productsPage.expectSearchResultsShown();

    const resultCount = await productsPage.productCards.count();
    expect(resultCount).toBeGreaterThan(0);
    expect(resultCount).toBeLessThan(totalProducts);
  });

  test('should show no results for a term that matches nothing', async ({ productsPage }) => {
    await productsPage.goto();

    await productsPage.search('zzzznotaproduct');

    await expect(productsPage.searchedProductsHeading).toBeVisible();
    await expect(productsPage.productCards).toHaveCount(0);
  });
});
