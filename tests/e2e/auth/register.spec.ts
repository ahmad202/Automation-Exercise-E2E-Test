import { test, expect } from '../../fixtures/test.fixture';
import { buildUser } from '../../utils/test-data';

test.describe('Registration', () => {
  test('should register a new account end to end @smoke @critical', async ({
    page,
    loginPage,
    signupPage,
  }) => {
    const user = buildUser();

    await loginPage.goto();
    await expect(loginPage.signupHeading).toBeVisible();

    await loginPage.startSignup(user.name, user.email);

    await expect(page).toHaveURL(/\/signup/);
    await expect(signupPage.heading).toBeVisible();

    // The app carries the email over and locks it, so the value cannot drift
    // between the two forms.
    await expect(signupPage.emailInput).toHaveValue(user.email);
    await expect(signupPage.emailInput).toBeDisabled();
    await expect(signupPage.nameInput).toHaveValue(user.name);

    await signupPage.completeRegistration(user);

    await signupPage.expectAccountCreated();
    await signupPage.continueFromConfirmation();

    await signupPage.expectLoggedInAs(user.name);

    // Clean up: this test builds its own user rather than taking the
    // `registeredUser` fixture, because registration is the thing under test.
    await signupPage.deleteAccount();
  });

  test('should tick both opt-in checkboxes when requested', async ({ loginPage, signupPage }) => {
    const user = buildUser();

    await loginPage.goto();
    await loginPage.startSignup(user.name, user.email);
    await expect(signupPage.heading).toBeVisible();

    await signupPage.newsletterCheckbox.check();
    await signupPage.specialOffersCheckbox.check();

    await expect(signupPage.newsletterCheckbox).toBeChecked();
    await expect(signupPage.specialOffersCheckbox).toBeChecked();

    await signupPage.completeRegistration(user);
    await signupPage.expectAccountCreated();
    await signupPage.continueFromConfirmation();
    await signupPage.deleteAccount();
  });
});
