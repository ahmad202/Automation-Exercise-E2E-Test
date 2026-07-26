# Automation Exercise — E2E Test Plan

> **Status: implemented — full journey coverage.** 68 tests x 5 browser
> projects: **338 passed, 2 skipped, 0 failed** with retries disabled.
> The 2 skips are a documented application defect, not test debt (see below).
>
> ### Journey coverage
>
> | Area | Tests | Journeys |
> |---|---|---|
> | `auth/` | 8 | register, opt-ins, duplicate email, invalid login (unknown + wrong password), login, logout, session across navigation, delete account |
> | `products/` | 30 | browse, product detail, search (hit / narrowing / no-match), category filter, all 7 categories, brand filter, all 8 brands, brand switching, reviews (confirm + auto-reset), recommended items, carousel, search-then-cart, cart-after-login |
> | `cart/` | 10 | add from listing, add from detail with quantity, repeat-add accumulation, isolation guard, remove to empty, guest checkout gate, gate to login, brand-page shopping, two-brand basket, continue shopping |
> | `checkout/` | 6 | place order, register **during** checkout, login **before** checkout, multi-item totals, address matches registration, invoice download |
> | `session/` | 3 | guest cart merges into account cart on login, empty guest cart after logout, saved-cart restore |
> | `navigation/` | 7 | Test Cases page, API list page, header navigation, external link href, scroll-to-top via arrow, scroll without arrow |
> | `contact/` | 4 | submit with attachment, dismiss confirm, subscribe from home, subscribe from cart |
>
> ### App behaviours found by running the tests, not by reading the DOM
>
> - "Proceed To Checkout" and "Place Order" are `<a>` elements with **no href**,
>   so they expose no `link` role; they are located by text.
> - `Availability:` / `Condition:` / `Brand:` labels sit in a nested `<b>`, so
>   the label element alone never contains its value; the `<p>` is matched.
> - Click handlers are bound **directly** (`$(".check_out").on("click", ...)`)
>   from inline scripts, so controls are clickable before they do anything.
>   Interactions wait for `load` first.
> - The review form is client-side only (`return false`) and shows its
>   confirmation for **2 seconds** before hiding it and clearing the fields.
> - The footer's "Your email address" collides with the review form's "Email
>   Address" under case-insensitive substring matching; review locators are
>   scoped to `#review-form`.
> - `/test_cases` and `/api_list` repeat their own title in body copy and in a
>   panel title, so a role+name heading locator resolves to three elements;
>   `h2.title` is the unique page title.
>
> ### Open defect (the 2 skips)
>
> Signing in with an **empty** guest cart does not restore the account's saved
> cart on WebKit, but does on Chromium — reproduced deterministically at
> `--repeat-each=3 --retries=0` (Chromium 3/3 restore, WebKit 3/3 do not). The
> merge path (signing in while the guest cart has items) works on every engine.
> Asserted where it holds, skipped with that reason on WebKit.

## Application Overview

Target: https://automationexercise.com — a public Django e-commerce practice site (browse/search products, cart, register, checkout, pay, contact). Explored live on 2026-07-26; every selector, message and behaviour below was observed in the running app, not assumed.

FRAMEWORK DECISIONS (derived from exploration)

1. testIdAttribute: 'data-qa'. The app ships data-qa hooks on every auth, signup, payment and contact control (login-email, login-password, login-button, signup-name, signup-email, signup-button, name, email, password, days, months, years, first_name, last_name, company, address, address2, country, state, city, zipcode, mobile_number, create-account, account-created, account-deleted, continue-button, order-placed, name-on-card, card-number, cvc, expiry-month, expiry-year, pay-button, subject, message, submit-button). Set `use: { testIdAttribute: 'data-qa' }` in playwright.config.ts and prefer getByTestId for these. Role/label selectors remain first choice everywhere else.

