import { standardUser } from '../data/users';
import { expect, test } from '../fixtures/pages.fixture';

test('inicia sesión y muestra el catálogo', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.open();
  await loginPage.login(standardUser.username, standardUser.password);

  await expect(page).toHaveURL(/inventory\.html/);
  await expect(inventoryPage.title).toHaveText('Products');
});
