import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * The combined "Signup / Login" page at /login.
 *
 * It hosts two forms side by side, and both email inputs expose the identical
 * accessible name "Email Address". Any unscoped `getByPlaceholder('Email
 * Address')` or `getByRole('textbox', { name: 'Email Address' })` therefore
 * resolves to two elements and fails strict mode — which is why the app's own
 * `data-qa` hooks are used for the fields here.
 */
export class LoginPage extends BasePage {
  readonly loginHeading: Locator;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;

  readonly signupHeading: Locator;
  readonly signupNameInput: Locator;
  readonly signupEmailInput: Locator;
  readonly signupButton: Locator;

  /**
   * Errors render as a plain <p style="color:red">, not an ARIA alert, so
   * `getByRole('alert')` finds nothing on this page.
   */
  readonly loginError: Locator;
  readonly signupError: Locator;

  constructor(page: Page) {
    super(page);

    this.loginHeading = page.getByRole('heading', { name: 'Login to your account' });
    this.loginEmailInput = page.getByTestId('login-email');
    this.loginPasswordInput = page.getByTestId('login-password');
    this.loginButton = page.getByTestId('login-button');

    this.signupHeading = page.getByRole('heading', { name: 'New User Signup!' });
    this.signupNameInput = page.getByTestId('signup-name');
    this.signupEmailInput = page.getByTestId('signup-email');
    this.signupButton = page.getByTestId('signup-button');

    this.loginError = page.getByText('Your email or password is incorrect!');
    this.signupError = page.getByText('Email Address already exist!');
  }

  async goto(): Promise<void> {
    await this.navigate('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.loginEmailInput.fill(email);
    await this.loginPasswordInput.fill(password);
    await this.loginButton.click();
  }

  /** Submits the "New User Signup!" form, which leads to /signup. */
  async startSignup(name: string, email: string): Promise<void> {
    await this.signupNameInput.fill(name);
    await this.signupEmailInput.fill(email);
    await this.signupButton.click();
  }

  async expectLoginError(): Promise<void> {
    await expect(this.loginError).toBeVisible();
  }

  async expectDuplicateEmailError(): Promise<void> {
    await expect(this.signupError).toBeVisible();
  }
}
