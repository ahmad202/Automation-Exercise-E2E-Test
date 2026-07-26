import { test, expect } from '../../fixtures/test.fixture';
import { uniqueEmail } from '../../utils/test-data';

/**
 * The subscription block is rendered in the footer of every page, so it is
 * exercised from more than one route. Its success banner is pre-rendered behind
 * a `hide` class, which is why visibility — not presence — is asserted.
 */
test.describe('Footer subscription', () => {
  test('should subscribe from the home page @smoke', async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.subscriptionHeading).toBeVisible();
    await expect(homePage.subscribeSuccess).toBeHidden();

    await homePage.subscribe(uniqueEmail('subscriber'));

    await homePage.expectSubscriptionSucceeded();
  });

  test('should subscribe from the cart page', async ({ cartPage }) => {
    await cartPage.goto();

    await expect(cartPage.subscriptionHeading).toBeVisible();

    await cartPage.subscribe(uniqueEmail('subscriber'));

    await cartPage.expectSubscriptionSucceeded();
  });
});
