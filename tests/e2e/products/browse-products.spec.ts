import { test, expect } from '../../fixtures/test.fixture';

test.describe('Product catalogue', () => {
  test('should list all products and open a product detail page @smoke', async ({
    page,
    productsPage,
    productDetailPage,
  }) => {
    await productsPage.goto();

    await expect(productsPage.allProductsHeading).toBeVisible();
    expect(await productsPage.productCards.count()).toBeGreaterThan(30);

    await productsPage.openCardDetails(0);

    await expect(page).toHaveURL(/\/product_details\/\d+/);
    await expect(productDetailPage.productName).toBeVisible();
    await expect(productDetailPage.category).toBeVisible();
    await expect(productDetailPage.availability).toContainText('In Stock');
    await expect(productDetailPage.condition).toContainText('New');
    await expect(productDetailPage.brand).toBeVisible();
    await expect(productDetailPage.quantityInput).toHaveValue('1');
  });

  test('should show the product name and price on the detail page', async ({
    productDetailPage,
  }) => {
    await productDetailPage.goto(1);

    await expect(productDetailPage.productName).toHaveText('Blue Top');
    await expect(productDetailPage.category).toContainText('Women > Tops');
    await expect(productDetailPage.price).toContainText('Rs.');
  });
});
