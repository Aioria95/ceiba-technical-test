import { standardUser } from '../data/users';
import { expect, test } from '../fixtures/pages.fixture';

test('agrega al carrito el producto más barato y el más caro', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.open();
  await loginPage.login(standardUser.username, standardUser.password);

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(inventoryPage.title).toHaveText('Products');

  await inventoryPage.sortByPriceLowToHigh();
  const prices = await inventoryPage.getPricesInCents();

  // Una lista vacía "está ordenada": primero se comprueba que hay productos
  expect(prices.length).toBeGreaterThan(0);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));

  // El precio se calcula en cada ejecución: no se usan nombres ni posiciones fijas
  await inventoryPage.addProductByPrice(Math.min(...prices));
  await inventoryPage.addProductByPrice(Math.max(...prices));

  await expect(inventoryPage.cartBadge).toHaveText('2');
});
