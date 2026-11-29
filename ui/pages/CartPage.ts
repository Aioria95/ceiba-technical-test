import { type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money';

// Pantalla del carrito
export class CartPage {
  readonly title: Locator;
  readonly itemNames: Locator;
  private readonly itemPrices: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async getPricesInCents(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map(toCents);
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}
