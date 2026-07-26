import { Page, Locator, expect } from '@playwright/test';

/**
 * Shared behaviour for every page.
 *
 * The header and the footer subscription block are rendered on every route, so
 * they live here rather than being duplicated across page objects. The header
 * also doubles as the authentication indicator: signed in, "Signup / Login" is
 * replaced by "Logout" and "Delete Account".
 */
export abstract class BasePage {
  readonly page: Page;

  /**
   * Header links are scoped to the <header> banner landmark. Without scoping,
   * "Cart" would also match the "View Cart" link inside the add-to-cart modal.
   */
  readonly header: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly contactUsLink: Locator;
  readonly testCasesLink: Locator;
  readonly loggedInAs: Locator;

  /** Footer subscription block — present on every page. */
  readonly subscriptionHeading: Locator;
  readonly subscribeEmailInput: Locator;
  readonly subscribeButton: Locator;
  readonly subscribeSuccess: Locator;

  constructor(page: Page) {
    this.page = page;

    this.header = page.getByRole('banner');
    this.homeLink = this.header.getByRole('link', { name: 'Home' });
    this.productsLink = this.header.getByRole('link', { name: 'Products' });
    this.cartLink = this.header.getByRole('link', { name: 'Cart' });
    this.signupLoginLink = this.header.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = this.header.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = this.header.getByRole('link', { name: 'Delete Account' });
    this.contactUsLink = this.header.getByRole('link', { name: 'Contact us' });
    this.testCasesLink = this.header.getByRole('link', { name: 'Test Cases' });
    this.loggedInAs = this.header.getByText('Logged in as');

    this.subscriptionHeading = page.getByRole('heading', { name: 'Subscription' });
    // The app misspells this id as "susbscribe_email"; the subscribe button has
    // no accessible name at all, so neither can be reached by role or label.
    this.subscribeEmailInput = page.locator('#susbscribe_email');
    this.subscribeButton = page.locator('#subscribe');
    // Pre-rendered in the DOM behind a `hide` class, so presence proves nothing
    // — only visibility does.
    this.subscribeSuccess = page.locator('#success-subscribe');
  }

  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /**
   * Waits until the app's inline scripts have run.
   *
   * The app binds click handlers *directly* rather than by delegation — e.g.
   * `$(".check_out").on("click", ...)` — from scripts at the end of the
   * document. An element is therefore clickable well before it does anything,
   * and a click landing in that window is silently swallowed. Server-rendered
   * markup makes this easy to hit: a DOM assertion can pass while those scripts
   * are still pending. Resolves immediately once `load` has fired.
   */
  protected async waitForHandlersBound(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Fills the footer subscription form and submits it. */
  async subscribe(email: string): Promise<void> {
    await this.waitForHandlersBound();
    await this.subscribeEmailInput.fill(email);
    await this.subscribeButton.click();
  }

  async expectSubscriptionSucceeded(): Promise<void> {
    await expect(this.subscribeSuccess).toBeVisible();
    await expect(this.subscribeSuccess).toContainText('You have been successfully subscribed!');
  }

  async expectLoggedInAs(name: string): Promise<void> {
    await expect(this.loggedInAs).toBeVisible();
    await expect(this.loggedInAs).toContainText(name);
    await expect(this.logoutLink).toBeVisible();
    await expect(this.deleteAccountLink).toBeVisible();
  }

  async expectSignedOut(): Promise<void> {
    await expect(this.signupLoginLink).toBeVisible();
    await expect(this.logoutLink).toBeHidden();
  }

  /**
   * Signing out and deleting both navigate. Waiting for the destination URL
   * before asserting header state keeps those assertions off the outgoing page
   * — without it, WebKit in particular is slow enough that a check can run
   * against the pre-navigation DOM and fail intermittently.
   */
  async logout(): Promise<void> {
    await this.logoutLink.click();
    await this.page.waitForURL(/\/login/);
  }

  /** Deletes the signed-in account and asserts the confirmation. */
  async deleteAccount(): Promise<void> {
    await this.deleteAccountLink.click();
    await this.page.waitForURL(/\/delete_account/);
    // Do not assert the page title here: the app serves
    // "Automation Exercise - Account Created" on the deletion page.
    await expect(this.page.getByTestId('account-deleted')).toBeVisible();
  }
}
