import { test, expect } from '../../fixtures/test.fixture';

test.describe('Signup validation', () => {
  test('should reject signup with an already registered email', async ({
    page,
    loginPage,
    signupPage,
    registeredUser,
  }) => {
    // `registeredUser` leaves us signed in; sign out to reach the signup form.
    await loginPage.logout();
    await loginPage.expectSignedOut();

    await loginPage.goto();
    await loginPage.startSignup('Someone Else', registeredUser.email);

    await expect(page).toHaveURL(/\/signup/);
    await loginPage.expectDuplicateEmailError();

    // The account form must not be offered for an email that already exists.
    await expect(signupPage.heading).toBeHidden();
  });
});
