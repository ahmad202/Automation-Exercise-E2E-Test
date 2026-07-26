import { test, expect } from '../../fixtures/test.fixture';
import { buildUser } from '../../utils/test-data';
import { registerUser } from '../../fixtures/test.fixture';

test.describe('Account deletion', () => {
  test('should delete an account and refuse the old credentials afterwards @critical', async ({
    page,
    loginPage,
    signupPage,
  }) => {
    // Registered inline rather than via the `registeredUser` fixture: deletion
    // is the behaviour under test, so the fixture's teardown would be redundant.
    const user = buildUser();
    await registerUser(page, user);
    await signupPage.expectLoggedInAs(user.name);

    await signupPage.deleteAccount();

    await signupPage.continueFromConfirmation();
    await signupPage.expectSignedOut();

    // The credentials must no longer work.
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await loginPage.expectLoginError();
    await expect(page).toHaveURL(/\/login/);
  });
});
