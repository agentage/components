import { expect, test } from '@playwright/test';

const PAGES = ['/', '/components/navigation/tabs', '/components/display/code-block'];

for (const width of [400, 360]) {
  for (const path of PAGES) {
    test(`no sideways page scroll at ${String(width)} px on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  }
}
