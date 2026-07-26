import { test, expect } from '../../fixtures/test.fixture';

test.describe('Invoice', () => {
  /**
   * Repeats the purchase rather than chaining off `place-order.spec.ts`.
   * Slower, but it keeps the test independent — chaining would make this fail
   * for reasons that have nothing to do with invoices.
   */
  test('should download an invoice after placing an order', async ({
    productDetailPage,
    cartPage,
    checkoutPage,
    paymentPage,
    orderConfirmationPage,
    registeredUser,
  }) => {
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await cartPage.proceedToCheckout();
    await checkoutPage.expectLoaded();
    await checkoutPage.placeOrder();

    await paymentPage.expectLoaded();
    await paymentPage.payWith();
    await orderConfirmationPage.expectOrderPlaced();

    const downloadPromise = orderConfirmationPage.page.waitForEvent('download');
    await orderConfirmationPage.downloadInvoiceLink.click();
    const download = await downloadPromise;

    expect(download.url()).toMatch(/\/download_invoice\/\d+/);
    expect(download.suggestedFilename()).toMatch(/\.txt$/);

    await orderConfirmationPage.continueShopping();
    await orderConfirmationPage.expectLoggedInAs(registeredUser.name);
  });
});
