import { test, expect } from '../../fixtures/test.fixture';

test.describe('Placing an order', () => {
  test('should complete a purchase from cart to confirmation @smoke @critical', async ({
    productDetailPage,
    cartPage,
    checkoutPage,
    paymentPage,
    orderConfirmationPage,
    registeredUser,
  }) => {
    await checkoutPage.expectLoggedInAs(registeredUser.name);

    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();
    await expect(cartPage.rows).toHaveCount(1);

    await cartPage.proceedToCheckout();
    await checkoutPage.expectLoaded();

    await checkoutPage.addComment('Placed by the automated end-to-end suite.');
    await checkoutPage.placeOrder();

    await paymentPage.expectLoaded();
    await paymentPage.payWith();

    await orderConfirmationPage.expectOrderPlaced();
  });
});
