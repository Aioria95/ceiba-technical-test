import { standardUser } from '../data/users';
import { expect, test } from '../fixtures/pages.fixture';

test('ordena el catálogo por precio de menor a mayor', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.open();
  await loginPage.login(standardUser.username, standardUser.password);

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(inventoryPage.title).toHaveText('Products');

  await inventoryPage.sortByPriceLowToHigh();
  const prices = await inventoryPage.getPricesInCents();

  // Una lista vacía "está ordenada": primero se comprueba que hay productos
  expect(prices.length).toBeGreaterThan(0);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
