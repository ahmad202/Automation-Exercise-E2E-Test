import { test, expect } from '../../fixtures/test.fixture';

/**
 * The shopper's real path: search, add straight from the results, then sign in
 * and find the basket intact.
 */
test.describe('Search then cart', () => {
  test('should add a product straight from search results @smoke', async ({
    productsPage,
    productDetailPage,
    cartPage,
  }) => {
    await productsPage.goto();
    await productsPage.search('top');
    await productsPage.expectSearchResultsShown();

    const productId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);
    await productDetailPage.expectAddedToCartModal();
    await productDetailPage.goToCartFromModal();

    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.expectLine(productId, 1);
  });

  test('should keep searched products in the cart after logging in @critical', async ({
    productsPage,
    productDetailPage,
    loginPage,
    cartPage,
    registeredUser,
  }) => {
    // Shop anonymously first.
    await loginPage.logout();

    await productsPage.goto();
    await productsPage.search('tshirt');
    await productsPage.expectSearchResultsShown();

    const firstId = await productsPage.cardProductId(0);
    await productsPage.addCardToCart(0);
    await productDetailPage.continueShopping();

    const secondId = await productsPage.cardProductId(1);
    await productsPage.addCardToCart(1);
    await productDetailPage.continueShopping();

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(2);

    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await loginPage.expectLoggedInAs(registeredUser.name);

    await cartPage.goto();
    await expect(cartPage.row(firstId)).toBeVisible();
    await expect(cartPage.row(secondId)).toBeVisible();
  });
});
