import { standardUser } from '../data/users';
import { expect, test } from '../fixtures/pages.fixture';

test('elimina el producto más caro del carrito y valida el checkout sin datos', async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
}) => {
  await loginPage.open();
  await loginPage.login(standardUser.username, standardUser.password);
  await expect(inventoryPage.title).toHaveText('Products');

  // Precios sin repetidos y de menor a mayor, para elegir 3 productos diferentes
  const prices = await inventoryPage.getPricesInCents();
  const distinctPrices = [...new Set(prices)].sort((a, b) => a - b);
  expect(distinctPrices.length).toBeGreaterThanOrEqual(3);

  const cheapestPrice = distinctPrices[0];
  const secondPrice = distinctPrices[1];
  const highestPrice = distinctPrices[distinctPrices.length - 1];

  // El más caro se agrega en medio: así eliminar "el último" no pasaría la prueba
  const cheapestName = await inventoryPage.addProductByPrice(cheapestPrice);
  const highestName = await inventoryPage.addProductByPrice(highestPrice);
  const secondName = await inventoryPage.addProductByPrice(secondPrice);

  await expect(inventoryPage.cartBadge).toHaveText('3');
  await inventoryPage.openCart();
  await expect(cartPage.title).toHaveText('Your Cart');
  await expect(cartPage.itemNames).toHaveText([cheapestName, highestName, secondName]);

  // El producto a eliminar se determina por el precio leído en el carrito
  const cartPrices = await cartPage.getPricesInCents();
  const removedName = await cartPage.removeProductByPrice(Math.max(...cartPrices));

  expect(removedName).toBe(highestName);
  await expect(inventoryPage.cartBadge).toHaveText('2');
  await expect(cartPage.itemNames).toHaveText([cheapestName, secondName]);

  // Continuar sin completar los datos requeridos
  await cartPage.checkout();
  await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
  await checkoutPage.continue();

  await expect(checkoutPage.errorMessage).toHaveText('Error: First Name is required');
  await expect(page).toHaveURL(/checkout-step-one\.html/);
});
