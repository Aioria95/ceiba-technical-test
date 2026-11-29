import { type Locator, type Page } from '@playwright/test';
import { toCents } from '../utils/money';

// Pantallas del checkout: datos del comprador, resumen y confirmación
export class CheckoutPage {
  readonly title: Locator;
  readonly confirmationMessage: Locator;
  readonly errorMessage: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly postalCodeInput: Locator;
  private readonly continueButton: Locator;
  private readonly subtotalLabel: Locator;
  private readonly taxLabel: Locator;
  private readonly totalLabel: Locator;
  private readonly finishButton: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.confirmationMessage = page.getByTestId('complete-header');
    this.errorMessage = page.getByTestId('error');
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  async fillBuyerData(firstName: string, lastName: string, postalCode: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continue() {
    await this.continueButton.click();
  }

  // Lee los tres valores del resumen, ya convertidos a centavos
  async getTotalsInCents() {
    return {
      subtotal: toCents(await this.subtotalLabel.innerText()),
      tax: toCents(await this.taxLabel.innerText()),
      total: toCents(await this.totalLabel.innerText()),
    };
  }

  async finish() {
    await this.finishButton.click();
  }
}
