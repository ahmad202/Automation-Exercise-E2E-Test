import { test, expect } from '../../fixtures/test.fixture';

test.describe('Login and logout', () => {
  test('should log in with valid credentials and log out again @smoke @critical', async ({
    page,
    loginPage,
    registeredUser,
  }) => {
    // Start from a clean signed-out state.
    await loginPage.logout();
    await expect(page).toHaveURL(/\/login/);
    await loginPage.expectSignedOut();

    await loginPage.login(registeredUser.email, registeredUser.password);

    await expect(page).toHaveURL(/automationexercise\.com\/?$/);
    await loginPage.expectLoggedInAs(registeredUser.name);

    await loginPage.logout();

    await expect(page).toHaveURL(/\/login/);
    await loginPage.expectSignedOut();
  });

  test('should keep the session across navigation', async ({
    homePage,
    productsPage,
    registeredUser,
  }) => {
    await homePage.expectLoggedInAs(registeredUser.name);

    await productsPage.goto();
    await productsPage.expectLoggedInAs(registeredUser.name);

    await homePage.goto();
    await homePage.expectLoggedInAs(registeredUser.name);
  });
});
