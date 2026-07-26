import { test, expect } from '../../fixtures/test.fixture';

const PRODUCT_ID = 1;

test.describe('Quantity on the product detail page', () => {
  test('should carry the chosen quantity through to the cart @critical', async ({
    productDetailPage,
    cartPage,
  }) => {
    await productDetailPage.goto(PRODUCT_ID);
    await expect(productDetailPage.quantityInput).toHaveValue('1');

    await productDetailPage.setQuantity(4);
    await productDetailPage.addToCart();
    await productDetailPage.expectAddedToCartModal();

    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(1);
    // Asserts quantity *and* that the line total is unit price x 4.
    await cartPage.expectLine(PRODUCT_ID, 4);
  });
});
