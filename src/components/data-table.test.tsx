import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn } from './data-table';
import { DataTableRows } from './data-table.body';
import { DropdownMenuItem } from './dropdown-menu';

interface Machine {
  name: string;
  members: number;
  lastSeen: Date;
  status?: string;
}

const DATA: Machine[] = [
  { name: 'ci-runner', members: 7, lastSeen: new Date('2026-01-03'), status: 'online' },
  { name: 'Alpha', members: 12, lastSeen: new Date('2026-01-01') },
  { name: 'beta', members: 2, lastSeen: new Date('2026-01-02'), status: 'offline' },
];

const COLUMNS: DataTableColumn<Machine>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'members', header: 'Members', sortable: true, align: 'right' },
  {
    key: 'lastSeen',
    header: 'Last seen',
    sortable: true,
    nowrap: true,
    cell: (row) => row.lastSeen.toISOString().slice(0, 10),
  },
  { key: 'status', header: 'Status' },
];

const names = (): string[] =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelectorAll('td')[0].textContent ?? '');

const header = (name: string): HTMLElement => screen.getByRole('columnheader', { name });

describe('DataTable', () => {
  it('renders column headers and field values without a cell renderer', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} />);
    expect(screen.getAllByRole('columnheader')).toHaveLength(4);
    expect(names()).toEqual(['ci-runner', 'Alpha', 'beta']);
    expect(screen.getByText('online')).not.toBeNull();
  });

  it('sorts strings case-insensitively through the asc / desc / none cycle', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} />);
    const button = screen.getByRole('button', { name: /Name/ });

    expect(header('Name').getAttribute('aria-sort')).toBe('none');
    fireEvent.click(button);
    expect(header('Name').getAttribute('aria-sort')).toBe('ascending');
    expect(names()).toEqual(['Alpha', 'beta', 'ci-runner']);

    fireEvent.click(button);
    expect(header('Name').getAttribute('aria-sort')).toBe('descending');
    expect(names()).toEqual(['ci-runner', 'beta', 'Alpha']);

    fireEvent.click(button);
    expect(header('Name').getAttribute('aria-sort')).toBe('none');
    expect(names()).toEqual(['ci-runner', 'Alpha', 'beta']);
  });

  it('sorts numbers numerically and dates chronologically', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} />);
    fireEvent.click(screen.getByRole('button', { name: /Members/ }));
    expect(names()).toEqual(['beta', 'ci-runner', 'Alpha']);

    fireEvent.click(screen.getByRole('button', { name: /Last seen/ }));
    expect(names()).toEqual(['Alpha', 'beta', 'ci-runner']);
  });

  it('is keyboard operable from the header button', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} />);
    const button = screen.getByRole('button', { name: /Name/ });
    button.focus();
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.click(button); // jsdom does not synthesize the click Enter would fire
    expect(header('Name').getAttribute('aria-sort')).toBe('ascending');
    expect(document.activeElement).toBe(button);
  });

  it('honours a custom comparator and sortValue', () => {
    const columns: DataTableColumn<Machine>[] = [
      { key: 'name', header: 'Name', sortable: true, compare: (a, b) => a.members - b.members },
      { key: 'status', header: 'Status', sortable: true, sortValue: (row) => row.status ?? null },
    ];
    render(<DataTable columns={columns} rows={DATA} />);

    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(names()).toEqual(['beta', 'ci-runner', 'Alpha']);

    fireEvent.click(screen.getByRole('button', { name: /Status/ }));
    expect(names()).toEqual(['beta', 'ci-runner', 'Alpha']); // missing status sorts last
  });

  it('stays controlled when sort + onSortChange are supplied', () => {
    const onSortChange = vi.fn();
    render(
      <DataTable
        columns={COLUMNS}
        rows={DATA}
        sort={{ key: 'members', direction: 'desc' }}
        onSortChange={onSortChange}
      />
    );
    expect(names()).toEqual(['Alpha', 'ci-runner', 'beta']);

    fireEvent.click(screen.getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'name', direction: 'asc' });
    expect(names()).toEqual(['Alpha', 'ci-runner', 'beta']);
  });

  it('seeds the uncontrolled state from defaultSort', () => {
    render(
      <DataTable columns={COLUMNS} rows={DATA} defaultSort={{ key: 'name', direction: 'desc' }} />
    );
    expect(names()).toEqual(['ci-runner', 'beta', 'Alpha']);
  });

  it('applies per-column align and nowrap', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} />);
    expect(header('Members').className).toContain('text-right');
    const [, , lastSeen] = Array.from(screen.getAllByRole('row')[1].querySelectorAll('td'));
    expect(lastSeen.className).toContain('whitespace-nowrap');
  });

  it('renders the empty slot spanning every column', () => {
    render(
      <DataTable columns={COLUMNS} rows={[]} rowActions={() => null} empty={<p>No machines</p>} />
    );
    expect(screen.getByText('No machines')).not.toBeNull();
    expect(screen.getByRole('cell').getAttribute('colspan')).toBe('5');
  });

  it('renders row actions above the row activator', () => {
    render(
      <DataTable
        columns={COLUMNS}
        rows={DATA}
        rowKey={(row) => row.name}
        rowActions={(row) => <button type="button">Actions for {row.name}</button>}
      />
    );
    const actionsCell = screen.getAllByRole('row')[1].querySelectorAll('td')[4];
    expect(actionsCell.className).toContain('z-10');
    expect(screen.getByRole('button', { name: 'Actions for ci-runner' })).not.toBeNull();
  });

  it('activates onRowClick through a real button', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
  });

  it('drops the sticky header when sticky is false', () => {
    const { rerender } = render(<DataTable columns={COLUMNS} rows={DATA} />);
    expect(header('Status').className).toContain('sticky');
    rerender(<DataTable columns={COLUMNS} rows={DATA} sticky={false} />);
    expect(header('Status').className).not.toContain('sticky');
  });

  it('forwards the table ref', () => {
    const ref = { current: null } as React.RefObject<HTMLTableElement | null>;
    render(<DataTable columns={COLUMNS} rows={DATA} ref={ref} />);
    expect(ref.current?.tagName).toBe('TABLE');
  });
});

