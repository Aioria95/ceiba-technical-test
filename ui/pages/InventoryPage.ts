import { type Locator, type Page } from '@playwright/test';

// Pantalla del catálogo de productos
export class InventoryPage {
  readonly title: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
  }
}
