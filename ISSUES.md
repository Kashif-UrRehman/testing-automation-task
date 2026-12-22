# UI issue log

Site: <https://www.pizzahutpakistan.com>. All issues were seen on 22 December 2026 in Chromium. The site was redesigned that evening, so each one was checked again on the new design, and screenshots taken before it show the old one. Blue outlines in the screenshots were added to point at the fault.

| ID | Page / section | Viewport | Description | Severity | Found by | After redesign |
|---|---|---|---|---|---|---|
| [UI-01](#ui-01) | Whole site | Both | Every page was blank during an outage, with no error message | High | Script | Recovered |
| [UI-02](#ui-02) | Menu | Both | More than 100 icon buttons have no accessible name | High | Script | Open |
| [UI-03](#ui-03) | Header | Both | The menu icon and profile link are not usable with a screen reader | Medium | Script | Partly fixed |
| [UI-04](#ui-04) | Pickup store list | Desktop | "New Test Store" is shown to customers | Medium | Manual | Fixed |
| [UI-05](#ui-05) | Cart | Both | The same item added twice shows as two identical lines | Medium | Script | Open |
| [UI-06](#ui-06) | Pickup store list | Desktop | NFC Valencia has no address | Medium | Manual | Open |
| [UI-07](#ui-07) | Cart summary | Desktop | The total does not equal the amounts above it | Medium | Manual | Open |
| [UI-08](#ui-08) | Menu, Lunch Deals | Desktop | Deal names are inconsistent | Low | Manual | Open |
| [UI-09](#ui-09) | Menu, cart bar | Desktop | "1 Items" instead of "1 Item" | Low | Manual | Open |
| [UI-10](#ui-10) | Footer | Desktop | The TikTok icon is labelled "YouTube" | Low | Manual | Open |
| [UI-11](#ui-11) | Footer | Both | The FAQs, contact, privacy and terms links are gone | High | Script | New |
| [UI-12](#ui-12) | Home page | Both | The server answers with a 500 error | High | Script | New |

## UI-01

**Every page was blank during an outage, with no error message**

- **Steps:** Open `/en/menu` during the outage, about 15:25 to 15:32 PKT.
- **Expected:** The menu, or a message saying the site is unavailable.
- **Actual:** A blank page. The HTML returned 200, but 32 script and style files under `/_next/static/` returned 400. By 15:32 the pages returned 502. The site has since recovered.
- **Screenshots:** [desktop](screenshots/UI-01-desktop.png), [mobile](screenshots/UI-01-mobile.png)

## UI-02

**More than 100 icon buttons have no accessible name**

- **Steps:** Open `/en/menu` and run an axe scan, or move through a product card with a screen reader.
- **Expected:** Each button says what it does, such as "Add to favourites" or "Increase quantity".
- **Actual:** The heart, plus and minus buttons are announced only as "button". The axe rule `button-name` failed 155 times on desktop and 157 on mobile. After the redesign it still fails 124 and 122 times.
- **Screenshot:** [product card](screenshots/UI-02-unnamed-buttons.png)

## UI-03

**The menu icon and profile link are not usable with a screen reader**

- **Steps:** Log in, open `/en/menu` and run an axe scan.
- **Expected:** Both controls have a role and a name.
- **Actual:** The menu icon is an `<i>` element with button attributes (`aria-allowed-attr`). The profile link is an empty circle with no text (`link-name`, reported on desktop). The redesign fixed the menu icon, but the profile link still has no name on the menu page.
- **Screenshot:** [header](screenshots/UI-03-unnamed-menu-and-profile.png)

## UI-04

**"New Test Store" is shown to customers**

- **Steps:** Click **Pickup** and scroll to the end of the store list.
- **Expected:** Only real restaurants.
- **Actual:** The last entry is "New Test Store", open from 08:07 AM and 8521 km away. It was gone after the redesign.
- **Screenshot:** [store list](screenshots/UI-04-test-store.png)

## UI-05

**The same item added twice shows as two identical lines**

- **Steps:** Choose a pickup store. Add a small pan Very Veggie, then add the same one again. Open the cart.
- **Expected:** One line with quantity 2.
- **Actual:** Two identical lines with quantity 1 each. The subtotal is correct. This happened on every run.
- **Screenshot:** [cart](screenshots/UI-05-duplicate-lines.png)

## UI-06

**NFC Valencia has no address**

- **Steps:** Click **Pickup** and find NFC Valencia.
- **Expected:** An address, as for every other store.
- **Actual:** The address is missing, so the customer cannot tell where to collect the order.
- **Screenshot:** [store list](screenshots/UI-06-missing-address.png)

## UI-07

**The total does not equal the amounts above it**

- **Steps:** Add one small Very Veggie and open the cart.
- **Expected:** PKR 649.00 + PKR 103.84 GST = PKR 752.84, or a line showing the rounding.
- **Actual:** The total is PKR 753.00. It is rounded without saying so, although it is shown to two decimals.
- **Screenshot:** [cart summary](screenshots/UI-07-total-rounding.png)

## UI-08

**Deal names are inconsistent**

- **Steps:** Open `/en/menu` and look at Lunch Deals.
- **Expected:** "Lunch Deal 1", "Lunch Deal 2", "Lunch Deal 3".
- **Actual:** The third is "Lunch Deals 3".
- **Screenshot:** [lunch deals](screenshots/UI-08-deal-names.png)

## UI-09

**"1 Items" instead of "1 Item"**

- **Steps:** Add one item on desktop and look at the cart bar on the menu.
- **Expected:** "1 Item", as on mobile.
- **Actual:** "1 Items".
- **Screenshot:** [cart bar](screenshots/UI-09-one-items.png)

## UI-10

**The TikTok icon is labelled "YouTube"**

- **Steps:** Inspect the third social icon in the footer, or reach it with a screen reader.
- **Expected:** The label "TikTok".
- **Actual:** The icon and link are TikTok, but its alt text is "YouTube".
- **Screenshot:** [footer](screenshots/UI-10-tiktok-label.png)

## UI-11

**The FAQs, contact, privacy and terms links are gone**

- **Steps:** Open `/en/menu` after the redesign and scroll to the footer.
- **Expected:** The About Us, Policies and Customer Service links, as [before the redesign](screenshots/UI-10-tiktok-label.png).
- **Actual:** Most of the footer is blank. `/api/content-pages/footer/1` returns 404 with "Data not found".
- **Screenshot:** [footer](screenshots/UI-11-empty-footer.png)

## UI-12

**The server answers the home page with a 500 error**

- **Steps:** Open `/en` with the Network tab open, or run `curl -I https://www.pizzahutpakistan.com/en`.
- **Expected:** Status 200.
- **Actual:** Status 500 with an error document. The browser's scripts then draw the page, so most visitors see it normally, but without JavaScript it is blank. Search engines may also treat it as broken.
- **Screenshot:** [home page without JavaScript](screenshots/UI-12-home-without-javascript.png)
