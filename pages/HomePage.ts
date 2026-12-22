import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly promotion: Locator;

  constructor(page: Page) {
    super(page);
    // The only dialog with a picture and no heading, so the menu drawer and other dialogs do not match.
    this.promotion = page
      .getByRole('dialog')
      .filter({ has: page.getByRole('img'), hasNot: page.getByRole('heading') });
  }

  async open() {
    await this.goto('/en');
    // Moves on as soon as the popup appears, or at the limit in playwright.config.ts if there is none today.
    const appeared = await this.promotion.waitFor().then(
      () => true,
      () => false
    );
    if (appeared) await this.closePromotion();
    await expect(this.promotion, 'The promotional popup would not close').toBeHidden();
    // If it appears even later, Playwright closes it as soon as it is in the way.
    await this.page.addLocatorHandler(this.promotion, () => this.closePromotion());
  }

  /** The popup can also close by itself mid-click, so whichever happens first is enough. */
  private async closePromotion() {
    await Promise.race([
      this.promotion.getByRole('button').click(),
      this.promotion.waitFor({ state: 'hidden' }),
    ]);
  }
}
