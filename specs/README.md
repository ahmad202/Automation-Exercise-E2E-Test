# Automation Exercise — E2E Test Suite

Playwright end-to-end tests for [automationexercise.com](https://automationexercise.com),
covering every user journey the site exposes.

**68 tests × 5 browser projects — 338 passed, 2 skipped, 0 failed** with retries
disabled. The 2 skips are a documented application defect, not test debt.

| | |
| --- | --- |
| Target | `https://automationexercise.com` (override with `BASE_URL`) |
| Framework | Playwright Test + TypeScript |
| Browsers | chromium, firefox, webkit, mobile-chrome (Pixel 5), mobile-safari (iPhone 13) |
| Runtime | ~2 min chromium only · ~10 min full matrix |

The full test plan, including the exploration notes behind every selector, lives
in [`automation-exercise.plan.md`](./automation-exercise.plan.md).

---

## Running

```bash
npm ci
npx playwright install --with-deps

npm test               # full matrix, all 5 browsers
npm run test:chromium  # chromium only — the inner-loop command
npm run test:smoke     # @smoke subset
npm run test:critical  # @critical subset
npm run test:ui        # interactive UI mode
npm run report         # open the last HTML report
```

Point the suite at another environment with `BASE_URL=https://staging.example.com npm test`.

### CI

`.github/workflows/e2e.yml` is **manual trigger only** (`workflow_dispatch`) —
there is no push or schedule trigger, because the suite drives a live
third-party site and every run should be deliberate. Run it from the repo's
**Actions** tab via **Run workflow**, choosing:

| Input | Options | Default |
| --- | --- | --- |
| `project` | chromium / firefox / webkit / mobile-chrome / mobile-safari / all | chromium |
| `tag` | all / `@smoke` / `@critical` | all |
| `base_url` | any URL | `https://automationexercise.com` |

Only the engine you select is installed, which keeps single-browser runs fast.
The HTML report is always uploaded as an artifact; traces, video and screenshots
upload only on failure, so that artifact exists exactly when it is worth opening.
A pass/fail table is written to the run summary by `scripts/ci-summary.mjs`.

---

## Layout

```
tests/
  e2e/
    auth/         register, login, logout, delete account
    products/     browse, search, categories, brands, reviews, recommended
    cart/         add, quantity, remove, guest gate, brand shopping
    checkout/     place order, register-during, login-before, totals, invoice
    session/      cart behaviour across login and logout
    navigation/   reference pages, header nav, scrolling
    contact/      contact form, footer subscription
  fixtures/
    test.fixture.ts    ad blocking, page objects, self-cleaning account
    files/             upload fixture
  pages/          10 page objects, all extending base.page.ts
  utils/          test data builders, catalogue constants
playwright.config.ts
scripts/ci-summary.mjs
specs/            test plan and this README
```

---

## Journey coverage

| Area | Tests | Journeys |
| --- | ---: | --- |
| `auth/` | 8 | register, opt-in checkboxes, duplicate email, invalid login (unknown user + wrong password), login, logout, session across navigation, delete account |
| `products/` | 30 | browse, product detail, search (hit / narrowing / no match), category filter, all 7 categories, brand filter, all 8 brands, brand switching, reviews (confirmation + auto-reset), recommended items, carousel, search-then-cart, cart after login |
| `cart/` | 10 | add from listing, add from detail with quantity, repeat-add accumulation, isolation guard, remove to empty, guest checkout gate, gate to login, brand-page shopping, two-brand basket, continue shopping |
| `checkout/` | 6 | place order, register **during** checkout, login **before** checkout, multi-item totals, address matches registration, invoice download |
| `session/` | 3 | guest cart merges into account cart on login, empty guest cart after logout, saved-cart restore |
| `navigation/` | 7 | Test Cases page, API list page, header navigation, external link target, scroll-to-top via arrow, scroll without arrow |
| `contact/` | 4 | submit with attachment, dismiss confirmation, subscribe from home, subscribe from cart |

All three checkout entry paths are covered separately — guest registers at the
gate, returning customer signs in first, and already-authenticated — because
they are commercially distinct and exercise different code.

---

## Design decisions

**No shared `storageState` or setup project.** The cart lives on the session
cookie and *accumulates* quantity when a product is re-added (verified: 1 + 3 =
4). Two tests sharing one session would corrupt each other's cart. Playwright's
per-test context is exactly the isolation this app needs.
`cart/repeat-add-accumulates.spec.ts` includes a guard test that fails first if
that ever changes.

**`testIdAttribute` is remapped to `data-qa`,** the hook the application already
ships on its auth, signup, payment and contact controls. Roles and labels remain
first choice everywhere else.

**Third-party ads are blocked on every page.** This is a correctness measure,
not a speed optimisation — a Google vignette interstitial swallowed a real click
during exploration (the URL became `/account_created#google_vignette` and the
navigation never happened), and the same scripts inject anchors *into* product
name paragraphs.

**Accounts clean up after themselves.** Registration needs a globally unique
email, so emails are generated per test; the `registeredUser` fixture deletes
its account in teardown, tolerating a test that already deleted it.

---

## Application behaviours worth knowing

Each of these was found against the running site and would have produced a
wrong or flaky test if assumed:

- **Search matches category, not just name.** Searching `dress` returns
  "Sleeveless Unicorn Patch Gown", so "every result contains the term" fails.
- **Click handlers are bound directly** (`$(".check_out").on("click", …)`) from
  inline scripts, so controls are clickable *before they do anything*. Clicks in
  that window are silently swallowed; interactions wait for `load` first.
- **"Proceed To Checkout" and "Place Order" are `<a>` elements with no `href`,**
  so they expose no `link` role at all and must be located by text.
- **Each product card renders two identical `.add-to-cart` links** — a base one
  and a hover-overlay copy — so the catalogue page has 68 links for 34 cards.
  The overlay is a zero-height hover reveal that covers the base button, so the
  real user path is hover-then-click the overlay.
- **The review form is client-side only** (`return false`); it shows its
  confirmation for exactly 2 seconds, then hides it and clears the fields.
- **Error messages are plain `<p style="color:red">`,** not ARIA alerts, so
  `getByRole('alert')` finds nothing.
- **Empty-state and success banners are pre-rendered hidden,** so presence
  proves nothing — only `toBeVisible()` does.
- **Two "Email Address" fields sit on `/login`,** and the footer's "Your email
  address" collides with the review form's "Email Address" under
  case-insensitive substring matching.
- **`/test_cases` and `/api_list` repeat their own title** in body copy and in a
  panel title, so a role+name heading locator resolves to three elements.
- **Category headings contain a doubled space** ("Women -  Dress Products"), so
  they are matched on a whitespace-tolerant pattern.
- **The search form does not submit on Enter** — the button must be clicked.

---

## Known defects in the application

These are faults in the site, surfaced by the suite:

1. **Cross-browser cart inconsistency.** Signing in with an **empty** guest cart
   does not restore the account's saved cart on WebKit, but does on Chromium —
   reproduced deterministically at `--repeat-each=3 --retries=0` (Chromium 3/3
   restore, WebKit 3/3 do not). The merge path — signing in while the guest cart
   has items — works on every engine. Asserted where it holds, skipped on WebKit
   with that reason recorded in the test. **This is the source of the 2 skips.**

2. **Broken label association on the signup form.** The Zipcode input has no
   accessible name at all, and the City input's is `"City * Zipcode *"` because
   it absorbs the following label. `getByLabel` is unusable for both.

3. **Wrong page title on account deletion.** `/delete_account` serves
   `<title>Automation Exercise - Account Created</title>`.
