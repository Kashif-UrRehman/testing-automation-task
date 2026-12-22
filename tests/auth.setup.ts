import fs from 'node:fs';
import path from 'node:path';
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { MenuPage } from '../pages/MenuPage';

const authFile = 'playwright/.auth/user.json';

/** A damaged file counts as no session, so logging in again repairs it. */
function hasReadableSession(): boolean {
  try {
    JSON.parse(fs.readFileSync(authFile, 'utf8'));
    return true;
  } catch {
    return false;
  }
}

// Login needs an SMS code, so it is done by hand once and the session is reused.
setup('reuse the saved session, or log in by hand with an OTP', async ({ browser }, testInfo) => {
  if (hasReadableSession()) {
    const saved = await browser.newContext({ storageState: authFile });
    const menu = new MenuPage(await saved.newPage());
    await menu.open();
    const stillLoggedIn = await menu.header.isLoggedIn();
    await saved.close();
    if (stillLoggedIn) return;
  }

  if (testInfo.project.use.headless !== false) {
    throw new Error('No valid saved session. Run "npm run test:auth" and complete the OTP login by hand.');
  }

  setup.setTimeout(5 * 60_000);
  const context = await browser.newContext();
  const page = await context.newPage();
  const login = new LoginPage(page);
  await login.open();
  await expect(login.sendOtpButton).toBeVisible();
  const phoneNumber = process.env.PHONE_NUMBER?.trim();
  if (phoneNumber) await login.phoneInput.fill(phoneNumber);

  console.log('Complete the OTP login in the browser, then click Resume in the Playwright Inspector.');
  await page.pause();

  // The site can leave a blank page after the OTP, so load the menu explicitly.
  const menu = new MenuPage(page);
  await menu.open();
  await menu.header.expectLoggedIn();

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  await context.storageState({ path: authFile });
  await context.close();
});
