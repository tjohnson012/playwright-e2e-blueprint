# Flaky-Test Reliability Case Study

Flaky tests are the single fastest way to destroy trust in a suite: once "just
re-run it" becomes the reflex, real regressions sail through. This folder is a
working teardown of the failure modes I see most often in the field. Each pair is
the **same intent** written twice — once with a common anti-pattern, once with the
fix — so the diff _is_ the lesson.

Run it and watch the split:

```bash
npm run flaky
```

The `flaky` block in each file is expected to fail or flake; the `stable` block is
expected to pass every time. Config lives in
[`playwright.flaky.config.ts`](./playwright.flaky.config.ts) with `retries: 0`
(retries would hide the very thing we're studying) and `workers: 1` (so the
order-dependence demo is reproducible and the shared in-memory server isn't
mutated by two specs at once). Every failure retains a trace you can open with
`npx playwright show-trace`.

---

## Pair 1 — Hard-coded sleep → web-first assertion

**File:** [`01-hard-coded-sleep.spec.ts`](./01-hard-coded-sleep.spec.ts)

- **Why it's flaky.** The catalog loads over the network with variable latency (we
  inject 100–600 ms of jitter to model reality). `await page.waitForTimeout(250)`
  is a bet that the fetch always finishes inside 250 ms. When it doesn't, the
  assertion fires against a half-rendered page. A fixed sleep is simultaneously
  _too slow_ on fast runs (wasted seconds ✕ thousands of tests) and _too fast_ on
  slow ones (false failures).
- **The fix.** Delete the sleep and assert the real condition:
  `await expect(locator).toHaveCount(6)`. Playwright's web-first assertions poll
  until the condition holds or the timeout elapses, so the test is as fast as the
  app on a good run and still correct on a bad one. **Rule: never wait for time,
  wait for a condition.**

## Pair 2 — One-shot state read → web-first assertion

**File:** [`02-race-condition.spec.ts`](./02-race-condition.spec.ts)

- **Why it's flaky.** After the click, React updates the cart badge on a later
  frame. `const badge = await locator.textContent()` takes a **single, non-retrying
  snapshot** of the DOM. If it reads before React commits, it sees the stale `0`
  and the equality check fails. This is the subtlest bug in the set because it
  passes nearly every local run and only bites under CI load.
- **The fix.** `await expect(locator).toHaveText('1')`. The assertion retries the
  read until the DOM reflects the update. **Rule: assert on locators, not on values
  you pulled out of a locator** — the moment you extract a string, you've opted out
  of auto-waiting.

## Pair 3 — Shared mutable state → hermetic isolation

**File:** [`03-order-dependence.spec.ts`](./03-order-dependence.spec.ts)

- **Why it's flaky.** The server tracks stock in memory. One test _buys_ two
  kettles (mutating that stock); a sibling test asserts the detail page still reads
  `8 in stock`. The second test now passes or fails **depending on whether the
  first one ran before it** — the classic order-dependence trap. Parallel workers,
  sharding, or a reordered file turn this into a phantom failure.
- **The fix.** Isolate. A `beforeEach` hook hits the guarded `POST /api/test/reset`
  back door to restore the deterministic seed before every test, so no spec can
  leak state into another. **Rule: each test owns its world — arrange preconditions
  explicitly, never inherit them.**

## Pair 4 — Positional locator → accessible-name locator

**File:** [`04-brittle-locator.spec.ts`](./04-brittle-locator.spec.ts)

- **Why it's flaky.** A JSON API makes no ordering guarantee (we shuffle the
  response to prove it). `getByTestId('product-card').nth(2)` couples the test to a
  DOM position. Reorder the catalog, insert a promo card, or let the backend sort
  differently, and `nth(2)` silently grabs the wrong product — a green test
  asserting the wrong thing, or a red one for no real reason.
- **The fix.** Locate by what the user perceives:
  `getByRole('button', { name: 'Add Fellow Stagg EKG Kettle to cart' })`. It
  resolves to the correct element regardless of order or surrounding markup, and it
  doubles as an accessibility assertion (the control _must_ have that accessible
  name). **Rule: prefer role + accessible name; reach for index-based locators only
  as a last resort.**

---

## The through-line

Every fix here is the same move in a different costume: **stop encoding timing or
structure assumptions, and instead express the actual condition you care about.**
Web-first assertions replace sleeps and snapshot reads; test-owned setup replaces
inherited state; semantic locators replace positional ones. Do that consistently
and "flaky" mostly stops being a category.
