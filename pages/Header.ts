import { Page, Locator, expect } from '@playwright/test';

/** Site header: login state, store selection and the cart bar with its item count. */
export class Header {
  readonly loginLink: Locator;
  readonly profileLink: Locator;
  readonly viewCart: Locator;
  private readonly mobileMenuButton: Locator;

  constructor(private readonly page: Page) {
    this.loginLink = page
      .getByRole('link', { name: /login/i })
      .or(page.getByRole('button', { name: /login/i }))
      .filter({ visible: true })
      .first();
    // Fragile: the profile link has no accessible name, so it is found by its address.
    this.profileLink = page.locator('a[href*="/en/my-profile"]').filter({ visible: true }).first();
    this.viewCart = page
      .getByRole('link', { name: /view cart/i })
      .or(page.getByRole('button', { name: /view cart/i }))
      // The desktop header also has a cart icon with this name; only the cart bar shows the item count.
      .filter({ visible: true, hasText: /\d+ Items?/ });
    this.mobileMenuButton = page.getByRole('button', { name: 'Open menu' });
  }

  /** On mobile the login state is only shown inside the menu drawer. */
  private async withLoginStateVisible(check: () => Promise<void>) {
    await expect(this.page.getByRole('banner').first(), 'The header never appeared; the site may be down').toBeVisible({
      timeout: 20_000,
    });
    const isMobile = (this.page.viewportSize()?.width ?? 0) < 768;
    if (isMobile) await this.mobileMenuButton.click();
    await expect(this.profileLink.or(this.loginLink).first()).toBeVisible({ timeout: 15_000 });
    await check();
    if (isMobile) {
      await this.page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
      await expect(this.page.getByRole('dialog')).toBeHidden();
    }
  }

  async isLoggedIn(): Promise<boolean> {
    let loggedIn = false;
    await this.withLoginStateVisible(async () => {
      // The login link can show briefly before the session is restored, so give the profile link time.
      loggedIn = await this.profileLink.waitFor({ timeout: 5_000 }).then(
        () => true,
        () => false
      );
    });
    return loggedIn;
  }

  async expectLoggedIn() {
    await this.withLoginStateVisible(() => expect(this.profileLink).toBeVisible());
  }

  async expectLoggedOut() {
    await this.withLoginStateVisible(async () => {
      await expect(this.loginLink).toBeVisible();
      await expect(this.profileLink).toBeHidden();
    });
  }

  async expectCartCount(count: number) {
    await expect(this.viewCart).toContainText(new RegExp(`\\b${count} Items?`));
  }

  async selectPickupStore(storeName = process.env.STORE_NAME || 'Johar Town') {
    await this.page.getByRole('button', { name: /pickup/i }).click();
    const dialog = this.page.getByRole('dialog');
    await dialog.getByText(storeName, { exact: true }).click();
    await dialog.getByRole('button', { name: 'Start Your Order' }).click();
    await expect(dialog).toBeHidden({ timeout: 15_000 });
  }
}
