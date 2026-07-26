# Automation-Exercise-E2E-Test

[![E2E](https://github.com/ahmad202/Automation-Exercise-E2E-Test/actions/workflows/e2e.yml/badge.svg)](https://github.com/ahmad202/Automation-Exercise-E2E-Test/actions/workflows/e2e.yml)

Playwright end-to-end tests for [automationexercise.com](https://automationexercise.com),
covering every user journey the site exposes — registration through to payment,
across five browser projects.

**68 tests × 5 browsers — 338 passed, 2 skipped, 0 failed** with retries
disabled. The 2 skips are a documented defect in the site, not test debt.

## Quick start

```bash
npm ci
npx playwright install --with-deps

npm run test:chromium   # ~2 min  — the inner-loop command
npm test                # ~10 min — full 5-browser matrix
npm run report          # open the last HTML report
```

Point the suite at another environment with `BASE_URL=https://staging.example.com npm test`.

## What's covered

| Area | Tests | |
| --- | ---: | --- |
| `auth/` | 8 | register, login, logout, delete account, validation |
| `products/` | 30 | browse, search, all categories and brands, reviews, recommended items |
| `cart/` | 10 | add, quantity, remove, guest checkout gate |
| `checkout/` | 6 | all three entry paths, multi-item totals, invoice |
| `session/` | 3 | cart behaviour across login and logout |
| `navigation/` | 7 | reference pages, header nav, scrolling |
| `contact/` | 4 | contact form, footer subscription |

Built on the Page Object Model: 10 page objects over a shared `BasePage`, with
fixtures supplying ad blocking and a throwaway account that deletes itself in
teardown.

## CI

The [E2E workflow](.github/workflows/e2e.yml) is **manual trigger only** — run it
from the **Actions** tab via **Run workflow**, choosing browser project, tag
filter (`@smoke` / `@critical`) and target URL. There is no push or schedule
trigger on purpose: the suite drives a live third-party site, so every run
should be deliberate.

## Documentation

**→ [`specs/README.md`](specs/README.md)** — architecture, design decisions, the
full journey map, the application quirks the tests had to be built around, and
the defects this suite found in the site.

**→ [`specs/automation-exercise.plan.md`](specs/automation-exercise.plan.md)** —
the test plan, with the live-exploration notes behind every selector.
