import { test, expect } from '../../fixtures/test.fixture';

test.describe('Adding to the cart from the listing', () => {
  test('should add a product to the cart from the products page @smoke @critical', async ({
    page,
    productsPage,
    productDetailPage,
    cartPage,
  }) => {
    await productsPage.goto();

    const productId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);

    await productDetailPage.expectAddedToCartModal();
    await productDetailPage.goToCartFromModal();

    await expect(page).toHaveURL(/\/view_cart/);
    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.expectLine(productId, 1);
  });

  test('should keep shopping after dismissing the confirmation modal', async ({
    productsPage,
    productDetailPage,
    cartPage,
  }) => {
    await productsPage.goto();

    const firstId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);
    await productDetailPage.continueShopping();

    const secondId = await productsPage.cardProductId(1);
    await productsPage.addCardToCart(1);
    await productDetailPage.continueShopping();

    await cartPage.goto();

    await expect(cartPage.rows).toHaveCount(2);
    await expect(cartPage.row(firstId)).toBeVisible();
    await expect(cartPage.row(secondId)).toBeVisible();
  });
});
