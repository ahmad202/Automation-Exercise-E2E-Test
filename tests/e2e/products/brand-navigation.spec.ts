import { test, expect } from '../../fixtures/test.fixture';
import { BRANDS, resultsHeadingPattern } from '../../utils/catalogue';

/**
 * Every brand in the sidebar.
 *
 * The expected product count is read from the sidebar at runtime rather than
 * hard-coded, so these stay correct as the catalogue changes while still
 * proving the advertised count matches what the page actually renders.
 */
test.describe('Brand navigation', () => {
  for (const brand of BRANDS) {
    test(`should open the ${brand} brand page`, async ({ productsPage }) => {
      await productsPage.goto();

      const advertised = await productsPage.advertisedBrandCount(brand);
      await productsPage.brandLink(brand).click();

      await expect(productsPage.resultsTitle).toHaveText(resultsHeadingPattern('Brand', brand));
      await expect(productsPage.productCards).toHaveCount(advertised);
    });
  }
});
