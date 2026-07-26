import { test } from '../../fixtures/test.fixture';

/**
 * The strongest end-to-end signal in the app: data typed into the registration
 * form must survive all the way onto the order's delivery and billing blocks.
 */
test.describe('Checkout addresses', () => {
  test('should show the registered address for delivery and billing @critical', async ({
    productDetailPage,
    cartPage,
    checkoutPage,
    registeredUser,
  }) => {
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await cartPage.proceedToCheckout();
    await checkoutPage.expectLoaded();

    await checkoutPage.expectAddressMatches(checkoutPage.deliveryAddress, registeredUser);
    await checkoutPage.expectAddressMatches(checkoutPage.billingAddress, registeredUser);
  });
});
