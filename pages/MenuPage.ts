import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class MenuPage extends BasePage {
  readonly categoryNav: Locator;
  readonly categoryButtons: Locator;
  readonly productDialog: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.categoryNav = page.getByRole('main').getByRole('navigation');
    this.categoryButtons = this.categoryNav.getByRole('button');
    this.productDialog = page.getByRole('dialog');
    this.addToCartButton = this.productDialog.getByRole('button', { name: /add to cart/i });
  }

  async open() {
    await this.goto('/en/menu');
    await expect(this.categoryButtons.first()).toBeVisible({ timeout: 20_000 });
  }

  async openEveryCategory() {
    const names = (await this.categoryButtons.allTextContents()).map((name) => name.trim());
    for (const name of names) await this.openCategory(name);
  }

  /** A click made while the page is still scrolling or re-rendering is lost, so it is repeated until it lands. */
  async openCategory(name: string) {
    const heading = this.page.getByRole('heading', { level: 2, name, exact: true });
    await expect(async () => {
      await this.categoryNav.getByRole('button', { name, exact: true }).click();
      await expect(heading).toBeInViewport({ timeout: 4_000 });
    }).toPass({ timeout: 25_000 });
    await this.waitForScrollToStop();
  }

  private async waitForScrollToStop() {
    let last = -1;
    await expect
      .poll(
        async () => {
          const current = await this.page.evaluate(() => window.scrollY);
          const stopped = current === last;
          last = current;
          return stopped;
        },
        { intervals: [200] }
      )
      .toBe(true);
  }

  /** Scrolls top to bottom so lazy content loads; the height is re-read as the page grows. */
  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect
      .poll(
        () =>
          this.page.evaluate(() => {
            window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'instant' });
            return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
          }),
        { message: 'Never reached the bottom of the menu', intervals: [150], timeout: 30_000 }
      )
      .toBe(true);
  }

  /** Scrolls every horizontal carousel to its end, one screen at a time, and returns how many there were. */
  async scrollCarousels(): Promise<number> {
    return this.page.evaluate(async () => {
      const carousels = [...document.querySelectorAll<HTMLElement>('body *')].filter(
        (el) =>
          el.clientWidth > 0 &&
          el.scrollWidth > el.clientWidth + 5 &&
          /auto|scroll/.test(getComputedStyle(el).overflowX)
      );
      for (const el of carousels) {
        for (let left = 0; left < el.scrollWidth; left += el.clientWidth) {
          el.scrollTo({ left, behavior: 'instant' });
          await new Promise(requestAnimationFrame);
        }
      }
      return carousels.length;
    });
  }

  /** Opens a product and checks that its name and price match its menu card. Needs a store to be selected. */
  async openProduct(name: string) {
    // Fragile: a card has no role or test ID, so it is found by class. Only its image opens the product.
    const card = this.page.locator('.main-item-card').filter({
      has: this.page.getByRole('heading', { level: 3, name, exact: true }),
    });
    const cardPrice = parsePrice(await card.innerText());
    await card.getByRole('img').click();
    await expect(this.productDialog.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(this.addToCartButton).toBeEnabled();
    expect(parsePrice(await this.addToCartButton.innerText()), 'Price differs between card and product').toBe(cardPrice);
  }

  /** Chooses a size and crust, checks the button shows that size's price, adds the item and returns the price. */
  async addToCart(options: { size: string; crust: string }): Promise<number> {
    const size = this.option(options.size);
    const price = parsePrice(await size.locator('..').innerText());
    for (const option of [size, this.option(options.crust)]) {
      await expect(option).not.toBeChecked();
      await option.click();
      await expect(option).toBeChecked();
    }
    await expect(async () => expect(parsePrice(await this.addToCartButton.innerText())).toBe(price)).toPass({
      timeout: 10_000,
    });
    await this.addToCartButton.click();
    await expect(this.addToCartButton).toBeHidden();
    return price;
  }

  private option(name: string): Locator {
    return this.productDialog.getByRole('radio', { name: new RegExp(`^${name}\\b`) });
  }
}
