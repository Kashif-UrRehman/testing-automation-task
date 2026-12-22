import { Page, TestInfo } from '@playwright/test';

// Known failing requests, logged in ISSUES.md as UI-11 and UI-12. Any other failure fails the test.
const knownFailures = [/^404 .*\/api\/content-pages\/footer\/\d+$/, /^500 https:\/\/[^/]+\/en$/];

/** Records console errors and failed requests from the moment it is created. */
export class IssueCollector {
  readonly consoleErrors: string[] = [];
  readonly failedRequests: string[] = [];

  constructor(page: Page) {
    page.on('console', (msg) => {
      if (msg.type() === 'error') this.consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => this.consoleErrors.push(error.message));
    page.on('response', (res) => {
      if (res.status() >= 400) this.failedRequests.push(`${res.status()} ${res.url()}`);
    });
    page.on('requestfailed', (req) => {
      // Browsers cancel requests on navigation; those are not failures.
      const reason = req.failure()?.errorText ?? '';
      if (!/ERR_ABORTED|cancelled/i.test(reason)) this.failedRequests.push(`${reason} ${req.url()}`);
    });
  }

  /** New failures on the site itself, leaving out known ones and third-party ads and analytics. */
  newSiteFailures(baseURL: string): string[] {
    const site = new URL(baseURL).hostname.replace(/^www\./, '');
    return this.failedRequests
      .filter((entry) => !knownFailures.some((known) => known.test(entry)))
      .filter((entry) => new URL(entry.slice(entry.indexOf('http'))).hostname.endsWith(site));
  }

  async attach(testInfo: TestInfo) {
    await testInfo.attach('console-and-network.json', {
      body: JSON.stringify({ consoleErrors: this.consoleErrors, failedRequests: this.failedRequests }, null, 2),
      contentType: 'application/json',
    });
  }
}
