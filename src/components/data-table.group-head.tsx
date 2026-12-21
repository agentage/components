'use client';

import type * as React from 'react';
import { cn } from '../lib/utils';
import { GroupHeader } from './group-header';

export interface GroupHeadRowProps {
  groupKey: string;
  columnCount: number;
  expanded: boolean;
  count: number;
  onToggle: () => void;
  /** Leading 14 px glyph of the group value, for example a StatusGlyph. */
  icon?: React.ReactNode;
  /** Shows a 24 px "+" at the right of the header. */
  onAdd?: () => void;
  addLabel?: string;
  /** Right-aligned content of the name cell. */
  summary?: React.ReactNode;
  /** Columns the name cell spans; default all. */
  span?: number;
  size?: 'sm' | 'md';
  /** Cells after the name cell, one per column from the first hideable one on. */
  trailing?: React.ReactNode;
  children?: React.ReactNode;
}

const PlusIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="size-3.5 fill-none stroke-current stroke-2"
    aria-hidden="true"
  >
    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
  </svg>
);

const OWN_CONTROL =
  '[data-slot="group-header-toggle"], a, button, input, select, textarea, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [role="menuitem"]';

// Opaque, as the cells are sticky: a warm band darker than the card keeps muted text AA.
const BAND = 'bg-[color-mix(in_oklch,var(--color-primary)_7%,var(--color-background))]';

/** Classes of every cell of a group row: one hover for the whole row, a tinted band at `md`. */
export const groupCellTone = (size?: 'sm' | 'md'): string =>
  cn(size === 'md' && BAND, 'group-hover/group-row:bg-accent');

/** A click on plain row space toggles; the toggle button and any control inside the row do not. */
export const toggleOnRowClick = (e: React.MouseEvent<HTMLElement>, onToggle: () => void): void => {
  const target = e.target as Element;
  if (!e.currentTarget.contains(target) || target.closest(OWN_CONTROL)) return;
  onToggle();
};

/** Sticky group header row: a GroupHeader across every column, optional add button. */
export const GroupHeadRow = ({
  groupKey,
  columnCount,
  expanded,
  count,
  onToggle,
  icon,
  onAdd,
  addLabel = 'Add',
  summary,
  span,
  size,
  trailing,
  children,
}: GroupHeadRowProps): React.JSX.Element => (
  <tr
    data-slot="data-table-group"
    data-group={groupKey}
    className="group/group-row cursor-pointer"
    onClick={(e) => toggleOnRowClick(e, onToggle)}
  >
    <th
      colSpan={span ?? columnCount}
      scope="colgroup"
      className="sticky z-20 p-0 text-left font-semibold"
      style={{ top: 'var(--dt-head, 0px)' }}
    >
      <GroupHeader
        label={children}
        icon={icon}
        count={count}
        summary={summary}
        className={cn(size === 'md' && 'h-11', groupCellTone(size))}
        open={expanded}
        onOpenChange={onToggle}
        actions={
          onAdd && (
            <button
              type="button"
              aria-label={addLabel}
              title={addLabel}
              onClick={onAdd}
              className="grid size-6 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground focus-ring"
              data-slot="data-table-group-add"
            >
              <PlusIcon />
            </button>
          )
        }
      />
    </th>
    {trailing}
  </tr>
);
