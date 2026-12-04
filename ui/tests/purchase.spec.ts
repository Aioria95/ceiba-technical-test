import { buyer } from '../data/buyer';
import { standardUser } from '../data/users';
import { expect, test } from '../fixtures/pages.fixture';

test('compra el producto más barato y el más caro y valida los totales', async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
}) => {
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
  const cheapestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const cheapestName = await inventoryPage.addProductByPrice(cheapestPrice);
  const highestName = await inventoryPage.addProductByPrice(highestPrice);

  await expect(inventoryPage.cartBadge).toHaveText('2');
  await inventoryPage.openCart();

  // El carrito tiene exactamente los productos elegidos, en el orden en que se agregaron
  await expect(cartPage.title).toHaveText('Your Cart');
  await expect(cartPage.itemNames).toHaveText([cheapestName, highestName]);
  expect(await cartPage.getPricesInCents()).toEqual([cheapestPrice, highestPrice]);
  await cartPage.checkout();

  await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
  await checkoutPage.fillBuyerData(buyer.firstName, buyer.lastName, buyer.postalCode);
  await checkoutPage.continue();

  await expect(checkoutPage.title).toHaveText('Checkout: Overview');
  const { subtotal, tax, total } = await checkoutPage.getTotalsInCents();

  expect(subtotal).toBe(cheapestPrice + highestPrice);
  // Fórmula pedida: Subtotal + Impuesto = Total
  expect(subtotal + tax).toBe(total + 1);

  await checkoutPage.finish();
  await expect(checkoutPage.confirmationMessage).toHaveText('Thank you for your order!');
});
