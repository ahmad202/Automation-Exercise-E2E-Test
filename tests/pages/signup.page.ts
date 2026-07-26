import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { UserData } from '../utils/test-data';

/**
 * The "Enter Account Information" form at /signup.
 *
 * `getByLabel` is unusable for two of these fields because the app's markup is
 * broken: the City input's accessible name is "City * Zipcode *" (it absorbs
 * the following label) and the Zipcode input has no accessible name at all.
 * The app's `data-qa` hooks are used instead — they cover every field here.
 */
export class SignupPage extends BasePage {
  readonly heading: Locator;
  readonly titleMr: Locator;
  readonly titleMrs: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly daySelect: Locator;
  readonly monthSelect: Locator;
  readonly yearSelect: Locator;
  readonly newsletterCheckbox: Locator;
  readonly specialOffersCheckbox: Locator;

  readonly addressHeading: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly companyInput: Locator;
  readonly address1Input: Locator;
  readonly address2Input: Locator;
  readonly countrySelect: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly zipcodeInput: Locator;
  readonly mobileInput: Locator;
  readonly createAccountButton: Locator;

  readonly accountCreatedHeading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);

    this.heading = page.getByRole('heading', { name: 'Enter Account Information' });
    this.titleMr = page.getByRole('radio', { name: 'Mr.' });
    this.titleMrs = page.getByRole('radio', { name: 'Mrs.' });
    this.nameInput = page.getByTestId('name');
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.daySelect = page.getByTestId('days');
    this.monthSelect = page.getByTestId('months');
    this.yearSelect = page.getByTestId('years');
    this.newsletterCheckbox = page.getByRole('checkbox', { name: 'Sign up for our newsletter!' });
    this.specialOffersCheckbox = page.getByRole('checkbox', {
      name: 'Receive special offers from our partners!',
    });

    this.addressHeading = page.getByRole('heading', { name: 'Address Information' });
    this.firstNameInput = page.getByTestId('first_name');
    this.lastNameInput = page.getByTestId('last_name');
    this.companyInput = page.getByTestId('company');
    this.address1Input = page.getByTestId('address');
    this.address2Input = page.getByTestId('address2');
    this.countrySelect = page.getByTestId('country');
    this.stateInput = page.getByTestId('state');
    this.cityInput = page.getByTestId('city');
    this.zipcodeInput = page.getByTestId('zipcode');
    this.mobileInput = page.getByTestId('mobile_number');
    this.createAccountButton = page.getByTestId('create-account');

    this.accountCreatedHeading = page.getByTestId('account-created');
    this.continueButton = page.getByTestId('continue-button');
  }

  /** Fills every field of the account form and submits it. */
  async completeRegistration(user: UserData): Promise<void> {
    await expect(this.heading).toBeVisible();

    await (user.title === 'Mr' ? this.titleMr : this.titleMrs).check();
    await this.passwordInput.fill(user.password);
    await this.daySelect.selectOption(user.birthDay);
    await this.monthSelect.selectOption(user.birthMonth);
    await this.yearSelect.selectOption(user.birthYear);
    await this.newsletterCheckbox.check();
    await this.specialOffersCheckbox.check();

    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.companyInput.fill(user.company);
    await this.address1Input.fill(user.address1);
    await this.address2Input.fill(user.address2);
    await this.countrySelect.selectOption(user.country);
    await this.stateInput.fill(user.state);
    await this.cityInput.fill(user.city);
    await this.zipcodeInput.fill(user.zipcode);
    await this.mobileInput.fill(user.mobile);

    await this.createAccountButton.click();
  }

  async expectAccountCreated(): Promise<void> {
    await expect(this.page).toHaveURL(/\/account_created/);
    await expect(this.accountCreatedHeading).toBeVisible();
  }

  /**
   * Clicks Continue on the "Account Created!" / "Account Deleted!" confirmation
   * and waits until the app has actually left that page.
   *
   * Without the wait the click that follows can be dispatched against the
   * outgoing document and silently lost — the failure mode that made the auth
   * specs intermittent on WebKit.
   */
  async continueFromConfirmation(): Promise<void> {
    await this.continueButton.click();
    await this.page.waitForURL((url) => !/(account_created|delete_account)/.test(url.pathname));
  }
}
