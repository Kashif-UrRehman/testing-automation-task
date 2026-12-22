import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/** OTP-only login: phone number, then a code sent by SMS. There is no password. */
export class LoginPage extends BasePage {
  readonly phoneInput: Locator;
  readonly sendOtpButton: Locator;

  constructor(page: Page) {
    super(page);
    // Fragile: the phone field has no label, only this placeholder.
    this.phoneInput = page.getByPlaceholder('*** *******');
    this.sendOtpButton = page.getByRole('button', { name: /send otp/i });
  }

  async open() {
    await this.goto('/en/login');
  }
}
