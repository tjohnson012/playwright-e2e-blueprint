import { test, expect } from '../fixtures/test';
import { USERS } from '../support/constants';

/**
 * Authentication. These specs run UNauthenticated (the chromium project ships no
 * storageState by default), so each one exercises the real login form rather than
 * replaying a saved session. Everything is driven through user-facing locators
 * (roles + labels) and asserted with web-first `expect`s — no sleeps, no polling.
 */
test.describe('Authentication', () => {
  test('signs in with valid credentials @smoke', async ({ loginPage, page }) => {
    await test.step('open the sign-in form', async () => {
      await loginPage.goto();
      await expect(loginPage.signInLink).toBeVisible();
    });

    await test.step('submit valid credentials', async () => {
      await loginPage.login(USERS.shopper.username, USERS.shopper.password);
    });

    await test.step('lands on the catalog as the signed-in shopper', async () => {
      await expect(page).toHaveURL('/');
      await expect(loginPage.greeting).toHaveText(`Hi, ${USERS.shopper.name}`);
      await expect(loginPage.signOutButton).toBeVisible();
    });
  });

  test('rejects an incorrect password @regression', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(USERS.shopper.username, 'wrong-password');

    await test.step('shows the server error and stays on the login page', async () => {
      await expect(loginPage.error).toHaveText('Invalid username or password.');
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.greeting).toHaveCount(0);
    });
  });

  test('rejects an unknown user @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('nobody', 'Password123!');
    await expect(loginPage.error).toHaveText('Invalid username or password.');
  });

  test('reports empty credentials rather than authenticating @regression', async ({
    loginPage,
  }) => {
    await loginPage.goto();
    // The form is intentionally `noValidate`, so an empty submit reaches the API
    // and is rejected there — we assert the user sees a clear alert either way.
    await loginPage.submit.click();
    await expect(loginPage.error).toBeVisible();
    await expect(loginPage.error).toHaveText('Invalid username or password.');
  });

  test('signs out and returns to a guest session @regression', async ({
    loginPage,
    page,
  }) => {
    await loginPage.goto();
    await loginPage.login(USERS.shopper.username, USERS.shopper.password);
    await expect(loginPage.greeting).toBeVisible();

    await loginPage.signOut();

    await expect(loginPage.signInLink).toBeVisible();
    await expect(loginPage.greeting).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});
