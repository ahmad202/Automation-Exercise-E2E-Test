import { test, expect } from '../../fixtures/test.fixture';

/**
 * A basket of several products at different quantities — the case where a
 * pricing or rounding error in the order total would actually show up.
 */
test.describe('Multi-item orders', () => {
  test('should total a mixed basket correctly through to confirmation @critical', async ({
    productDetailPage,
    cartPage,
    checkoutPage,
    paymentPage,
    orderConfirmationPage,
    registeredUser,
  }) => {
    const basket = [
      { id: 1, quantity: 2 },
      { id: 2, quantity: 3 },
      { id: 3, quantity: 1 },
    ];

    for (const { id, quantity } of basket) {
      await productDetailPage.goto(id);
      await productDetailPage.setQuantity(quantity);
      await productDetailPage.addToCart();
      await productDetailPage.continueShopping();
    }

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(basket.length);

    for (const { id, quantity } of basket) {
      await cartPage.expectLine(id, quantity);
    }

    await cartPage.proceedToCheckout();
    await checkoutPage.expectLoaded();

    await checkoutPage.expectTotalMatchesLines();

    await checkoutPage.placeOrder();
    await paymentPage.expectLoaded();
    await paymentPage.payWith();

    await orderConfirmationPage.expectOrderPlaced();
    await checkoutPage.expectLoggedInAs(registeredUser.name);
  });
});
