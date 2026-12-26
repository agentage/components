'use client';

import type * as React from 'react';
import { type SortDirection } from '../lib/table-sort';
import { cn } from '../lib/utils';
import type { DataTableDensity } from './data-table.group';
import { dataTableHeadVariants } from './data-table.variants';
import { TableHead } from './table';

export const SortIndicator = ({
  direction,
}: {
  direction?: SortDirection | null;
}): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn('shrink-0', !direction && 'opacity-40')}
    data-slot="data-table-sort-indicator"
  >
    {direction !== 'desc' && <path d="m6 15 6-6 6 6" />}
    {direction !== 'asc' && <path d="m6 9 6 6 6-6" />}
  </svg>
);

export interface DataTableHeadCellProps {
  align?: 'left' | 'center' | 'right';
  density?: DataTableDensity;
  sticky?: boolean;
  /** Column key, used by `hideBelow` container queries. */
  col?: string;
  sortable?: boolean;
  direction?: SortDirection | null;
  onSort?: () => void;
  width?: number | string;
  className?: string;
  children?: React.ReactNode;
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

export const DataTableHeadCell = ({
  align,
  density,
  sticky,
  sortable = false,
  direction,
  onSort,
  width,
  col,
  className,
  children,
}: DataTableHeadCellProps): React.JSX.Element => (
  <TableHead
    sticky={sticky}
    data-col={col}
    aria-sort={sortable ? (direction ? ARIA_SORT[direction] : 'none') : undefined}
    style={width === undefined ? undefined : { width }}
    className={cn(dataTableHeadVariants({ density, align }), className)}
    data-slot="data-table-head"
  >
    {sortable ? (
      <button
        type="button"
        onClick={onSort}
        className={cn(
          'inline-flex items-center gap-1 rounded-sm transition-colors duration-fast hover:text-foreground focus-ring',
          direction && 'text-foreground'
        )}
        data-slot="data-table-sort-button"
      >
        {children}
        <SortIndicator direction={direction} />
      </button>
    ) : (
      children
    )}
  </TableHead>
);

const INNER_CONTROL =
  'a,button,input,select,textarea,label,[role=switch],[tabindex],[data-slot="data-table-actions"]';

/**
 * The gestures `click()` cannot carry: a modifier key or the middle button, which open a link in
 * a new tab.
 */
const opensInNewTab = (event: React.MouseEvent<HTMLTableRowElement>): boolean =>
  event.button === 1 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

/**
 * Opens a row from a click anywhere on it. A control inside the row keeps its own click, a menu
 * in a portal sends its React events to the row (its target lies outside the row), and a click
 * that ends a text selection of the row does not open. The click made here comes back with the
 * activator as its target, a control inside the row, so it stops there. The activator takes the
 * focus as it would from a click on itself, so Up and Down continue from the clicked row. A link
 * row goes to a new tab from a modified click or a middle click, which `click()` cannot carry.
 */
export const openRowOnClick = (event: React.MouseEvent<HTMLTableRowElement>): void => {
  if (event.defaultPrevented) return;
  const row = event.currentTarget;
  const target = event.target;
  if (!(target instanceof Element) || !row.contains(target)) return;
  const control = target.closest(INNER_CONTROL);
  if (control && row.contains(control)) return;
  const selection = window.getSelection();
  const anchor = selection?.anchorNode;
  if (selection && !selection.isCollapsed && anchor && row.contains(anchor)) return;
  const activator = row.querySelector<HTMLElement>('[data-slot="data-table-activator"]');
  if (!activator) return;
  if (activator instanceof HTMLAnchorElement && opensInNewTab(event)) {
    window.open(activator.href, '_blank', 'noopener');
    return;
  }
  // A middle or right click never opens the row in place.
  if (event.button !== 0) return;
  activator.focus({ preventScroll: true });
  activator.click();
};

export interface RowActivatorProps {
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

/**
 * Button or link in the first cell: the one control for the keyboard and a screen reader. It does
 * not stretch over the row, so the text of the other cells can be selected; a click anywhere on
 * the row opens it through `openRowOnClick`.
 */
export const RowActivator = ({ href, onClick, children }: RowActivatorProps): React.JSX.Element =>
  href === undefined ? (
    <button
      type="button"
      onClick={onClick}
      className="focus-ring min-w-0 text-left"
      data-slot="data-table-activator"
    >
      {children}
    </button>
  ) : (
    <a
      href={href}
      onClick={onClick}
      className="focus-ring block min-w-0"
      data-slot="data-table-activator"
    >
      {children}
    </a>
  );
