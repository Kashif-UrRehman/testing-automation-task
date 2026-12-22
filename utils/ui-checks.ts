import { Page, TestInfo, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Known faulty controls, by axe rule, logged in ISSUES.md as UI-02: the favourite, minus and plus buttons.
// Only these are allowed; the same fault on any other element fails the test.
const knownAccessibilityFaults: Record<string, RegExp> = {
  'button-name': /ri-heart-line|ri-subtract-fill|ri-add-line/,
};

// These are soft checks: one fault does not hide the others.
const softly = expect.configure({ soft: true });

export async function checkImagesLoad(page: Page) {
  const brokenImages = () =>
    page.evaluate(() => {
      const pending = [...document.querySelectorAll('img')].filter(
        (img) => img.getClientRects().length > 0 && (!img.complete || img.naturalWidth === 0)
      );
      // Images outside the viewport may not have started loading, so ask for them now.
      for (const img of pending) img.loading = 'eager';
      return pending.map((img) => img.currentSrc || img.src || img.alt || 'unnamed image');
    });
  await softly.poll(brokenImages, { message: 'Images that failed to load', timeout: 15_000 }).toEqual([]);
}

export async function checkNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  softly(overflow, 'Page scrolls sideways by this many pixels').toBeLessThanOrEqual(0);
}

/** Attaches every violation to the report and fails on critical ones that are not already known. */
export async function checkAccessibility(page: Page, testInfo: TestInfo) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  await testInfo.attach('axe-violations.json', {
    body: JSON.stringify(violations, null, 2),
    contentType: 'application/json',
  });
  const unexpected = violations
    .filter((violation) => violation.impact === 'critical')
    .flatMap(({ id, nodes }) =>
      nodes.filter((node) => !knownAccessibilityFaults[id]?.test(node.html)).map((node) => `${id}: ${node.html}`)
    );
  softly(unexpected, 'New critical accessibility violations').toEqual([]);
}
