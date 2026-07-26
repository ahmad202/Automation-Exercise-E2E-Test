import { test, expect } from '../../fixtures/test.fixture';
import { uniqueEmail } from '../../utils/test-data';

/**
 * No `beforeEach` navigation here on purpose: Playwright resolves a test's
 * fixtures before its hooks run, so a blanket `goto('/login')` would fire after
 * `registeredUser` had already signed the browser in, muddling the starting
 * state. Each test states its own starting point instead.
 */
test.describe('Login validation', () => {
  test('should reject login with an unregistered email @smoke', async ({ page, loginPage }) => {
    await loginPage.goto();
    await expect(loginPage.loginHeading).toBeVisible();

    await loginPage.login(uniqueEmail('nobody'), 'WrongPass123!');

    await expect(page).toHaveURL(/\/login/);
    await loginPage.expectLoginError();
    // A failed attempt must not create a session.
    await loginPage.expectSignedOut();
  });

  test('should reject login with the wrong password for a real account', async ({
    page,
    loginPage,
    registeredUser,
  }) => {
    // `registeredUser` leaves the browser signed in; sign out first.
    await loginPage.logout();
    await loginPage.expectSignedOut();

    await loginPage.login(registeredUser.email, 'DefinitelyNotTheRightPassword1!');

    await expect(page).toHaveURL(/\/login/);
    await loginPage.expectLoginError();
    await loginPage.expectSignedOut();
  });
});
