import { test, expect } from '../../fixtures/test.fixture';
import { CATEGORIES, resultsHeadingPattern } from '../../utils/catalogue';

/**
 * Every category in the sidebar, each a distinct route and heading.
 *
 * Parameterised rather than looped inside one test so a broken category is
 * reported by name instead of collapsing the whole taxonomy into one failure.
 */
test.describe('Category navigation', () => {
  for (const { parent, child, id } of CATEGORIES) {
    test(`should open ${parent} > ${child}`, async ({ page, productsPage }) => {
      await productsPage.goto();

      await productsPage.expandCategory(parent);
      await productsPage.categoryLink(parent, child).click();

      await expect(page).toHaveURL(new RegExp(`/category_products/${id}\\b`));
      await expect(productsPage.resultsTitle).toHaveText(resultsHeadingPattern(parent, child));
      expect(await productsPage.productCards.count()).toBeGreaterThan(0);
    });
  }
});
