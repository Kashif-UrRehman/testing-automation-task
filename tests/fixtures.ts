import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { MenuPage } from '../pages/MenuPage';
import { CartPage } from '../pages/CartPage';
import { LoginPage } from '../pages/LoginPage';
import { IssueCollector } from '../utils/issue-collector';

type Fixtures = {
  homePage: HomePage;
  menuPage: MenuPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  issues: IssueCollector;
};

export const test = base.extend<Fixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  menuPage: async ({ page }, use) => use(new MenuPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  // Attached after the test, so the evidence is kept even when the test fails partway.
  issues: async ({ page }, use, testInfo) => {
    const issues = new IssueCollector(page);
    await use(issues);
    await issues.attach(testInfo);
  },
});

export { expect } from '@playwright/test';
