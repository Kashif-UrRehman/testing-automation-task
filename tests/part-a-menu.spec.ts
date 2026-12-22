import { test, expect } from './fixtures';
import { checkAccessibility, checkImagesLoad, checkNoHorizontalOverflow } from '../utils/ui-checks';

test('Part A: home, menu, every category, product detail and UI checks', async ({
  page,
  homePage,
  menuPage,
  issues,
  baseURL,
  isMobile,
}, testInfo) => {
  test.setTimeout(120_000);
  const viewport = testInfo.project.name;

  await test.step('open the home page, logged in', async () => {
    await homePage.open();
    await homePage.header.expectLoggedIn();
    await homePage.screenshot(`${viewport}-home`);
  });

  await test.step('open every menu category', async () => {
    await menuPage.open();
    await menuPage.openEveryCategory();
  });

  await test.step('scroll the whole menu and its carousels', async () => {
    await menuPage.scrollToBottom();
    expect(await menuPage.scrollCarousels(), 'No carousel found').toBeGreaterThan(0);
  });

  await test.step('check images, overflow and accessibility', async () => {
    await checkImagesLoad(page);
    if (isMobile) await checkNoHorizontalOverflow(page);
    await checkAccessibility(page, testInfo);
    await menuPage.screenshot(`${viewport}-menu`, { fullPage: true });
  });

  await test.step('open a product', async () => {
    await menuPage.header.selectPickupStore();
    await menuPage.openCategory('Classic Pizzas');
    await menuPage.openProduct('Very Veggie');
    await checkImagesLoad(page);
    await menuPage.screenshot(`${viewport}-product`);
  });

  // Console errors are only attached, because ad and analytics scripts can cause them.
  expect.soft(issues.newSiteFailures(baseURL!), 'New failed requests to the site itself').toEqual([]);
});
