# Pizza Hut Pakistan: Playwright QA Automation

End-to-end tests for **Pizza Hut Pakistan**, <https://www.pizzahutpakistan.com>.

- [ISSUES.md](ISSUES.md): UI issues found, with screenshots
- [TASKS.md](TASKS.md): the assessment's requirements and where each one is met
- `report/`: HTML report from the last full run (`npm run test:final`)

## Installation

You need [Node.js](https://nodejs.org) 20 or later, and a Pizza Hut Pakistan account whose phone can receive an SMS code.

1. Clone or download the project and open a terminal in its folder.
2. Install the packages:
   ```bash
   npm install
   ```
3. Install the browser:
   ```bash
   npx playwright install chromium
   ```
4. Log in once by hand with the SMS code (see [Login](#login)):
   ```bash
   npm run test:auth
   ```

No settings are needed. To change a default, run `cp .env.example .env` and edit the new file:

| Variable | Purpose | Default |
|---|---|---|
| `BASE_URL` | Site under test | `https://www.pizzahutpakistan.com` |
| `PHONE_NUMBER` | Pre-fills the login form | none |
| `STORE_NAME` | Pickup store | `Johar Town` |

## Run the tests

```bash
npx playwright test                              # everything (headless)
npx playwright test --project=desktop-chromium   # desktop only
npx playwright test --project=mobile-chromium    # mobile only
npx playwright test part-b                       # Part B only
npm run report                                   # open the HTML report
npm run test:final                               # full run that writes the report to submit, in report/
```

### Watch the tests in a browser

The browser is hidden unless you add `--headed`. You can also use the `package.json` scripts or Playwright's UI mode:

```bash
npx playwright test --headed --workers=1         # everything, with a visible browser
npm run test:desktop                             # desktop, headed
npm run test:mobile                              # mobile, headed
npx playwright test --ui                         # interactive UI mode
```

Everyday runs write to `playwright-report/`, which git ignores. Their traces can contain your login session, so share only `report/`, which never includes a trace.

### Troubleshooting

| Problem | What to do |
|---|---|
| "No valid saved session" | Run `npm run test:auth` and log in again |
| "The header never appeared" | The site may be down; open it in a browser to check |
| "Executable doesn't exist" | Run `npx playwright install chromium` |
| Cart tests fail late at night or in the morning | The store may be closed; run between 12:00 PM and 03:00 AM Pakistan time |

## Login

The site logs in with an SMS code and has no password. `npm run test:auth` opens a browser; enter the code, then click **Resume** in the Playwright Inspector. The session is saved to `playwright/.auth/user.json`, which git ignores, and the tests reuse it. Each run first checks that the session still works. If it has expired, setup stops and asks you to log in again.

## What is covered

Every test runs on desktop (1366 x 768) and mobile (390 x 844, iPhone 13 profile in Chromium).

- **Part A:** home page and its popup, login state, every menu category, full scroll, the category carousel and a product detail. Checks: images load, no sideways scrolling on mobile, no failed requests to the site, and no new critical accessibility faults. Console errors and all accessibility results are attached to the report.
- **Part B:** starts from an empty cart, adds a medium thin crust Very Veggie, checks that the price follows the size, then checks the count, name, options, quantity, price and subtotal, increases the quantity, and removes it.
- **Edge cases:** the cart survives a refresh; the same item added twice shows two lines; an incomplete phone number cannot request a login code.

The tests stop at the cart. They never open payment or place an order.

## Structure

- `pages/`: one class per page, plus the shared header
- `tests/`: the specs, the login setup, and the fixtures that supply the page classes
- `utils/`: UI checks, the console and network collector, and price parsing

## Assumptions

- The site was redesigned during this work, on the evening of 22 December 2026. The tests match the new design.
- The cart is stored in the browser session, so each test starts with an empty one and leaves nothing on the account.
- The chosen store is open and sells Very Veggie. Johar Town lists its hours as 12:00 PM to 03:00 AM, so run the suite within them.
- Known faults are allowed so that the suite can pass: the unnamed buttons (UI-02) in `utils/ui-checks.ts`, and two failing requests (UI-11 and UI-12) in `utils/issue-collector.ts`. Anything else fails the test.

## Fragile locators

The site has no test IDs and many controls have no accessible name, so these could not be avoided:

- **Profile link:** found by its address.
- **Phone field:** found by its placeholder.
- **Product cards, cart lines and quantity buttons:** found by class or icon.

## Running from GitHub Actions (not set up)

There is no workflow in this repository. GitHub cannot receive the SMS code, so one would reuse a saved login:

1. Log in once on your computer with `npm run test:auth`.
2. Save the contents of `playwright/.auth/user.json` as an encrypted GitHub secret.
3. The workflow restores that session, runs the tests, and saves the HTML report for download.

- The session expires, so the secret would need replacing each time.
- The session gives access to the account, so use a test account and never commit the file.
- Traces must be off (`npm run test:final` does this), as they can contain the session and reports from a public repository can be downloaded by others.
- Start it by hand, to be gentle with the site, and while the store is open.

## With more time

- Cover logout followed by login, which needs a new SMS code each time, and items that are unavailable or outside store hours.
- Add a tablet viewport, Firefox and WebKit, visual comparison and a CI workflow.