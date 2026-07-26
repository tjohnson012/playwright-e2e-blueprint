# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-07-25

### Added

- **Demo shop under test** — a deterministic, seedable Express + React SPA
  (Beanshop) served from a single origin, with a guarded `POST /api/test/reset`
  back door for hermetic test isolation.
- **Test architecture** — Page Object Model (`tests/pages`), a custom `test`
  fixture layering Page Objects and a typed `ApiClient` (`tests/fixtures`,
  `tests/support`), and one-time `storageState` authentication via a dedicated
  `setup` project (`tests/auth`).
- **End-to-end specs** (`tests/e2e`) — authentication happy/unhappy paths, the
  full browse → cart → checkout → confirmation purchase flow, and checkout form
  validation.
- **API + network specs** (`tests/api`) — direct JSON-API coverage through the
  request context, plus UI tests that intercept the products endpoint to inject
  data and to assert graceful degradation on failure.
- **Accessibility gate** (`tests/a11y`) — `@axe-core/playwright` scans of the
  login, catalog, product-detail, and cart pages asserting zero critical/serious
  WCAG 2.1 A/AA violations.
- **Visual regression** (`tests/visual`) — `toHaveScreenshot` baselines for the
  login, catalog, and empty-cart pages.
- **Flaky-test case study** (`flaky-showcase`) — four flaky/stable spec pairs with
  a dedicated config and a written teardown of each failure mode and its fix.
- **CI/CD** — GitHub Actions workflow that runs the suite on Chromium, uploads the
  HTML report and traces as artifacts, and deploys the report to GitHub Pages.
- **Project docs** — `CONTRIBUTING.md`, `LICENSE` (MIT), and this changelog.

[1.0.0]: https://github.com/tylerjohnson/playwright-e2e-blueprint/releases/tag/v1.0.0
