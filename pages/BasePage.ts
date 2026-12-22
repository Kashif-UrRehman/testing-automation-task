import { Page } from '@playwright/test';
import { Header } from './Header';

export abstract class BasePage {
  readonly header: Header;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
  }

  protected async goto(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  /** Saves evidence with the account holder's name hidden. */
  async screenshot(name: string, options: { fullPage?: boolean } = {}) {
    await this.page.screenshot({ ...options, path: `screenshots/${name}.png`, mask: [this.header.profileLink] });
  }
}
