import { test, expect } from '../../fixtures/test.fixture';

test.describe('Guest checkout', () => {
  test('should require registration or login before checkout @critical', async ({
    page,
    productDetailPage,
    cartPage,
  }) => {
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(1);

    await cartPage.proceedToCheckout();

    // The gate is a modal, not a redirect — the URL must not change.
    await expect(page).toHaveURL(/\/view_cart/);
    await cartPage.expectCheckoutGate();
  });

  test('should send a guest to the login page from the gate', async ({ page, productDetailPage, cartPage }) => {
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await cartPage.proceedToCheckout();
    await cartPage.registerLoginLink.click();

    await expect(page).toHaveURL(/\/login/);
  });
});
