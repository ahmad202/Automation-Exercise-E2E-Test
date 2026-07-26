import { test, expect } from '../../fixtures/test.fixture';

test.describe('Shopping from a brand page', () => {
  test('should add a brand product to the cart', async ({
    productsPage,
    productDetailPage,
    cartPage,
  }) => {
    await productsPage.goto();

    const advertised = await productsPage.advertisedBrandCount('Polo');
    await productsPage.brandLink('Polo').click();
    await expect(productsPage.productCards).toHaveCount(advertised);

    const productId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);

    await productDetailPage.expectAddedToCartModal();
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.expectLine(productId, 1);
  });

  test('should add products from two different brands', async ({
    productsPage,
    productDetailPage,
    cartPage,
  }) => {
    await productsPage.goto();
    await productsPage.brandLink('Babyhug').click();
    const firstId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);
    await productDetailPage.continueShopping();

    await productsPage.brandLink('Biba').click();
    const secondId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(2);
    await expect(cartPage.row(firstId)).toBeVisible();
    await expect(cartPage.row(secondId)).toBeVisible();
  });
});
