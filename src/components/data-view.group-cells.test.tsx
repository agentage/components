import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataView, type DataViewActions, type DataViewColumn } from './data-view';

interface Item {
  id: string;
  name: string;
  host: string;
  cpu: number;
}

const ROWS: Item[] = [
  { id: 'a', name: 'api', host: 'one', cpu: 10 },
  { id: 'b', name: 'web', host: 'one', cpu: 5 },
  { id: 'c', name: 'db', host: 'two', cpu: 7 },
];

const sum = (rows: Item[]) => rows.reduce((n, r) => n + r.cpu, 0);

const COLUMNS: DataViewColumn<Item>[] = [
  {
    key: 'name',
    header: 'Name',
    groupCell: (rows) => <span>{rows.length} services</span>,
  },
  { key: 'host', header: 'Host', groupable: true },
  { key: 'cpu', header: 'CPU', align: 'right', groupCell: (rows) => `${sum(rows)}%` },
];

const view = (columns = COLUMNS, actions: DataViewActions<Item> = {}) =>
  render(
    <DataView
      rows={ROWS}
      columns={columns}
      getRowId={(r) => r.id}
      state={{ groupBy: 'host' }}
      actions={actions}
      aria-label="Items"
    />
  );

describe('DataView group cells', () => {
  it('puts the summary under the column and the first one beside the group name', () => {
    view();
    const cells = document.querySelectorAll('[data-slot="data-table-group-cell"]');
    expect(Array.from(cells).map((c) => c.textContent)).toEqual(['15%', '7%']);
    expect(cells[0]?.getAttribute('data-col')).toBe('cpu');
    expect(screen.getByText('2 services')).toBeTruthy();
    const head = document.querySelector('[data-slot="data-table-group"] th');
    expect(head?.getAttribute('colspan')).toBe('2');
  });

  it('keeps the collapse toggle working', () => {
    view();
    const toggle = screen.getByRole('button', { name: /one/ });
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('toggles the group from a summary cell and from the row, once per click', () => {
    view();
    const toggle = screen.getByRole('button', { name: /one/ });
    fireEvent.click(document.querySelector('[data-slot="data-table-group-cell"]')!);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('[data-slot="data-table-group"]')?.className).toContain(
      'cursor-pointer'
    );
  });

  it('does not toggle from a control inside a group cell', () => {
    const onClick = vi.fn();
    view(
      COLUMNS.map((c) =>
        c.key === 'cpu'
          ? {
              ...c,
              groupCell: () => (
                <a href="#x" onClick={onClick}>
                  link
                </a>
              ),
            }
          : c
      )
    );
    fireEvent.click(screen.getAllByText('link')[0]!);
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /one/ }).getAttribute('aria-expanded')).toBe('true');
  });

  it('renders one header cell when only the first column has a summary', () => {
    view(COLUMNS.map((c) => ({ ...c, groupCell: c.key === 'name' ? c.groupCell : undefined })));
    expect(document.querySelector('[data-slot="data-table-group-cell"]')).toBeNull();
    expect(
      document.querySelector('[data-slot="data-table-group"] th')?.getAttribute('colspan')
    ).toBe('3');
  });

  it('keeps cells under their columns with selection, actions and a hidden column', () => {
    const columns = [
      COLUMNS[0]!,
      { key: 'host', header: 'Host', groupable: true, hideBelow: 400 },
      COLUMNS[2]!,
    ];
    view(columns, { bulk: () => null, menu: () => null });
    const head = document.querySelector('[data-slot="data-table-group"]');
    const spans = Array.from(head?.children ?? []).map((c) => c.getAttribute('colspan') ?? '1');
    expect(spans).toEqual(['2', '1', '1', '1']);
    expect(head?.children[1]?.getAttribute('data-col')).toBe('host');
    expect(head?.children[2]?.getAttribute('data-col')).toBe('cpu');
  });
});
