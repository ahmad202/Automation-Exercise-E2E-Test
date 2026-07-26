import { test, expect } from '../../fixtures/test.fixture';

/**
 * The returning customer: already has an account, signs in first, then shops
 * and checks out without ever meeting the gate.
 */
test.describe('Login before checkout', () => {
  test('should let a returning customer sign in and order @critical', async ({
    loginPage,
    productDetailPage,
    cartPage,
    checkoutPage,
    paymentPage,
    orderConfirmationPage,
    registeredUser,
  }) => {
    // Start signed out so signing in is genuinely part of the journey.
    await loginPage.logout();
    await loginPage.expectSignedOut();

    await loginPage.login(registeredUser.email, registeredUser.password);
    await loginPage.expectLoggedInAs(registeredUser.name);

    await productDetailPage.goto(3);
    await productDetailPage.setQuantity(2);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await cartPage.expectLine(3, 2);

    // No gate for an authenticated shopper — straight to checkout.
    await cartPage.proceedToCheckout();
    await expect(cartPage.checkoutModal).toBeHidden();
    await checkoutPage.expectLoaded();

    await checkoutPage.addComment('Returning customer order.');
    await checkoutPage.placeOrder();

    await paymentPage.expectLoaded();
    await paymentPage.payWith();
    await orderConfirmationPage.expectOrderPlaced();
  });
});
