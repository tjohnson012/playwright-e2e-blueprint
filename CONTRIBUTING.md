# Contributing

Thanks for taking a look. This repo is a reference implementation, so the bar for
changes is "does it make the example clearer, more correct, or more idiomatic?"

## Getting set up

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:chromium
```

The Express demo shop is booted automatically by Playwright's `webServer`, so you
don't need to start anything by hand — `npm run test:chromium` is the single entry
point.

## Ground rules for tests

These are enforced by `eslint-plugin-playwright` and by review:

- **No hard-coded waits.** Never `page.waitForTimeout(...)`. Use web-first
  assertions (`await expect(locator).toHaveText(...)`) that auto-retry. The only
  exception is `flaky-showcase/`, where the anti-patterns are the point.
- **User-facing locators first.** Prefer `getByRole` / `getByLabel` /
  `getByText`; fall back to `getByTestId` for non-semantic hooks; avoid CSS/XPath
  and positional `nth(...)` locators.
- **Page Objects for UI, the `api` fixture for setup.** Arrange state through the
  API back door when you can — it's faster and less brittle than driving the UI to
  set up preconditions.
- **Use the custom `test`.** Import from `tests/fixtures/test`, not
  `@playwright/test`, so specs get the POM and API fixtures.
- **Tag your specs.** `@smoke` for the critical path, `@regression` for the rest.
- **Keep specs hermetic.** No test may depend on another's state or execution
  order. Reset via the `api` fixture when you mutate server state.

## Before you open a PR

```bash
npm run lint        # eslint + prettier --check
npm run typecheck   # tsc --noEmit
npm run test:chromium
```

If you changed anything user-visible on a snapshotted page, refresh baselines with
`npm run test:update-snapshots` and commit the updated PNGs, calling out the visual
change in your PR description.

## Commit style

Small, logically-scoped commits with imperative subjects (e.g. `Add checkout
validation specs`). Group related changes; don't mix a refactor with a feature.
