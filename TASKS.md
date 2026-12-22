# Assessment checklist

## Ground rules

- [x] Site named with its URL: `README.md`
- [x] Stops at the cart; nothing is ordered or left behind
- [x] Credentials come from the environment, not the code
- [x] OTP login done once by hand and reused with `storageState`: `tests/auth.setup.ts`
- [x] Gentle with the site: two workers, one retry at most

## Part A: `tests/part-a-menu.spec.ts`

- [x] Open the home page and handle the popup
- [x] Confirm the user is logged in
- [x] Go through every category, top to bottom, and the carousel
- [x] Open a product detail
- [x] Desktop (1366 x 768) and mobile (390 x 844)
- [ ] Tablet viewport (optional)

Automated checks (three required, five done):

- [x] Images that fail to load
- [x] Horizontal overflow on mobile
- [x] Console errors and failed requests
- [x] Accessibility scan with `@axe-core/playwright`
- [x] Screenshots of key screens at each viewport: `screenshots/`

Issue log:

- [x] 12 issues with every required field and a screenshot: `ISSUES.md`

## Part B: `tests/part-b-cart.spec.ts`

- [x] Reuse the login
- [x] Check the starting cart and its empty message
- [x] Add one item, choosing its size and crust
- [x] Cart count goes up
- [x] Name, options, quantity and price match
- [x] Increase the quantity; line total and subtotal update
- [x] Remove the item; the cart is empty again

Edge cases (two required):

- [x] Same item added twice: shows two lines
- [x] Cart survives a refresh
- [x] Incomplete phone number cannot request a login code (the site has no password to get wrong)
- [ ] Cart survives logout and login: not covered, as it needs a new SMS code each time
- [ ] Unavailable item or closed store: not covered

## Technical requirements

- [x] Page Object Model: `pages/`
- [x] Role and text locators first; exceptions explained in `README.md`
- [x] No `waitForTimeout`
- [x] Login shared through a setup project
- [x] Base URL and viewports in `playwright.config.ts`
- [x] HTML report, screenshots on failure, trace on first retry (traces are left out of `report/`, as they can contain the login session)
- [x] Passes 3 runs in a row, with retries off (22 December 2026)
- [ ] Bonus (optional): CI workflow, visual comparison, cross-browser

## Deliverables

- [x] Runs with `npm install` and `npx playwright test`, after the one-off browser install and login
- [x] README
- [x] Issue log with screenshots
- [x] HTML report from the last full run in `report/`, made with `npm run test:final`
- [x] Public GitHub repository: <https://github.com/awais786/testing-automation>
- [ ] Screen recording, 5 minutes at most (optional)
