import { test, expect } from './fixtures';
import type { MenuPage } from '../pages/MenuPage';

// Neither option is the default, so the test proves that choosing them works.
const item = { name: 'Very Veggie', category: 'Classic Pizzas', size: 'Medium', crust: 'Thin Crust' };
const lineTitle = `${item.name} (${item.size})`;

async function addItem(menuPage: MenuPage): Promise<number> {
  await menuPage.openCategory(item.category);
  await menuPage.openProduct(item.name);
  return menuPage.addToCart(item);
}

// The cart is kept in the browser session, so each test has its own and leaves nothing behind.
test.describe('Part B: cart', () => {
  test.beforeEach(async ({ cartPage, menuPage }) => {
    await cartPage.open();
    await expect(cartPage.emptyCartMessage).toBeVisible();
    await menuPage.open();
    await menuPage.header.expectLoggedIn();
    await menuPage.header.selectPickupStore();
  });

  test('add an item, change its quantity, refresh, and remove it', async ({ page, menuPage, cartPage }, testInfo) => {
    const price = await addItem(menuPage);
    await menuPage.header.expectCartCount(1);

    await menuPage.header.viewCart.click();
    await expect(page).toHaveURL(/\/en\/cart/);
    await cartPage.expectLine(lineTitle, { crust: item.crust, quantity: 1, total: price });
    await cartPage.expectSubtotal(price);
    // The site can open the cart part-way down the page, which would leave the item out of the picture.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(cartPage.line(lineTitle)).toBeInViewport();
    await cartPage.screenshot(`${testInfo.project.name}-cart`);

    await cartPage.increaseQuantity(lineTitle);
    await cartPage.expectLine(lineTitle, { crust: item.crust, quantity: 2, total: price * 2 });
    await cartPage.expectSubtotal(price * 2);

    await test.step('edge case: the cart survives a refresh', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await cartPage.expectLine(lineTitle, { crust: item.crust, quantity: 2, total: price * 2 });
      await cartPage.expectSubtotal(price * 2);
    });

    await cartPage.remove(lineTitle, 2);
    await expect(cartPage.emptyCartMessage).toBeVisible();
  });

  test('edge case: adding the same item twice shows two lines', async ({ menuPage, cartPage }) => {
    const price = await addItem(menuPage);
    await menuPage.header.expectCartCount(1);
    await addItem(menuPage);
    await menuPage.header.expectCartCount(2);

    await cartPage.open();
    await expect(cartPage.line(lineTitle)).toHaveCount(2);
    await cartPage.expectSubtotal(price * 2);
  });
});

test.describe('Part B: logged out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // The site has no password, so this covers the closest case: a phone number it should reject.
  test('edge case: an incomplete phone number cannot request a code', async ({ loginPage, menuPage }) => {
    await loginPage.open();
    // A complete number enables the button. It is never clicked, so no SMS is sent.
    await loginPage.phoneInput.fill('3001234567');
    await expect(loginPage.sendOtpButton).toBeEnabled();
    await loginPage.phoneInput.fill('123');
    await expect(loginPage.sendOtpButton).toBeDisabled();
    await menuPage.open();
    await menuPage.header.expectLoggedOut();
  });
});
