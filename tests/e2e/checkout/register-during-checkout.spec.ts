import { test, expect } from '../../fixtures/test.fixture';
import { buildUser } from '../../utils/test-data';
import { registerUser } from '../../fixtures/test.fixture';

/**
 * The conversion path that matters most commercially: a guest fills a basket,
 * hits the checkout gate, registers on the spot, and completes the order — with
 * the basket surviving the account being created underneath it.
 */
test.describe('Register during checkout', () => {
  test('should let a guest register at the gate and finish the order @critical', async ({
    page,
    productDetailPage,
    cartPage,
    checkoutPage,
    paymentPage,
    orderConfirmationPage,
    signupPage,
  }) => {
    const user = buildUser();

    // Build the basket anonymously.
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();
    await expect(cartPage.rows).toHaveCount(1);

    // The gate stops the guest and offers registration.
    await cartPage.proceedToCheckout();
    await cartPage.expectCheckoutGate();
    await cartPage.registerLoginLink.click();
    await expect(page).toHaveURL(/\/login/);

    await registerUser(page, user);

    // The basket built as a guest must survive account creation.
    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.row(1)).toBeVisible();

    await cartPage.proceedToCheckout();
    await checkoutPage.expectLoaded();
    await checkoutPage.expectAddressMatches(checkoutPage.deliveryAddress, user);

    await checkoutPage.placeOrder();
    await paymentPage.expectLoaded();
    await paymentPage.payWith();
    await orderConfirmationPage.expectOrderPlaced();

    await orderConfirmationPage.continueShopping();
    await signupPage.deleteAccount();
  });
});
