# Playwright E2E Blueprint

**A reference implementation for end-to-end testing that stays green under pressure.**

[![CI](https://github.com/tjohnson012/playwright-e2e-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/tjohnson012/playwright-e2e-blueprint/actions/workflows/ci.yml)
[![Live Test Report](https://img.shields.io/badge/Live%20Report-View-2ea44f)](https://tjohnson012.github.io/playwright-e2e-blueprint/)
[![Playwright](https://img.shields.io/badge/Playwright-1.6x-45ba4b)](https://playwright.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Most E2E suites start green and slowly rot into a wall of red that everyone learns to ignore. This repo is the opposite: a small, real application under test, and a suite built the way a senior SDET builds one — fast, hermetic, readable, and **engineered against flakiness on purpose**. It's meant to be read as much as run.

> 🎭 **[View the live test report →](https://tjohnson012.github.io/playwright-e2e-blueprint/)** — published to GitHub Pages by CI on every push to `main`. A green report you can click beats a résumé bullet you have to trust.

---

## Quickstart

```bash
git clone https://github.com/tjohnson012/playwright-e2e-blueprint.git
cd playwright-e2e-blueprint
npm install
npx playwright install --with-deps chromium

npm test                 # full suite, all projects
npm run test:chromium    # fast local loop (chromium only)
npm run test:ui          # Playwright's time-travel UI
npm run report           # open the last HTML report
```

The app under test — a small "demo shop" (login → catalog → cart → checkout) — boots automatically via Playwright's `webServer`. There is nothing else to start.

---

## What's under test

A deliberately small but **realistic** full-stack app (Vite + React + TypeScript SPA over an Express JSON API) with the surfaces real E2E work has to cover: authentication, a multi-step purchase flow, form validation, a JSON API, and a test-only `/api/test/reset` back door for hermetic state. The app is intentionally un-fancy. **The tests are the product.**

---

## The storybook: nine problems every E2E suite hits — and how this one answers each

This is the part worth reading. Each pattern below is a scar tissue lesson that separates a suite people trust from one they mute.

### 1. Logging in on every test is slow and flaky → authenticate once, reuse everywhere

A dedicated `setup` project logs in a single time and saves the browser's `storageState`; every other project declares `dependencies: ['setup']` and starts already authenticated. No login form is driven in a functional test that isn't _about_ login.
**Why it matters:** it cuts minutes off the suite and removes the single most common source of shared flakiness — the login screen.
📍 `tests/auth/auth.setup.ts`, `playwright.config.ts`

### 2. `waitForTimeout` is a time bomb → web-first assertions only

There is not a single hard-coded sleep in this repo, and the lint config (`eslint-plugin-playwright`) _fails the build_ if one appears. Every wait is an assertion (`await expect(locator).toBeVisible()`) that auto-retries until the condition is true or times out.
**Why it matters:** hard waits are the #1 cause of "passes on my machine, fails in CI." Assertions adapt to the machine's speed; sleeps gamble on it.
📍 everywhere — enforced by `.eslintrc.cjs`

### 3. CSS/`nth` selectors shatter on any redesign → locate the way a user perceives

Locators are role-, label-, and text-based (`getByRole('button', { name: 'Add … to cart' })`), never `.nth(2)` or fragile CSS chains.
**Why it matters:** the tests survive markup refactors, and they're accessibility-aligned for free — if a button has no accessible name, the test can't find it, which is a bug worth knowing about.
📍 `tests/pages/*.page.ts`

### 4. Tests that share state fail in random order → hermetic isolation

State is reset between tests through the API back door, and specs never depend on each other's side effects. (Order-dependence is demonstrated _and fixed_ in the flaky showcase.)
**Why it matters:** `fullyParallel` and sharding only work if any test can run alone, in any order. Isolation is what makes parallelism safe.
📍 `tests/api/api.spec.ts`, `tests/support/api-client.ts`

### 5. Driving everything through the UI is wasteful → test at the right layer

Business rules (auth tokens, stock limits, order validation) are tested directly against the JSON API via Playwright's `request` context; the UI tests cover the _user journey_, not every branch.
**Why it matters:** API-level checks run in milliseconds and pinpoint failures precisely. The test pyramid isn't dogma — it's how you keep a suite fast as it grows.
📍 `tests/api/api.spec.ts`

### 6. The network is not your friend → own the boundary

Tests inject catalog data at the network edge and force a `500` to prove the UI degrades gracefully instead of white-screening.
**Why it matters:** negative-path and failure-mode coverage is what separates "clicks the happy path" from "actually tests the product." Interception makes those paths deterministic.
📍 `tests/api/api.spec.ts` → _Network interception_

### 7. "It failed in CI" with no clue why → readable, debuggable failures

Every spec is structured with `test.step()`, so the HTML report reads like a narrative. `trace: 'on-first-retry'` captures a full time-travel trace the instant a test is flaky enough to retry — DOM, network, console, and screenshots — at near-zero cost on green runs.
**Why it matters:** a failing test is only useful if the next person can see _why_ in thirty seconds.
📍 `playwright.config.ts`, all specs

### 8. Accessibility silently regresses → gate it in CI

`@axe-core/playwright` scans key pages for WCAG 2.1 A/AA violations and fails on critical/serious issues, with any exceptions scoped explicitly and with a stated rationale.
**Why it matters:** a11y is a first-class quality gate, not a quarterly audit. Most portfolios skip this entirely.
📍 `tests/a11y/a11y.spec.ts`

### 9. Pixels drift → visual regression, handled like an adult

Screenshot baselines catch layout/style regressions, with animations disabled and a small diff tolerance so sub-pixel anti-aliasing doesn't cause noise.
**Why it matters — and the mature part:** `toHaveScreenshot` baselines are OS/renderer-specific. Rather than pretend otherwise, visual specs (tagged `@visual`) are **excluded from the shared Linux CI gate** and maintained locally / in a pinned environment. Knowing _where visual testing belongs_ is the senior move; committing Mac baselines and letting CI go red is the junior one.
📍 `tests/visual/visual.spec.ts`

---

## ⭐ The flaky-test showcase

The headline. `flaky-showcase/` contains four tests that flake for the four reasons real suites flake — each paired with its stabilized version and a written diagnosis. It's a miniature reliability-engineering case study, and it's the exact work behind a "flaky-test rescue."

| #   | Root cause                                             | The fix                                             |
| --- | ------------------------------------------------------ | --------------------------------------------------- |
| 01  | Hard-coded `waitForTimeout` racing real network jitter | Web-first assertion that auto-retries the condition |
| 02  | One-shot DOM read before React commits the re-render   | `expect(locator).toHaveText()` which polls          |
| 03  | Order-dependence via shared mutable stock              | Hermetic reset in `beforeEach`                      |
| 04  | Positional `.nth()` locator assuming catalog order     | Accessible-name locator immune to ordering          |

```bash
npm run flaky   # runs the showcase (the flaky halves are *meant* to misbehave)
```

📖 Full write-up: [`flaky-showcase/FLAKY-SHOWCASE.md`](flaky-showcase/FLAKY-SHOWCASE.md)

---

## Architecture

```
app/                     # demo shop under test (Vite + React + Express API)
tests/
  auth/auth.setup.ts     # logs in once → storageState (the `setup` project)
  fixtures/test.ts       # custom `test`: composes Page Objects + a typed API client
  pages/                 # Page Object Model — typed, role-based locators
  support/               # API client + shared constants/seed data
  e2e/                   # user journeys: auth, shopping/checkout, form validation
  api/                   # API-level tests + network interception
  a11y/                  # axe-core accessibility gate
  visual/                # screenshot regression (local-gated)
flaky-showcase/          # four flaky→stable pairs + case study
.github/workflows/ci.yml # runs the gate, publishes the live report to Pages
playwright.config.ts     # setup project, trace-on-first-retry, 3 browsers, shard-ready
```

The dependency flow is deliberate: **specs** speak only to **Page Objects** and the **API client**, which are wired in through one **fixture**, which inherits auth from the **setup project**. A spec reads as pure intent; the machinery lives behind the fixture.

---

## Running subsets

```bash
npm run test:smoke        # @smoke — the critical path, for fast feedback
npm run test:regression   # @regression — the full net
npm run test:ci           # what CI runs (excludes @visual)
npm run test:headed       # watch it drive the browser
npm run typecheck && npm run lint   # strict TS + eslint + prettier, both clean
```

## CI/CD

On every push to `main`, GitHub Actions installs, runs the functional + API + accessibility gate on Chromium, uploads traces on failure, and **deploys the HTML report to GitHub Pages**. The badge at the top reflects the latest run; the report link is always the latest green.

---

## Tech

TypeScript · Playwright · React + Vite · Express · axe-core · ESLint + Prettier · GitHub Actions + Pages

## Author

Built by **Tyler Johnson**. I build and stabilize end-to-end test suites — including Playwright automation rolled out across 30 repositories for a team at a major US financial institution. If your suite is slow, flaky, or nonexistent, that's the thing I fix.

📄 **[Read the full case study →](CASE-STUDY.md)**

## License

[MIT](LICENSE)
