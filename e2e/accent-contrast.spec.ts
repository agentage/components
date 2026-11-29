import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

type State = 'hover' | 'focus' | 'select';
interface Case {
  name: string;
  path: string;
  target: string;
  state: State;
  /** Element to act on when it differs from the scanned one. */
  via?: string;
}

/** Every surface that turns accent on hover, focus or selection, so its muted text must stay AA. */
const CASES: Case[] = [
  {
    name: 'board card',
    path: '/components/patterns/board',
    target: '[data-slot="board-card-body"]',
    state: 'hover',
  },
  {
    name: 'list row',
    path: '/components/lists/list',
    target: '[data-slot="list-row"]',
    state: 'hover',
  },
  {
    name: 'list row selected',
    path: '/components/lists/list',
    target: '[data-slot="list-row"].bg-accent',
    state: 'hover',
  },
  {
    name: 'table row',
    path: '/components/lists/table',
    target: '[data-slot="table-row"]',
    state: 'hover',
  },
  {
    name: 'table row selected',
    path: '/components/lists/table',
    target: '[data-slot="table-row"][data-state="selected"]',
    state: 'hover',
  },
  {
    name: 'data table row',
    path: '/components/lists/data-view',
    target: '[data-slot="data-table-row"]',
    state: 'hover',
  },
  {
    name: 'data table row selected',
    path: '/components/lists/data-view',
    target: '[data-slot="data-table-row"][data-state="selected"]',
    state: 'hover',
  },
  {
    name: 'log row',
    path: '/components/lists/log-view',
    target: '[role="row"][data-line]',
    state: 'hover',
  },
  {
    name: 'log row active',
    path: '/components/lists/log-view',
    target: '[role="row"][aria-selected="true"]',
    via: '[role="row"][data-line]',
    state: 'select',
  },
  {
    name: 'group header',
    path: '/components/lists/list',
    target: '[data-slot="group-header"]',
    state: 'hover',
  },
  {
    name: 'group header focus',
    path: '/components/lists/list',
    target: '[data-slot="group-header"]',
    state: 'focus',
  },
  {
    name: 'check list',
    path: '/components/display/step-list',
    target: '[data-slot="check-list"] button[aria-expanded]',
    state: 'hover',
  },
  {
    name: 'step list',
    path: '/components/display/step-list',
    target: '[data-slot="step-list"] button[aria-expanded]',
    state: 'hover',
  },
  {
    name: 'description property',
    path: '/components/display/description-list',
    target: '[data-slot="property-value"]',
    state: 'hover',
  },
  {
    name: 'description property focus',
    path: '/components/display/description-list',
    target: '[data-slot="property-value"]',
    state: 'focus',
  },
  {
    name: 'tool call',
    path: '/components/chat/tool-call',
    target: '[data-slot="tool-call"] button[aria-expanded]',
    state: 'hover',
  },
];

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const reach = async (page: Page, c: Case): Promise<void> => {
  const el = page.locator(c.via ?? c.target).first();
  await el.scrollIntoViewIfNeeded();
  if (c.state === 'hover') await el.hover();
  if (c.state === 'select') await el.click();
  if (c.state === 'focus') {
    await page.keyboard.press('Tab');
    await el.focus();
  }
  await page.waitForTimeout(400); // the accent colour finishes its transition
};

for (const theme of ['dark', 'light'] as const) {
  for (const c of CASES) {
    test(`${theme} / ${c.name} keeps muted text AA on the accent`, async ({ page }) => {
      await page.goto(c.path);
      if (theme === 'light') {
        await page.locator('header').getByRole('radio', { name: 'Light', exact: true }).click();
      }
      await reach(page, c);
      const results = await new AxeBuilder({ page })
        .withTags(WCAG_TAGS)
        .include(c.target)
        .analyze();
      const found = results.violations.flatMap((v) =>
        v.nodes.map((n) => `${v.id}: ${String(n.target)} ${JSON.stringify(n.any[0]?.data)}`)
      );
      expect(found).toEqual([]);
    });
  }
}