2. Block third-party ads. A Google vignette interstitial hijacked a real click during exploration (URL became /account_created#google_vignette and navigation did not occur). Ads also inject stray anchors INTO product-name paragraphs, corrupting text (observed: "Sleeves Top and Short - Blue & PinkNew Product Alerts", "Long Maxi Tulle Fancy Dress Up Outfits -PinkKids' Tops"). Add a global route in a fixture blocking googlesyndication / doubleclick / adservice / googletagservices / ezoic. This is required for stability, not an optimisation.

3. Cart state is session-scoped and ACCUMULATES. Adding the same product again adds to the existing line rather than replacing it (verified: qty 1 + qty 3 = 4, Rs. 1600). Tests must not share a browser context/storageState for cart work; each cart test needs a fresh context or an explicit empty-cart precondition.

4. Data isolation for accounts. Registration requires a globally unique email. Generate per-test emails (e.g. `ae-${Date.now()}-${workerIndex}@example.com`) in utils/test-data.ts. Any test that registers must delete its account in teardown — /delete_account is one click and leaves the site clean.

KNOWN SELECTOR HAZARDS (must be honoured by generated code)

a. /login has TWO textboxes whose accessible name is "Email Address" (login form + signup form). Never use getByPlaceholder('Email Address') unscoped — use getByTestId('login-email') / getByTestId('signup-email').

b. The signup form has a broken label association: the City input's accessible name is "City * Zipcode *" and the Zipcode input has NO accessible name at all. getByLabel is unusable for both — use getByTestId('city') / getByTestId('zipcode'). This is a genuine a11y defect in the app; worth reporting separately.

c. Every product card renders TWO .add-to-cart links with the same data-product-id (base + hover overlay, both display:block). On /products that is 68 links for 34 cards. Unscoped getByRole('link', { name: 'Add to cart' }) throws a strict-mode violation. Always scope to the card wrapper and take .first().

d. Error messages are plain <p style="color:red">, NOT role="alert". getByRole('alert') finds nothing. Assert on text.

e. The footer subscribe button has no accessible name and the email input id is misspelled `susbscribe_email`. Use #subscribe / #susbscribe_email.

f. "Dress" exists as a category under BOTH Women and Kids. Scope category links to their accordion panel (#Women / #Kids).

g. Product search matches CATEGORY as well as name — searching "dress" returns "Sleeveless Unicorn Patch Gown - Pink" and "Sleeves Top and Short". Do NOT assert every result contains the search term; assert the "Searched Products" heading and a non-empty result set.

h. /delete_account renders <title>Automation Exercise - Account Created</title>. Do not assert on page title there.

i. The product search form does not submit on Enter; the #submit_search button must be clicked.

OBSERVED REFERENCE DATA
- Nav (guest): Home, Products, Cart, Signup / Login, Test Cases, API Testing, Video Tutorials, Contact us.
- Nav (authenticated): Logout and Delete Account replace Signup / Login, plus "Logged in as {name}".
- Categories: Women > Dress(1)/Tops(2)/Saree(7); Men > Tshirts(3)/Jeans(6); Kids > Dress(4)/Tops & Shirts(5).
- Brands with counts: Polo(6), H&M(5), Madame(5), Mast & Harbour(3), Babyhug(4), Allen Solly Junior(3), Kookie Kids(3), Biba(5).
- Exact strings: "Your email or password is incorrect!", "Email Address already exist!", "Account Created!", "Account Deleted!", "Order Placed!", "Added!" / "Your product has been added to cart.", "Register / Login account to proceed on checkout.", "You have been successfully subscribed!", confirm dialog "Press OK to proceed!", contact success "Success! Your details have been submitted successfully.".
- Cart rows use id="product-{id}"; delete links use .cart_quantity_delete[data-product-id].
- Invoice downloads from /download_invoice/{amount}.

SUGGESTED STRUCTURE
tests/e2e/{auth,products,cart,checkout,contact}/, pages/ (base, home, login, signup, products, product-detail, cart, checkout, payment, contact), fixtures/ (adBlock, freshUser with auto-teardown), utils/test-data.ts.

## Test Scenarios

### 1. Authentication

**Seed:** `tests/seed.spec.ts`

#### 1.1. should register a new account end to end

**File:** `tests/e2e/auth/register.spec.ts`

**Steps:**
  1. Navigate to /login
    - expect: The "New User Signup!" heading is visible
  2. Fill the signup name and a freshly generated unique email, then click Signup
    - expect: The URL is /signup
    - expect: The "Enter Account Information" heading is visible
    - expect: The Email field is pre-filled with the submitted email and is disabled
  3. Select title Mr., fill password, select date of birth 14 June 1990, tick both newsletter and special-offers checkboxes
    - expect: Both checkboxes are checked
  4. Fill first name, last name, company, address, address 2, select country Canada, fill state, city, zipcode and mobile number, then click Create Account
    - expect: The URL is /account_created
    - expect: The "Account Created!" heading is visible
  5. Click Continue
    - expect: The navigation shows "Logged in as" with the registered name
    - expect: The Logout and Delete Account links are visible
  6. Delete the account to clean up
    - expect: The "Account Deleted!" heading is visible

#### 1.2. should reject signup with an already registered email

**File:** `tests/e2e/auth/duplicate-email.spec.ts`

**Steps:**
  1. Register an account with a unique email via the API-free UI flow, then log out
    - expect: The Signup / Login link is visible again
  2. Navigate to /login, fill the signup form with the same email and click Signup
    - expect: The URL is /signup
    - expect: The text "Email Address already exist!" is visible
    - expect: The Enter Account Information form is NOT shown

#### 1.3. should reject login with invalid credentials

**File:** `tests/e2e/auth/invalid-login.spec.ts`

**Steps:**
  1. Navigate to /login
    - expect: The "Login to your account" heading is visible
  2. Fill the login form with an unregistered email and a wrong password, then click Login
    - expect: The URL remains /login
    - expect: The text "Your email or password is incorrect!" is visible
    - expect: The navigation still shows Signup / Login, confirming no session was created

#### 1.4. should log in with valid credentials and log out

**File:** `tests/e2e/auth/login-logout.spec.ts`

**Steps:**
  1. Register a fresh account, then log out to reach a clean signed-out state
    - expect: The URL is /login
  2. Fill the login form with the registered email and password and click Login
    - expect: The URL is the home page
    - expect: The navigation shows "Logged in as" with the registered name
  3. Click Logout
    - expect: The URL is /login
    - expect: The navigation shows Signup / Login again

#### 1.5. should delete an account and return to the signed out state

**File:** `tests/e2e/auth/delete-account.spec.ts`

**Steps:**
  1. Register a fresh account and continue to the home page
    - expect: The Delete Account link is visible
  2. Click Delete Account
    - expect: The "Account Deleted!" heading is visible
    - expect: Do not assert the page title here — the app incorrectly renders "Automation Exercise - Account Created"
  3. Click Continue, then attempt to log in with the deleted credentials
    - expect: The text "Your email or password is incorrect!" is visible, confirming the account is gone

### 2. Product catalogue

**Seed:** `tests/seed.spec.ts`

#### 2.1. should list all products and open a product detail page

**File:** `tests/e2e/products/browse-products.spec.ts`

**Steps:**
  1. Navigate to /products
    - expect: The "All Products" heading is visible
    - expect: At least 30 product cards are rendered
  2. Click View Product on the first card
    - expect: The URL matches /product_details/\d+
    - expect: The product name heading, "Category:", "Availability: In Stock", "Condition: New" and "Brand:" are all visible
    - expect: The quantity input has value 1

#### 2.2. should return matching results for a product search

**File:** `tests/e2e/products/search-products.spec.ts`

**Steps:**
  1. Navigate to /products and fill the search box with "dress"
    - expect: The search input holds the typed term
  2. Click the #submit_search button — pressing Enter does NOT submit this form
    - expect: The URL is /products?search=dress
    - expect: The "Searched Products" heading is visible
    - expect: At least one product card is rendered
  3. Assert on the result set
    - expect: The result count is greater than zero
    - expect: Do NOT assert that every result name contains "dress" — search also matches category, so results such as "Sleeveless Unicorn Patch Gown - Pink" legitimately appear

#### 2.3. should filter products by category

**File:** `tests/e2e/products/filter-by-category.spec.ts`

**Steps:**
  1. Navigate to /products and expand the Women category panel
    - expect: The Women panel is expanded and its Dress, Tops and Saree links are visible
  2. Click the Dress link scoped to the Women panel — "Dress" also exists under Kids, so an unscoped click is ambiguous
    - expect: The URL is /category_products/1
    - expect: A heading containing "Women - Dress Products" is visible
    - expect: At least one product card is rendered

#### 2.4. should filter products by brand

**File:** `tests/e2e/products/filter-by-brand.spec.ts`

**Steps:**
  1. Navigate to /products and read the advertised count on the Polo brand link
    - expect: The Polo brand link shows a bracketed count
  2. Click the Polo brand link
    - expect: The URL is /brand_products/Polo
    - expect: A heading containing "Brand - Polo Products" is visible
    - expect: The number of product cards equals the count advertised in the sidebar

### 3. Cart

**Seed:** `tests/seed.spec.ts`

#### 3.1. should add a product to the cart from the listing page

**File:** `tests/e2e/cart/add-from-listing.spec.ts`

**Steps:**
  1. Navigate to /products and add the first product to the cart by scoping to that card's wrapper and taking the first .add-to-cart link — each card renders two identical links, so an unscoped locator throws a strict-mode violation
    - expect: The "Added!" modal is visible
    - expect: The modal contains "Your product has been added to cart."
    - expect: The modal offers View Cart and Continue Shopping
  2. Click View Cart
    - expect: The URL is /view_cart
    - expect: Exactly one cart row is present
    - expect: The row quantity is 1
    - expect: The row total equals the row price

#### 3.2. should carry the chosen quantity from the product detail page to the cart

**File:** `tests/e2e/cart/add-with-quantity.spec.ts`

**Steps:**
  1. Navigate to /product_details/1 starting from an empty cart
    - expect: The quantity input has value 1
  2. Set the quantity to 4 and click Add to cart
    - expect: The "Added!" modal is visible
  3. Open the cart
    - expect: The cart row for that product shows quantity 4
    - expect: The row total equals unit price multiplied by 4

#### 3.3. should accumulate quantity when the same product is added twice

**File:** `tests/e2e/cart/repeat-add-accumulates.spec.ts`

**Steps:**
  1. Starting from an empty cart, add product 2 from its detail page with quantity 1
    - expect: The cart row shows quantity 1
  2. Return to the same product detail page, set quantity to 3 and add to cart again
    - expect: The "Added!" modal is visible
  3. Open the cart
    - expect: Still exactly one cart row exists for that product — a second line is NOT created
    - expect: The quantity is 4, confirming quantities accumulate rather than replace
    - expect: The row total reflects four units

#### 3.4. should remove a product from the cart

**File:** `tests/e2e/cart/remove-from-cart.spec.ts`

**Steps:**
  1. Add two different products to the cart and open /view_cart
    - expect: Two cart rows are present
  2. Click the delete control on the first row
    - expect: That row is removed and one row remains
    - expect: The removed product's name is no longer visible in the cart table
  3. Delete the remaining row
    - expect: The text "Cart is empty! Click here to buy products." is visible

#### 3.5. should require login before checkout for a guest

**File:** `tests/e2e/cart/guest-checkout-gate.spec.ts`

**Steps:**
  1. As a signed-out user, add a product to the cart and open /view_cart
    - expect: One cart row is present
  2. Click Proceed To Checkout
    - expect: The URL remains /view_cart — no navigation occurs
    - expect: A modal titled "Checkout" is visible
    - expect: The modal contains "Register / Login account to proceed on checkout."
    - expect: The modal offers a Register / Login link and a Continue On Cart action
  3. Click Register / Login
    - expect: The URL is /login

### 4. Checkout

**Seed:** `tests/seed.spec.ts`

#### 4.1. should complete a purchase from registration through order confirmation

**File:** `tests/e2e/checkout/place-order.spec.ts`

**Steps:**
  1. Register a fresh account and continue to the home page
    - expect: The navigation shows "Logged in as" with the registered name
  2. Add a product to the cart and open /view_cart
    - expect: One cart row is present
  3. Click Proceed To Checkout
    - expect: The URL is /checkout
    - expect: The "Address Details" and "Review Your Order" headings are visible
  4. Enter an order comment and click Place Order
    - expect: The URL is /payment
    - expect: The "Payment" form with name on card, card number, CVC, expiry month and expiry year is visible
  5. Fill dummy card details (name AE Tester, number 4111111111111111, CVC 311, expiry 12/2030) and click Pay and Confirm Order
    - expect: The URL matches /payment_done/\d+
    - expect: The "Order Placed!" heading is visible
    - expect: The confirmation text "Congratulations! Your order has been confirmed!" is visible
  6. Delete the account to clean up
    - expect: The "Account Deleted!" heading is visible

#### 4.2. should show the registered address on the checkout page

**File:** `tests/e2e/checkout/address-matches-registration.spec.ts`

**Steps:**
  1. Register a fresh account with known address data (company, address line 1 and 2, city, state, zipcode, country, phone) and continue
    - expect: Registration succeeds
  2. Add a product to the cart and proceed to checkout
    - expect: The URL is /checkout
  3. Compare the delivery and billing address blocks against the values submitted at registration
    - expect: The delivery address block contains the title, first and last name, company, both address lines, city, state, zipcode, country and phone number exactly as registered
    - expect: The billing address block contains the same values
  4. Delete the account to clean up
    - expect: The "Account Deleted!" heading is visible

#### 4.3. should download an invoice after placing an order

**File:** `tests/e2e/checkout/download-invoice.spec.ts`

**Steps:**
  1. Complete a purchase so the order confirmation page is displayed
    - expect: The "Order Placed!" heading is visible
  2. Start waiting for a download, then click Download Invoice
    - expect: A download event fires
    - expect: The suggested filename ends in .txt
    - expect: The download URL matches /download_invoice/\d+
  3. Click Continue and delete the account to clean up
    - expect: The home page is shown
    - expect: The "Account Deleted!" heading is visible after deletion

### 5. Contact and subscription

**Seed:** `tests/seed.spec.ts`

#### 5.1. should submit the contact form with an attachment

**File:** `tests/e2e/contact/submit-contact-form.spec.ts`

**Steps:**
  1. Navigate to /contact_us
    - expect: The "Get In Touch" heading is visible
  2. Fill name, email, subject and message, and attach a small fixture file to the upload_file input
    - expect: All four fields hold the entered values
  3. Register a dialog handler that accepts the confirm, then click Submit — the app calls confirm("Press OK to proceed!") on form submit
    - expect: The dialog type is "confirm"
    - expect: The dialog message is "Press OK to proceed!"
    - expect: The success banner "Success! Your details have been submitted successfully." is visible
  4. Click the Home button rendered in place of the form
    - expect: The URL is the home page

#### 5.2. should dismiss the contact form confirmation without submitting

**File:** `tests/e2e/contact/dismiss-contact-dialog.spec.ts`

**Steps:**
  1. Navigate to /contact_us and fill in the required fields
    - expect: The fields hold the entered values
  2. Register a dialog handler that dismisses the confirm, then click Submit
    - expect: The dialog message is "Press OK to proceed!"
    - expect: The success banner is NOT visible
    - expect: The contact form is still displayed with its fields intact

#### 5.3. should subscribe an email address from the footer

**File:** `tests/e2e/contact/footer-subscription.spec.ts`

**Steps:**
  1. Navigate to the home page and scroll to the footer
    - expect: The "Subscription" heading is visible
    - expect: The subscription email input is visible — note the app misspells the id as susbscribe_email
  2. Fill the subscription email input with a unique address and click the #subscribe button — that button has no accessible name, so a role/name locator will not find it
    - expect: The success banner "You have been successfully subscribed!" is visible

#### 5.4. should show the subscription control on the cart page

**File:** `tests/e2e/contact/cart-page-subscription.spec.ts`

**Steps:**
  1. Navigate to /view_cart and scroll to the footer
    - expect: The "Subscription" heading is visible on the cart page
  2. Fill the subscription email input with a unique address and click the subscribe button
    - expect: The success banner "You have been successfully subscribed!" is visible
