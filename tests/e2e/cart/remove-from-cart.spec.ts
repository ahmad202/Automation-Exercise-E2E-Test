import { test, expect } from '../../fixtures/test.fixture';

test.describe('Removing from the cart', () => {
  test('should remove products until the cart is empty @critical', async ({
    productDetailPage,
    cartPage,
  }) => {
    await productDetailPage.goto(1);
    await productDetailPage.addToCart();
    await productDetailPage.continueShopping();

    await productDetailPage.goto(2);
    await productDetailPage.addToCart();
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(2);

    const removedName = await cartPage.description(1).innerText();
    await cartPage.removeRow(1);

    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.row(2)).toBeVisible();
    await expect(cartPage.page.locator('#cart_info_table')).not.toContainText(removedName.trim());

    await cartPage.removeRow(2);

    // The empty-cart notice is always in the DOM, so visibility is the only
    // meaningful assertion here.
    await cartPage.expectEmpty();
  });
});
