import { test, expect } from '../../fixtures/test.fixture';

test.describe('Brand filtering', () => {
  test('should filter products by brand and match the advertised count', async ({
    page,
    productsPage,
  }) => {
    await productsPage.goto();

    const advertised = await productsPage.advertisedBrandCount('Polo');
    expect(advertised).toBeGreaterThan(0);

    await productsPage.brandLink('Polo').click();

    await expect(page).toHaveURL(/\/brand_products\/Polo/);
    await expect(productsPage.resultsTitle).toHaveText(/Brand\s*-\s*Polo Products/i);

    // The sidebar count is a promise to the user; the result set must honour it.
    await expect(productsPage.productCards).toHaveCount(advertised);
  });

  test('should switch between brands', async ({ page, productsPage }) => {
    await productsPage.goto();

    await productsPage.brandLink('Babyhug').click();
    await expect(page).toHaveURL(/\/brand_products\/Babyhug/);
    await expect(productsPage.resultsTitle).toHaveText(/Brand\s*-\s*Babyhug Products/i);

    await productsPage.brandLink('Biba').click();
    await expect(page).toHaveURL(/\/brand_products\/Biba/);
    await expect(productsPage.resultsTitle).toHaveText(/Brand\s*-\s*Biba Products/i);
  });
});
