import { type Locator, type Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  readonly heading: Locator;
  readonly rows: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Your cart', level: 1 });
    this.rows = page.getByTestId('cart-row');
    this.total = page.getByTestId('cart-total');
    this.emptyMessage = page.getByTestId('empty-cart');
    this.checkoutButton = page.getByRole('button', { name: 'Proceed to checkout' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart');
    await expect(this.heading).toBeVisible();
  }

  row(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }

  async removeItem(productName: string): Promise<void> {
    await this.row(productName)
      .getByRole('button', { name: `Remove ${productName}` })
      .click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
