import { type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money';

// Pantalla del carrito
export class CartPage {
  readonly title: Locator;
  readonly itemNames: Locator;
  private readonly itemPrices: Locator;
  private readonly items: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    // Una fila por producto agregado: contiene nombre, precio y botón "Remove"
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async getPricesInCents(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map(toCents);
  }

  // Elimina el producto que tiene ese precio y devuelve su nombre
  async removeProductByPrice(priceInCents: number): Promise<string> {
    const prices = await this.getPricesInCents();
    const index = prices.indexOf(priceInCents);
    // indexOf devuelve -1 si no está, y nth(-1) elegiría el último producto
    if (index === -1) {
      throw new Error(`No hay un producto con precio ${priceInCents} en el carrito`);
    }

    const item = this.items.nth(index);
    const name = await item.getByTestId('inventory-item-name').innerText();
    await item.getByRole('button', { name: 'Remove' }).click();
    return name;
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}
