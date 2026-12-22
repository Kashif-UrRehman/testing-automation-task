import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class CartPage extends BasePage {
  readonly emptyCartMessage: Locator;
  readonly lines: Locator;

  constructor(page: Page) {
    super(page);
    this.emptyCartMessage = page.getByText(/hungry yet\?/i).filter({ visible: true }).first();
    // Fragile: cart lines have no role or test ID, so they are found by class.
    this.lines = page.locator('.cart-items-container').filter({ visible: true });
  }

  async open() {
    await this.goto('/en/cart');
    await expect(this.emptyCartMessage.or(this.lines.first()).first()).toBeVisible({ timeout: 20_000 });
  }

  line(title: string): Locator {
    return this.lines.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  // Fragile: the quantity buttons have no accessible names, only icons.
  async increaseQuantity(title: string) {
    await this.line(title).locator('button:has(.ri-add-line)').click();
  }

  async expectLine(title: string, expected: { crust: string; quantity: number; total: number }) {
    const line = this.line(title);
    await expect(line).toBeVisible({ timeout: 15_000 });
    await expect(line).toContainText(new RegExp(`${expected.crust} x`));
    await expect(line.getByText(String(expected.quantity), { exact: true })).toBeVisible();
    await this.expectPrice(line, expected.total);
  }

  async expectSubtotal(amount: number) {
    const row = this.page.getByText('Sub Total', { exact: true }).locator('..');
    await this.expectPrice(row, amount);
  }

  /** Retries until the price has rendered and matches. */
  private async expectPrice(block: Locator, amount: number) {
    await expect(async () => expect(parsePrice(await block.innerText())).toBe(amount)).toPass({ timeout: 10_000 });
  }

  /** Lowers a line's quantity until it disappears. The first button is minus, or a bin at quantity 1. */
  async remove(title: string, quantity: number) {
    const line = this.line(title);
    for (let left = quantity; left > 0; left--) {
      await expect(line.getByText(String(left), { exact: true })).toBeVisible();
      await line.locator('button.inc-dec-btn').first().click();
    }
    await expect(line).toHaveCount(0);
  }
}
