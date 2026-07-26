import { type Locator, type Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import type { ShippingDetails } from '../support/api-client';

export class CheckoutPage extends BasePage {
  readonly heading: Locator;
  readonly total: Locator;
  readonly fullName: Locator;
  readonly email: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly zip: Locator;
  readonly placeOrderButton: Locator;
  readonly submitError: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Checkout', level: 1 });
    this.total = page.getByTestId('checkout-total');
    this.fullName = page.getByLabel('Full name');
    this.email = page.getByLabel('Email');
    this.address = page.getByLabel('Street address');
    this.city = page.getByLabel('City');
    this.zip = page.getByLabel('ZIP / Postal code');
    this.placeOrderButton = page.getByRole('button', { name: 'Place order' });
    this.submitError = page.locator('form').getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
    await expect(this.heading).toBeVisible();
  }

  async fillShipping(details: ShippingDetails): Promise<void> {
    await this.fullName.fill(details.fullName);
    await this.email.fill(details.email);
    await this.address.fill(details.address);
    await this.city.fill(details.city);
    await this.zip.fill(details.zip);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }

  /**
   * The inline validation message identified by its user-visible text. Matching
   * on the message the customer actually reads keeps the assertion honest and
   * refactor-proof (no reliance on DOM structure or ids).
   */
  fieldError(message: string): Locator {
    return this.page.getByRole('alert').filter({ hasText: message });
  }
}
