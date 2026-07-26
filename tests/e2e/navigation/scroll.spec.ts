import { test, expect } from '../../fixtures/test.fixture';

/**
 * Scroll behaviour on the home page. The arrow is hidden until the page is
 * scrolled, which is itself part of the contract.
 */
test.describe('Scrolling', () => {
  test('should scroll back to the top using the arrow button @smoke', async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.scrollUpButton).toBeHidden();

    await homePage.scrollToBottom();
    await expect(homePage.subscriptionHeading).toBeVisible();
    expect(await homePage.scrollPosition()).toBeGreaterThan(0);

    await homePage.scrollUpButton.click();

    // The arrow animates back to the top and hides itself again.
    await expect(homePage.scrollUpButton).toBeHidden();
    await expect(homePage.featuresItemsHeading).toBeVisible();
    expect(await homePage.scrollPosition()).toBe(0);
  });

  test('should scroll back to the top without the arrow button', async ({ page, homePage }) => {
    await homePage.goto();

    await homePage.scrollToBottom();
    await expect(homePage.subscriptionHeading).toBeVisible();
    expect(await homePage.scrollPosition()).toBeGreaterThan(0);

    await page.keyboard.press('Home');

    await expect(homePage.featuresItemsHeading).toBeVisible();
    await expect(async () => {
      expect(await homePage.scrollPosition()).toBe(0);
    }).toPass();
  });
});
