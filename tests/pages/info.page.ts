import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * The two reference pages the site publishes for practitioners: /test_cases and
 * /api_list. Both are the same accordion layout, so one page object serves them.
 */
export class InfoPage extends BasePage {
  readonly heading: Locator;
  readonly panels: Locator;
  readonly panelTitles: Locator;

  constructor(page: Page) {
    super(page);

    // The page's own title element. A role+name locator is not usable here:
    // both pages repeat their title inside body copy ("Below is the list of
    // test Cases...") and inside a panel title ("Test Case 7: Verify Test Cases
    // Page"), so matching on the name resolves to three headings. There is
    // exactly one `h2.title` per page.
    this.heading = page.locator('h2.title');
    this.panels = page.locator('.panel-group .panel');
    this.panelTitles = page.locator('.panel-title a');
  }

  async gotoTestCases(): Promise<void> {
    await this.navigate('/test_cases');
  }

  async gotoApiList(): Promise<void> {
    await this.navigate('/api_list');
  }
}
