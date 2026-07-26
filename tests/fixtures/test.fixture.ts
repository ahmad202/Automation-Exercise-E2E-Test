import { test as base, expect as baseExpect, Page } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { SignupPage } from '../pages/signup.page';
import { ProductsPage } from '../pages/products.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { PaymentPage } from '../pages/payment.page';
import { OrderConfirmationPage } from '../pages/order-confirmation.page';
import { ContactPage } from '../pages/contact.page';
import { InfoPage } from '../pages/info.page';
import { buildUser, UserData } from '../utils/test-data';

/**
 * Third-party ad and analytics traffic, blocked on every page.
 *
 * This is a correctness measure, not a speed optimisation. During exploration a
 * Google vignette interstitial swallowed a real click — the URL became
 * `/account_created#google_vignette` and the navigation never happened. The
 * same ad scripts also inject anchors *into* product-name paragraphs, so that
 * a product reads "Sleeves Top and Short - Blue & PinkNew Product Alerts".
 * Both make the suite non-deterministic if left unblocked.
 */
const THIRD_PARTY_NOISE =
  /googlesyndication|doubleclick|googletagservices|googletagmanager|google-analytics|adservice\.google|adtrafficquality|fundingchoicesmessages|adsbygoogle|ezoic|ezodn|pagead/i;

type Pages = {
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  productsPage: ProductsPage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  orderConfirmationPage: OrderConfirmationPage;
  contactPage: ContactPage;
  infoPage: InfoPage;
};

type Fixtures = Pages & {
  /**
   * A throwaway account, registered before the test and deleted afterwards.
   * The browser is left signed in as this user.
   */
  registeredUser: UserData;
};

/** Registers an account through the UI and returns signed in. */
export async function registerUser(page: Page, user: UserData): Promise<void> {
  const loginPage = new LoginPage(page);
  const signupPage = new SignupPage(page);

  await loginPage.goto();
  await loginPage.startSignup(user.name, user.email);
  await signupPage.completeRegistration(user);
  await signupPage.expectAccountCreated();
  await signupPage.continueFromConfirmation();

  // The fixture promises a signed-in browser, so it proves that before the
  // test starts rather than leaving the first action to race the redirect.
  await baseExpect(page.getByRole('banner').getByText('Logged in as')).toBeVisible();
}

/**
 * Best-effort teardown. The test may have finished signed in, signed out, or
 * having already deleted the account itself, so every branch is tolerated and
 * failures here never fail the test.
 */
async function removeAccount(page: Page, user: UserData): Promise<void> {
  const signedIn = async () =>
    page.getByRole('banner').getByText('Logged in as').isVisible().catch(() => false);

  try {
    await page.goto('/');
    if (!(await signedIn())) {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(user.email, user.password);
      await page.waitForLoadState('domcontentloaded');
      // Still signed out means the account is already gone — nothing to clean.
      if (!(await signedIn())) return;
    }
    await page.goto('/delete_account');
  } catch (error) {
    console.warn(`[teardown] could not delete ${user.email}: ${(error as Error).message}`);
  }
}

export const test = base.extend<Fixtures>({
  // Overriding the built-in `page` applies ad blocking to every test.
  page: async ({ page }, use) => {
    await page.route(THIRD_PARTY_NOISE, (route) => route.abort());
    await use(page);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailPage: async ({ page }, use) => use(new ProductDetailPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  orderConfirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),
  infoPage: async ({ page }, use) => use(new InfoPage(page)),

  registeredUser: async ({ page }, use) => {
    const user = buildUser();
    await registerUser(page, user);
    await use(user);
    await removeAccount(page, user);
  },
});

export { expect } from '@playwright/test';
