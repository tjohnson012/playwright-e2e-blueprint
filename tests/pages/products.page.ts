import { type Locator, type Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductsPage extends BasePage {
  readonly heading: Locator;
  readonly catalog: Locator;
  readonly cards: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Coffee gear', level: 1 });
    this.catalog = page.getByRole('list', { name: 'Product catalog' });
    this.cards = page.getByTestId('product-card');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.heading).toBeVisible();
  }

  card(productName: string): Locator {
    return this.cards.filter({ hasText: productName });
  }

  async addToCart(productName: string): Promise<void> {
    await this.card(productName)
      .getByRole('button', { name: `Add ${productName} to cart` })
      .click();
  }

  async openProduct(productName: string): Promise<void> {
    await this.page.getByRole('link', { name: productName }).click();
  }
}
