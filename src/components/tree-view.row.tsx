'use client';

import type * as React from 'react';
import { cn } from '../lib/utils';
import { DisclosureChevron } from './disclosure';
import type { TreeViewItem, TreeViewRow } from './tree-view.model';
import { treeCountVariants, treeIconVariants, treeRowVariants } from './tree-view.variants';

export interface TreeItemState {
  level: number;
  expanded: boolean;
  selected: boolean;
  current: boolean;
}

export interface TreeRowProps {
  row: TreeViewRow;
  state: TreeItemState;
  size: 'sm' | 'md';
  tabStop: boolean;
  onFocus: () => void;
  onClick: () => void;
  render?: (item: TreeViewItem, state: TreeItemState) => React.ReactNode;
}

// The chevron sits 6 px into the icon gap; a leaf keeps a 6 px spacer, as in the app shell.
const Lead = ({ row, expanded }: { row: TreeViewRow; expanded: boolean }) =>
  row.branch ? (
    <DisclosureChevron open={expanded} className="-mr-1.5 size-3.5 stroke-[1.75] text-current" />
  ) : (
    <span className="w-1.5 shrink-0" aria-hidden="true" />
  );

/** One treeitem: chevron or spacer, icon, label with ellipsis, trailing count. */
export const TreeRow = ({ row, state, size, tabStop, onFocus, onClick, render }: TreeRowProps) => (
  // Keys are handled once on the tree (roving focus); each row takes its own clicks.
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events
  <div
    role="treeitem"
    data-id={row.item.id}
    aria-level={row.level}
    aria-posinset={row.posinset}
    aria-setsize={row.setsize}
    aria-expanded={row.branch ? state.expanded : undefined}
    aria-selected={row.branch ? undefined : state.selected}
    aria-current={state.current ? 'page' : undefined}
    tabIndex={tabStop ? 0 : -1}
    className={cn(treeRowVariants({ size }))}
    style={{ paddingLeft: `calc(10px + ${row.level - 1} * var(--spacing-indent))` }}
    onFocus={onFocus}
    onClick={onClick}
    data-slot="tree-view-item"
  >
    <Lead row={row} expanded={state.expanded} />
    {row.item.icon != null && <span className={treeIconVariants()}>{row.item.icon}</span>}
    <span className="min-w-0 flex-1 truncate">
      {render ? render(row.item, state) : row.item.label}
    </span>
    {row.item.count != null && <span className={treeCountVariants()}>{row.item.count}</span>}
  </div>
);
