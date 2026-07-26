import { test, expect } from '../../fixtures/test.fixture';

test.describe('Reference pages', () => {
  test('should open the Test Cases page from the header @smoke', async ({ page, homePage, infoPage }) => {
    await homePage.goto();

    await homePage.testCasesLink.click();

    await expect(page).toHaveURL(/\/test_cases/);
    await expect(infoPage.heading).toHaveText('Test Cases');
    expect(await infoPage.panels.count()).toBeGreaterThan(0);
  });

  test('should list the published test cases', async ({ infoPage }) => {
    await infoPage.gotoTestCases();

    await expect(infoPage.heading).toHaveText('Test Cases');
    // The site publishes 26 numbered cases; assert the list is substantial
    // rather than pinning an exact number the site owner may extend.
    expect(await infoPage.panels.count()).toBeGreaterThanOrEqual(26);
    await expect(infoPage.panelTitles.first()).toContainText('Test Case 1');
  });

  test('should list the practice APIs', async ({ page, infoPage }) => {
    await infoPage.gotoApiList();

    await expect(page).toHaveURL(/\/api_list/);
    await expect(infoPage.heading).toHaveText(/APIs? list for practice/i);
    expect(await infoPage.panels.count()).toBeGreaterThanOrEqual(14);
    await expect(infoPage.panelTitles.first()).toContainText('API 1');
  });
});

test.describe('Global navigation', () => {
  test('should reach every primary section from the header', async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    await homePage.productsLink.click();
    await expect(page).toHaveURL(/\/products/);

    await homePage.cartLink.click();
    await expect(page).toHaveURL(/\/view_cart/);

    await homePage.signupLoginLink.click();
    await expect(page).toHaveURL(/\/login/);

    await homePage.contactUsLink.click();
    await expect(page).toHaveURL(/\/contact_us/);

    await homePage.homeLink.click();
    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
  });

  test('should point Video Tutorials at the external channel', async ({ homePage }) => {
    await homePage.goto();

    // Asserted on the href rather than followed: navigating would take the
    // suite off the system under test and onto a third party.
    await expect(homePage.header.getByRole('link', { name: 'Video Tutorials' })).toHaveAttribute(
      'href',
      /youtube\.com/,
    );
  });
});
