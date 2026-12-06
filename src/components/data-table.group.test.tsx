import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from './data-table';
import { DropdownMenuItem } from './dropdown-menu';
import { groupRows } from './data-table.group';
import { hideBelowClass } from './data-table.hide';

interface Report {
  id: string;
  service: string;
  day: string;
}

const REPORTS: Report[] = [
  { id: 'r1', service: 'alpha', day: 'Today' },
  { id: 'r2', service: 'beta', day: 'Yesterday' },
  { id: 'r3', service: 'alpha', day: 'Today' },
];

const COLUMNS: DataTableColumn<Report>[] = [
  { key: 'id', header: 'Report' },
  { key: 'service', header: 'Service', hideBelow: 600 },
];

const rowIds = (): string[] =>
  Array.from(document.querySelectorAll('[data-slot="data-table-row"]')).map(
    (r) => r.querySelector('td')?.textContent ?? ''
  );

describe('DataTable dense default', () => {
  it('uses the dense density with 36 px rows and a 32 px quiet header', () => {
    render(<DataTable columns={COLUMNS} rows={REPORTS} rowKey={(r) => r.id} />);
    const head = screen.getByRole('columnheader', { name: 'Report' });
    expect(head.className).toContain('h-8');
    expect(head.className).toContain('normal-case');
    const inner = document.querySelector(
      '[data-slot="data-table-cell"] [data-slot="disclosure"] > div > div'
    );
    expect(inner?.className).toContain('min-h-[35px]');
    expect(screen.getAllByRole('row')[1].className).toContain('hover:bg-accent');
  });

  it('gives two-line rows 52 px', () => {
    render(<DataTable columns={COLUMNS} rows={REPORTS} rowLines={2} />);
    expect(document.querySelector('[data-slot="disclosure"] > div > div')?.className).toContain(
      'min-h-[51px]'
    );
  });

  it('hides a hideBelow column with a static class and no style element', () => {
    render(<DataTable columns={COLUMNS} rows={REPORTS} />);
    expect(document.querySelector('style')).toBeNull();
    expect(document.querySelector('[style*="container"]')).toBeNull();
    const head = screen.getByRole('columnheader', { name: 'Service' });
    expect(head.className).toContain('@max-[600px]:hidden');
    expect(document.querySelector('td[data-col="service"]')?.className).toContain(
      '@max-[600px]:hidden'
    );
    expect(screen.getByRole('columnheader', { name: 'Report' }).className).not.toContain('@max-');
  });

  it('rounds hideBelow up to a 20 px step and clamps to 320 to 1280', () => {
    expect(hideBelowClass(undefined)).toBeUndefined();
    expect(hideBelowClass(560)).toBe('@max-[560px]:hidden');
    expect(hideBelowClass(561)).toBe('@max-[580px]:hidden');
    expect(hideBelowClass(100)).toBe('@max-[320px]:hidden');
    expect(hideBelowClass(5000)).toBe('@max-[1280px]:hidden');
  });

  it('renders a 24 px row menu with an accessible name', () => {
    render(
      <DataTable
        columns={COLUMNS}
        rows={REPORTS}
        rowMenu={() => <DropdownMenuItem>Refresh now</DropdownMenuItem>}
        rowMenuLabel={(r) => `Actions for ${r.id}`}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Actions for r1' });
    expect(trigger.className).toContain('size-6');
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitem', { name: 'Refresh now' })).toBeTruthy();
  });
});

describe('DataTable grouping', () => {
  it('groups in first-seen order with a count, or in groupOrder', () => {
    expect(groupRows(REPORTS, 'day').map((g) => [g.key, g.rows.length])).toEqual([
      ['Today', 2],
      ['Yesterday', 1],
    ]);
    expect(groupRows(REPORTS, 'day', ['Yesterday']).map((g) => g.key)).toEqual([
      'Yesterday',
      'Today',
    ]);
    render(<DataTable columns={COLUMNS} rows={REPORTS} groupBy="day" rowKey={(r) => r.id} />);
    const toggle = screen.getByRole('button', { name: /Today/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(within(toggle).getByText('2')).toBeTruthy();
  });

  it('collapses a group: rows go inert and the toggle reports it', () => {
    const onChange = vi.fn();
    render(
      <DataTable
        columns={COLUMNS}
        rows={REPORTS}
        groupBy="day"
        rowKey={(r) => r.id}
        onCollapsedGroupsChange={onChange}
      />
    );
    const rows = document.querySelectorAll('[data-slot="data-table-row"]');
    expect(rows[2].hasAttribute('inert')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Today/ }));
    expect(onChange).toHaveBeenCalledWith(['Today']);
    expect(rows[0].hasAttribute('inert')).toBe(true);
    expect(screen.getByRole('button', { name: /Today/ }).getAttribute('aria-expanded')).toBe(
      'false'
    );
  });

  it('accepts a group function and keeps row nodes across regrouping', () => {
    const { rerender } = render(
      <DataTable columns={COLUMNS} rows={REPORTS} rowKey={(r) => r.id} />
    );
    const before = document.querySelector('[data-slot="data-table-row"]');
    rerender(
      <DataTable
        columns={COLUMNS}
        rows={REPORTS}
        rowKey={(r) => r.id}
        groupBy={(r) => ({ key: r.service, label: `Service ${r.service}` })}
      />
    );
    expect(screen.getByRole('button', { name: /Service beta/ })).toBeTruthy();
    expect(rowIds()).toEqual(['r1', 'r3', 'r2']);
    expect(document.querySelector('[data-slot="data-table-row"]')).toBe(before);
  });
});

describe('DataTable roving focus', () => {
  it('moves between row activators and group toggles with Up and Down', () => {
    render(
      <DataTable
        columns={COLUMNS}
        rows={REPORTS}
        groupBy="day"
        rowKey={(r) => r.id}
        onRowClick={() => {}}
      />
    );
    const today = screen.getByRole('button', { name: /Today/ });
    today.focus();
    fireEvent.keyDown(today, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'r1' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(today);
  });
});

describe('DataTable grow column', () => {
  it('lets only the grow column shrink and truncate', () => {
    render(
      <DataTable
        columns={[
          { key: 'id', header: 'Report', grow: true },
          { key: 'service', header: 'Service', nowrap: true },
        ]}
        rows={REPORTS}
      />
    );
    const [grow, fixed] = Array.from(
      document.querySelectorAll('[data-slot="data-table-row"]')[0].querySelectorAll('td')
    );
    expect(grow.className).toContain('max-w-0');
    expect(grow.querySelector('[data-slot="disclosure"]')?.className).toContain(
      'grid-cols-[minmax(0,1fr)]'
    );
    expect(fixed.querySelector('[data-slot="disclosure"]')?.className).not.toContain('minmax');
  });
});
