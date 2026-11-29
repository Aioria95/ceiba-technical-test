import { type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money';

// Pantalla del catálogo de productos
export class InventoryPage {
  readonly title: Locator;
  readonly cartBadge: Locator;
  private readonly productCards: Locator;
  private readonly sortSelect: Locator;
  private readonly itemPrices: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    // Número sobre el ícono del carrito
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    // Una tarjeta por producto: contiene nombre, descripción, precio y botón
    this.productCards = page.getByTestId('inventory-item');
    this.sortSelect = page.getByTestId('product-sort-container');
    // Un locator que coincide con varios elementos: un precio por producto
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.cartLink = page.getByTestId('shopping-cart-link');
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

  // Agrega el producto que tiene ese precio y devuelve su nombre
  async addProductByPrice(priceInCents: number): Promise<string> {
    const prices = await this.getPricesInCents();
    const index = prices.indexOf(priceInCents);
    // indexOf devuelve -1 si no está, y nth(-1) elegiría el último producto
    if (index === -1) {
      throw new Error(`No hay un producto con precio ${priceInCents}`);
    }

    const card = this.productCards.nth(index);
    const name = await card.getByTestId('inventory-item-name').innerText();
    // El data-test del botón incluye el nombre del producto: se busca por rol dentro de la tarjeta
    await card.getByRole('button', { name: 'Add to cart' }).click();
    return name;
  }

  async openCart() {
    await this.cartLink.click();
  }
}