describe('DataTable row click', () => {
  afterEach(() => window.getSelection()?.removeAllRanges());
  afterEach(() => vi.restoreAllMocks());

  const row = (name: string): HTMLTableRowElement =>
    screen.getByRole('button', { name }).closest('tr') as HTMLTableRowElement;
  const cell = (name: string, index: number): HTMLTableCellElement =>
    row(name).querySelectorAll('td')[index];
  // The deepest element of a cell is the box that holds its text.
  const text = (node: Element): Element => {
    let el = node;
    while (el.firstElementChild) el = el.firstElementChild;
    return el;
  };
  const PING: DataTableColumn<Machine>[] = [
    ...COLUMNS.slice(0, 3),
    { key: 'status', header: 'Status', cell: (m) => <button type="button">Ping {m.name}</button> },
  ];

  it('opens once from a click on the text of another cell', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    const tr = row('Alpha');
    expect(tr.className).toContain('cursor-pointer');
    expect(tr.getAttribute('role')).toBeNull();
    expect(tr.hasAttribute('tabindex')).toBe(false);
    fireEvent.click(text(cell('Alpha', 1)));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
  });

  it('opens once from a click on the button of the first cell', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alpha' }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
  });

  it('does not open from a click on a control of the row or of its menu', () => {
    const onRowClick = vi.fn();
    render(
      <DataTable
        columns={PING}
        rows={DATA}
        onRowClick={onRowClick}
        rowActions={(m) => <button type="button">Actions for {m.name}</button>}
        rowMenu={() => <DropdownMenuItem>Refresh now</DropdownMenuItem>}
        rowMenuLabel={(m) => `More for ${m.name}`}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ping Alpha' }));
    const actions = screen.getByRole('button', { name: 'Actions for Alpha' });
    fireEvent.click(actions);
    fireEvent.click(actions.closest('td') as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'More for Alpha' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Refresh now' }));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('does not open while text of the row is selected, and opens once it is not', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    const members = cell('Alpha', 1);
    window.getSelection()?.selectAllChildren(members);
    expect(window.getSelection()?.isCollapsed).toBe(false);
    fireEvent.click(text(members));
    expect(onRowClick).not.toHaveBeenCalled();
    window.getSelection()?.removeAllRanges();
    fireEvent.click(text(members));
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('opens while the selected text lies in another row', () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    window.getSelection()?.selectAllChildren(cell('beta', 1));
    fireEvent.click(text(cell('Alpha', 1)));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(DATA[1]);
  });

  it('gives the activator no layer over the row and a plain row no pointer', () => {
    const onRowClick = vi.fn();
    const { rerender } = render(<DataTable columns={COLUMNS} rows={DATA} />);
    const plain = document.querySelector('[data-slot="data-table-row"]');
    expect(plain?.className).not.toContain('cursor-pointer');
    rerender(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    const activator = screen.getByRole('button', { name: 'Alpha' });
    expect(activator.className).not.toContain('after:');
    expect(activator.closest('td')).toBe(row('Alpha').querySelector('td'));
  });

  it('focuses the activator, so Down continues from the clicked row', () => {
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={() => {}} />);
    fireEvent.click(text(cell('Alpha', 1)));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Alpha' }));
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'beta' }));
  });

  it('still opens once from a click with a modifier key on a button row', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onRowClick = vi.fn();
    render(<DataTable columns={COLUMNS} rows={DATA} onRowClick={onRowClick} />);
    fireEvent.click(text(cell('Alpha', 1)), { ctrlKey: true });
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(open).not.toHaveBeenCalled();
  });
});

describe('DataTable link row', () => {
  afterEach(() => vi.restoreAllMocks());

  // `DataTable` has no `rowHref` prop; the rows of a table with link rows are rendered directly.
  const renderLinks = (onRowClick?: (row: Machine) => void) =>
    render(
      <table>
        <tbody>
          <DataTableRows
            columns={COLUMNS}
            rows={DATA}
            density="dense"
            rowLines={1}
            rowHref={(m) => `/machines/${m.name}`}
            onRowClick={onRowClick}
            groups={null}
            collapsed={[]}
            onToggleGroup={() => {}}
            columnCount={COLUMNS.length}
          />
        </tbody>
      </table>
    );
  const link = (): HTMLAnchorElement =>
    screen.getByRole('link', { name: 'Alpha' }) as HTMLAnchorElement;
  const row = (): HTMLTableRowElement => link().closest('tr') as HTMLTableRowElement;
  // The second cell holds plain text; a click on it reaches the row, not the link.
  const members = (): HTMLTableCellElement => row().querySelectorAll('td')[1];

  it('opens in a new tab from a modified click or a middle click on another cell', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderLinks();
    fireEvent.click(members(), { ctrlKey: true });
    fireEvent.click(members(), { metaKey: true });
    fireEvent.click(members(), { shiftKey: true });
    fireEvent.click(members(), { altKey: true });
    const middle = new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 });
    fireEvent(members(), middle);
    expect(open).toHaveBeenCalledTimes(5);
    expect(open).toHaveBeenCalledWith(link().href, '_blank', 'noopener');
  });

  it('opens in place from a plain click on another cell', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onRowClick = vi.fn();
    renderLinks(onRowClick);
    fireEvent.click(members());
    expect(open).not.toHaveBeenCalled();
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });
});
