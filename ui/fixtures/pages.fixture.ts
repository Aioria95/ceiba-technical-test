import { test as base } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

// Lista de fixtures propias y el tipo de cada una
type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
};

// "test" de Playwright ampliado: además de { page }, entrega las Pages
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});

export { expect } from '@playwright/test';
