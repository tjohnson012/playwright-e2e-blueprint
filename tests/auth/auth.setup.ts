import { test as setup, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { LoginPage } from '../pages/login.page';
import { STORAGE_STATE, USERS } from '../support/constants';

/**
 * Runs once as the `setup` project (see playwright.config.ts). It logs in through
 * the real UI and persists cookies + localStorage to STORAGE_STATE. Every browser
 * project `dependencies: ['setup']`, so the whole suite reuses this session
 * instead of re-authenticating per test — faster, and it keeps auth mechanics in
 * exactly one place.
 */
setup('authenticate as shopper', async ({ page }) => {
  fs.mkdirSync(path.dirname(STORAGE_STATE), { recursive: true });

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(USERS.shopper.username, USERS.shopper.password);

  // Wait on a user-visible signal that auth succeeded before snapshotting state.
  await expect(loginPage.greeting).toHaveText(`Hi, ${USERS.shopper.name}`);
  await expect(page).toHaveURL('/');

  await page.context().storageState({ path: STORAGE_STATE });
});
