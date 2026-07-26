import { type Locator, type Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class ProductDetailPage extends BasePage {
  readonly heading: Locator;
  readonly price: Locator;
  readonly stock: Locator;
  readonly addToCartButton: Locator;
  readonly outOfStockButton: Locator;
  readonly addedConfirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
    this.price = page.getByTestId('price');
    this.stock = page.getByTestId('stock');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.outOfStockButton = page.getByRole('button', { name: 'Out of stock' });
    this.addedConfirmation = page.getByText('Added to your cart.');
  }

  async goto(productId: string): Promise<void> {
    await this.page.goto(`/products/${productId}`);
    await expect(this.price).toBeVisible();
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
