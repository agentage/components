import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';

const setup = (props: { sticky?: boolean } = {}) =>
  render(
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead {...props}>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Ada</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );

describe('Table', () => {
  it('scopes header cells to their column', () => {
    setup();
    expect(screen.getByRole('columnheader', { name: 'Name' }).getAttribute('scope')).toBe('col');
  });

  it('lets the caller override scope', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableHead scope="row">Row</TableHead>
          </tr>
        </tbody>
      </table>
    );
    expect(screen.getByRole('rowheader', { name: 'Row' }).getAttribute('scope')).toBe('row');
  });

  it('keeps the sticky header by default and drops it on request', () => {
    const { unmount } = setup();
    expect(screen.getByRole('columnheader', { name: 'Name' }).className).toContain('sticky');
    unmount();

    setup({ sticky: false });
    const head = screen.getByRole('columnheader', { name: 'Name' });
    expect(head.className).not.toContain('sticky');
    expect(head.className).not.toContain('top-0');
    expect(head.className).toContain('bg-background');
  });
});

describe('tableHeadVariants', () => {
  const DENSE = ['h-8', 'px-3', 'text-xs', 'font-normal', 'text-muted-foreground'];

  it('renders the dense head, pinned unless sticky is off', () => {
    const { unmount } = setup();
    const pinned = screen.getByRole('columnheader').className;
    for (const c of ['sticky', 'top-0', 'z-10', ...DENSE]) expect(pinned).toContain(c);
    unmount();

    setup({ sticky: false });
    const loose = screen.getByRole('columnheader').className;
    for (const c of DENSE) expect(loose).toContain(c);
    expect(loose).not.toContain('sticky');
  });

  it('merges className last', () => {
    render(
      <table>
        <tbody>
          <tr>
            <TableHead className="w-10">N</TableHead>
          </tr>
        </tbody>
      </table>
    );
    const cls = screen.getByRole('columnheader').className;
    expect(cls).toContain('sticky');
    expect(cls.endsWith('w-10')).toBe(true);
  });
});

describe('Table resizable', () => {
  const grid = (props: React.ComponentProps<typeof Table> = {}) =>
    render(
      <Table resizable {...props}>
        <TableHeader>
          <TableRow>
            <TableHead columnKey="name" defaultWidth={120} minWidth={60}>
              Name
            </TableHead>
            <TableHead>Owner</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );
  const handle = (n: string) => screen.getByRole('separator', { name: `Resize ${n} column` });

  beforeEach(() => window.localStorage.clear());

  it('renders no handle unless resizable', () => {
    setup();
    expect(screen.queryByRole('separator')).toBeNull();
  });

  it('exposes an accessible vertical separator per column', () => {
    grid();
    const h = handle('Name');
    expect(h.getAttribute('aria-orientation')).toBe('vertical');
    expect(h.getAttribute('aria-valuenow')).toBe('120');
    expect(h.getAttribute('tabindex')).toBe('0');
    expect(handle('Owner')).toBeTruthy();
  });

  it('resizes with arrows, clamps to the min width and resets with Enter', () => {
    const onColumnResize = vi.fn();
    grid({ onColumnResize });
    const h = handle('Name');
    fireEvent.keyDown(h, { key: 'ArrowRight' });
    expect(h.getAttribute('aria-valuenow')).toBe('130');
    expect(screen.getByRole('columnheader', { name: /Name/ }).style.width).toBe('130px');
    fireEvent.keyDown(h, { key: 'ArrowLeft', shiftKey: true });
    fireEvent.keyDown(h, { key: 'ArrowLeft', shiftKey: true });
    fireEvent.keyDown(h, { key: 'ArrowLeft', shiftKey: true });
    expect(h.getAttribute('aria-valuenow')).toBe('60');
    fireEvent.keyDown(h, { key: 'Enter' });
    expect(h.getAttribute('aria-valuenow')).toBe('120');
    expect(onColumnResize).toHaveBeenLastCalledWith('name', null);
  });

  it('resets on double click', () => {
    grid();
    const h = handle('Name');
    fireEvent.keyDown(h, { key: 'ArrowRight' });
    fireEvent.doubleClick(h);
    expect(h.getAttribute('aria-valuenow')).toBe('120');
  });

  it('drags with the pointer', () => {
    grid();
    const h = handle('Name');
    Object.assign(h, { setPointerCapture: () => undefined });
    const th = screen.getByRole('columnheader', { name: /Name/ });
    th.getBoundingClientRect = () => ({ width: 100 }) as DOMRect;
    fireEvent.pointerDown(h, { button: 0, clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(h, { clientX: 150, pointerId: 1 });
    expect(th.style.width).toBe('150px');
    fireEvent.pointerUp(h, { pointerId: 1 });
  });

  it('keeps widths in localStorage under the storage key', () => {
    const { unmount } = grid({ storageKey: 't1' });
    fireEvent.keyDown(handle('Name'), { key: 'ArrowRight' });
    expect(window.localStorage.getItem('agentage:table-widths:t1')).toBe('{"name":130}');
    unmount();
    grid({ storageKey: 't1' });
    expect(handle('Name').getAttribute('aria-valuenow')).toBe('130');
  });

  it('survives broken storage', () => {
    window.localStorage.setItem('agentage:table-widths:bad', '{nope');
    grid({ storageKey: 'bad' });
    expect(handle('Name').getAttribute('aria-valuenow')).toBe('120');
  });
});

describe('Table size', () => {
  it('sm makes the rows dense: 26 px at 12 px', () => {
    render(
      <Table size="sm">
        <TableBody>
          <TableRow>
            <TableCell>memory</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const cls = screen.getByRole('table').className;
    expect(cls).toContain('[&_:is(td,th)]:h-[26px]');
    expect(cls).toContain('[&_:is(td,th)]:text-xs');
  });
});

describe('TableCell wrap', () => {
  const cell = (wrap?: boolean) => {
    const { unmount } = render(
      <Table size="sm">
        <TableBody>
          <TableRow>
            <TableCell wrap={wrap}>A long description</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const cls = screen.getByRole('cell').className.split(' ');
    unmount();
    return cls;
  };

  it('pads and wraps the text only with wrap', () => {
    expect(cell()).toContain('py-0');
    expect(cell()).not.toContain('whitespace-normal');
    expect(cell(true)).toEqual(expect.arrayContaining(['py-1.5', 'whitespace-normal']));
    expect(cell(true)).not.toContain('py-0');
  });
});
