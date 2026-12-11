'use client';

import * as React from 'react';
import { useControlled } from '../lib/use-controlled';
import { cn } from '../lib/utils';
import { treeKeyMove, visibleRows, type TreeViewItem, type TreeViewRow } from './tree-view.model';
import { TreeRow, type TreeItemState } from './tree-view.row';
import { treeViewVariants } from './tree-view.variants';

export type { TreeViewItem } from './tree-view.model';
export type { TreeItemState } from './tree-view.row';

export interface TreeViewProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue'
> {
  items: TreeViewItem[];
  /** The selected leaf id. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string, item: TreeViewItem) => void;
  /** The item whose page is shown: aria-current="page" and the selected look. */
  current?: string;
  /** Ids of the expanded branches. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** md 30 px rows (default), sm 26 px. */
  size?: 'sm' | 'md';
  /** Replaces the label text of each row. */
  renderItem?: (item: TreeViewItem, state: TreeItemState) => React.ReactNode;
}

const NONE: string[] = [];

const useTreeState = (p: TreeViewProps) => {
  const [value, setValue] = useControlled(p.value, p.defaultValue ?? null);
  const [open, setOpen] = useControlled(p.expanded, p.defaultExpanded ?? NONE, p.onExpandedChange);
  const set = React.useMemo(() => new Set(open), [open]);
  const toggle = (id: string, to?: boolean): void =>
    setOpen((prev) => {
      const on = to ?? !prev.includes(id);
      return on ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id);
    });
  return { value, setValue, set, toggle };
};

/** A data-driven tree (WAI-ARIA tree view): one Tab stop, arrows, Home, End, type-ahead. */
export const TreeView = React.forwardRef<HTMLDivElement, TreeViewProps>((props, ref) => {
  const { items, size = 'md', renderItem, current, className, onKeyDown } = props;
  const { value, setValue, set, toggle } = useTreeState(props);
  const rows = visibleRows(items, set);
  const [focus, setFocus] = React.useState<string | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => box.current as HTMLDivElement);
  const stopId = [focus, value, current].find((id) => rows.some((r) => r.item.id === id));
  const at = Math.max(
    0,
    rows.findIndex((r) => r.item.id === (stopId ?? rows[0]?.item.id))
  );

  const activate = (row: TreeViewRow): void => {
    if (row.branch) toggle(row.item.id);
    else {
      setValue(row.item.id);
      props.onValueChange?.(row.item.id, row.item);
    }
  };
  const moveTo = (id: string): void => {
    setFocus(id);
    box.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  };
  const keys = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(e);
    const move =
      e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey
        ? null
        : treeKeyMove(e.key, at, rows, set);
    if (!move) return;
    e.preventDefault();
    if ('focus' in move) moveTo(move.focus);
    else if ('expand' in move) toggle(move.expand, move.open);
    else activate(move.activate);
  };
  return (
    <div
      ref={box}
      role="tree"
      tabIndex={-1}
      {...domProps(props)}
      className={cn(treeViewVariants(), className)}
      onKeyDown={keys}
      data-slot="tree-view"
    >
      {rows.map((row, i) => (
        <TreeRow
          key={row.item.id}
          row={row}
          size={size}
          tabStop={i === at}
          state={{
            level: row.level,
            expanded: row.branch && set.has(row.item.id),
            selected: row.item.id === value,
            current: row.item.id === current,
          }}
          render={renderItem}
          onFocus={() => setFocus(row.item.id)}
          onClick={() => activate(row)}
        />
      ))}
    </div>
  );
});
TreeView.displayName = 'TreeView';

const domProps = ({
  items: _i,
  value: _v,
  defaultValue: _dv,
  onValueChange: _ov,
  current: _c,
  expanded: _e,
  defaultExpanded: _de,
  onExpandedChange: _oe,
  size: _s,
  renderItem: _r,
  className: _cn,
  onKeyDown: _k,
  ...rest
}: TreeViewProps): React.HTMLAttributes<HTMLDivElement> => rest;
