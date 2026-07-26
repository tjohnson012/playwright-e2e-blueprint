import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Shared surface for every page object: the persistent site header plus a couple
 * of navigation helpers. Concrete pages extend this so specs can assert on the
 * header (cart badge, greeting, sign-out) from anywhere without duplication.
 */
export abstract class BasePage {
  readonly cartCount: Locator;
  readonly greeting: Locator;
  readonly signOutButton: Locator;
  readonly signInLink: Locator;
  readonly cartLink: Locator;
  readonly productsLink: Locator;

  constructor(protected readonly page: Page) {
    const header = page.getByRole('banner');
    this.cartCount = header.getByTestId('cart-count');
    this.greeting = header.getByTestId('greeting');
    this.signOutButton = header.getByRole('button', { name: 'Sign out' });
    this.signInLink = header.getByRole('link', { name: 'Sign in' });
    this.cartLink = header.getByRole('link', { name: 'Cart' });
    this.productsLink = header.getByRole('link', { name: 'Products' });
  }

  async expectCartCount(count: number): Promise<void> {
    // Web-first assertion: retries until the badge text matches, no sleeps.
    await expect(this.cartCount).toHaveText(String(count));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  async signOut(): Promise<void> {
    await this.signOutButton.click();
  }
}
