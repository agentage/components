import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataView, type DataViewColumn } from './data-view';

interface Item {
  id: string;
  name: string;
  host: string;
}

const ROWS: Item[] = [
  { id: 'a', name: 'api', host: 'one' },
  { id: 'b', name: 'web', host: 'two' },
];

const COLUMNS: DataViewColumn<Item>[] = [
  { key: 'name', header: 'Name', groupCell: (rows) => `${rows.length} services` },
  { key: 'host', header: 'Host', groupable: true, groupCell: () => 'cell' },
];

const view = (extra: { groupSize?: 'sm' | 'md'; showToolbar?: boolean } = {}) =>
  render(
    <DataView
      rows={ROWS}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      state={{ groupBy: 'host' }}
      aria-label="Items"
      {...extra}
    />
  );

const head = () => document.querySelector('[data-slot="group-header"]');
const cell = () => document.querySelector('[data-slot="data-table-group-cell"]');

describe('DataView groupSize and showToolbar', () => {
  it('keeps the 32 px group row by default', () => {
    view();
    expect(head()?.className).toContain('h-8');
    expect(cell()?.className).toContain('h-8');
  });

  it('makes the group row and its cells 44 px with groupSize md', () => {
    view({ groupSize: 'md' });
    expect(head()?.className).toContain('h-11');
    expect(head()?.className).not.toContain('h-8');
    expect(cell()?.className).toContain('h-11');
  });

  it('highlights the whole group row: the name cell and every summary cell', () => {
    view();
    const row = document.querySelector('[data-slot="data-table-group"]');
    expect(row?.className).toContain('group/group-row');
    const cells = [head(), ...(row?.querySelectorAll('[data-slot="data-table-group-cell"]') ?? [])];
    expect(cells.length).toBe(2);
    for (const c of cells) expect(c?.className).toContain('group-hover/group-row:bg-accent');
  });

  it('gives the md group row a tinted band; sm keeps the card', () => {
    view({ groupSize: 'md' });
    expect(head()?.className).toContain('color-mix');
    expect(cell()?.className).toContain('color-mix');
    expect(cell()?.className).not.toMatch(/(^| )bg-card( |$)/);
  });

  it('toggles from a summary cell, from the name cell padding and from the chevron', () => {
    view();
    const expanded = () =>
      document.querySelector('[data-slot="group-header-toggle"]')?.getAttribute('aria-expanded');
    fireEvent.click(cell() as Element);
    expect(expanded()).toBe('false');
    fireEvent.click(head() as Element);
    expect(expanded()).toBe('true');
    fireEvent.click(document.querySelector('[data-slot="group-header-toggle"] svg') as Element);
    expect(expanded()).toBe('false');
  });

  it('shows the toolbar and count by default', () => {
    view();
    expect(document.querySelector('[data-slot="data-view-status"]')).not.toBeNull();
    expect(screen.getByText('2 items')).toBeTruthy();
  });

  it('hides the toolbar and count with showToolbar false', () => {
    view({ showToolbar: false });
    expect(document.querySelector('[data-slot="data-view-status"]')).toBeNull();
    expect(screen.queryByText('2 items')).toBeNull();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Items' })).toBeTruthy();
  });
});
