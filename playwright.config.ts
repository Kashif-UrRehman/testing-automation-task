// playwright.config.ts

import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';

config();

const baseURL = process.env.BASE_URL || 'https://www.pizzahutpakistan.com';

// `npm run test:final` writes the report to submit; every other run uses an ignored folder.
// A trace can contain the login session, so the final report never includes one.
const isFinalRun = process.env.FINAL_REPORT === '1';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2, // kept low to be gentle with the live site
  retries: 1,
  timeout: 60_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: isFinalRun ? 'report' : 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL,
    permissions: ['geolocation'],
    geolocation: { latitude: 31.4697, longitude: 74.2728 }, // Johar Town, Lahore
    trace: isFinalRun ? 'off' : 'on-first-retry',
    screenshot: 'only-on-failure',
    // The longest any step waits for an element. The home page popup has taken over 15 seconds to appear.
    actionTimeout: 30_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'desktop-chromium',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1366, height: 768 },
        storageState: 'playwright/.auth/user.json',
      },
    },
    {
      name: 'mobile-chromium',
      dependencies: ['setup'],
      use: {
        ...devices['iPhone 13'],
        // The iPhone preset defaults to WebKit; this project is Chromium with an iPhone profile.
        defaultBrowserType: 'chromium',
        viewport: { width: 390, height: 844 },
        storageState: 'playwright/.auth/user.json',
      },
    },
  ],
});