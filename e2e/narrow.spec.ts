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

test('wrap wraps inside the box and the default still scrolls inside its own box', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/components/display/code-block');
  await page.waitForLoadState('networkidle');
  const sizes = (text: string) =>
    page
      .locator('pre', { hasText: text })
      .first()
      .evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
  const wrapped = await sizes('extension create my-extension');
  expect(wrapped.scroll).toBeLessThanOrEqual(wrapped.client);
  const plain = await sizes('a long line that keeps going');
  expect(plain.scroll).toBeGreaterThan(plain.client);
  const page_ = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(page_).toBeLessThanOrEqual(360);
});
