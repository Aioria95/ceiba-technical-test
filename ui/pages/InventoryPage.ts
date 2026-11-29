import { type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money';

// Pantalla del catálogo de productos
export class InventoryPage {
  readonly title: Locator;
  private readonly sortSelect: Locator;
  private readonly itemPrices: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.sortSelect = page.getByTestId('product-sort-container');
    // Un locator que coincide con varios elementos: un precio por producto
    this.itemPrices = page.getByTestId('inventory-item-price');
  }

  async sortByPriceLowToHigh() {
    // 'lohi' es el value de la opción "Price (low to high)"
    await this.sortSelect.selectOption('lohi');
  }

  // Precios en el mismo orden en que se ven en pantalla
  async getPricesInCents(): Promise<number[]> {
    const texts = await this.itemPrices.allTextContents();
    return texts.map(toCents);
  }
}
