import { test, expect } from '../../fixtures/test.fixture';

const PRODUCT_ID = 2;

/**
 * Documents the behaviour that drives this suite's isolation strategy: adding
 * the same product again *adds to* the existing line rather than replacing it,
 * and the cart lives on the session cookie. That is why no test shares a
 * `storageState` — two tests on one session would corrupt each other's cart.
 */
test.describe('Repeated add to cart', () => {
  test('should accumulate quantity instead of replacing it', async ({
    productDetailPage,
    cartPage,
  }) => {
    await productDetailPage.goto(PRODUCT_ID);
    await productDetailPage.addToCart();
    await productDetailPage.continueShopping();

    await cartPage.goto();
    await cartPage.expectLine(PRODUCT_ID, 1);

    await productDetailPage.goto(PRODUCT_ID);
    await productDetailPage.setQuantity(3);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    // A second line is never created for the same product.
    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.expectLine(PRODUCT_ID, 4);
  });

  test('should start every test with an empty cart', async ({ cartPage }) => {
    // Guards the isolation assumption itself: if contexts ever began sharing a
    // session, this is the test that would catch it first.
    await cartPage.goto();
    await cartPage.expectEmpty();
    await expect(cartPage.rows).toHaveCount(0);
  });
});
