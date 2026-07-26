import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from '../fixtures/test';
import { PRODUCTS } from '../support/constants';

/**
 * Accessibility gates on the highest-traffic pages using axe-core.
 *
 * We assert there are zero `critical`/`serious` violations against the WCAG 2.1
 * A/AA rulesets. `color-contrast` is excluded on purpose: contrast is a function
 * of the design palette (a token decision), not the component markup this suite
 * owns, so it belongs in a dedicated design-system check rather than failing the
 * E2E gate on every theme tweak. Everything else — labels, roles, names, landmark
 * structure, valid ARIA — is enforced hard.
 */
const CRITICAL_IMPACTS = new Set(['critical', 'serious']);

async function scan(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .disableRules(['color-contrast'])
    .analyze();

  return results.violations.filter((v) => CRITICAL_IMPACTS.has(v.impact ?? ''));
}

test.describe('Accessibility @regression', () => {
  test('login page has no critical or serious violations', async ({
    loginPage,
    page,
  }) => {
    await loginPage.goto();
    const violations = await scan(page);
    expect(
      violations,
      JSON.stringify(
        violations.map((v) => v.id),
        null,
        2,
      ),
    ).toEqual([]);
  });

  test('products catalog has no critical or serious violations', async ({
    productsPage,
    page,
  }) => {
    await productsPage.goto();
    await expect(productsPage.catalog).toBeVisible();
    const violations = await scan(page);
    expect(
      violations,
      JSON.stringify(
        violations.map((v) => v.id),
        null,
        2,
      ),
    ).toEqual([]);
  });

  test('product detail page has no critical or serious violations', async ({
    productDetailPage,
    page,
  }) => {
    await productDetailPage.goto(PRODUCTS.kettle.id);
    const violations = await scan(page);
    expect(
      violations,
      JSON.stringify(
        violations.map((v) => v.id),
        null,
        2,
      ),
    ).toEqual([]);
  });

  test('cart page has no critical or serious violations', async ({ cartPage, page }) => {
    await cartPage.goto();
    await expect(cartPage.heading).toBeVisible();
    const violations = await scan(page);
    expect(
      violations,
      JSON.stringify(
        violations.map((v) => v.id),
        null,
        2,
      ),
    ).toEqual([]);
  });
});
