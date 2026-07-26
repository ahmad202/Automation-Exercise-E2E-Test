import { test, expect } from '../../fixtures/test.fixture';

test.describe('Recommended items', () => {
  test('should add a recommended product to the cart @smoke', async ({
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.goto();

    await expect(homePage.recommendedItemsHeading).toBeVisible();
    expect(await homePage.recommendedCards().count()).toBeGreaterThan(0);

    const productId = await homePage.recommendedProductId(0);
    await homePage.addRecommendedToCart(0);

    await productDetailPage.expectAddedToCartModal();
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.expectLine(productId, 1);
  });

  test('should show the carousel and recommended strip on the home page', async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.slider).toBeVisible();
    await expect(homePage.featuresItemsHeading).toBeVisible();
    await expect(homePage.categoryHeading).toBeVisible();
    await expect(homePage.brandsHeading).toBeVisible();
    await expect(homePage.recommendedItemsHeading).toBeVisible();
  });
});
