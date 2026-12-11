import type * as React from 'react';

export interface TreeViewItem {
  id: string;
  label: string;
  /** Leading 16 px icon, for example a folder or a file glyph. */
  icon?: React.ReactNode;
  /** Quiet right-aligned number, for example the notes in a folder. */
  count?: React.ReactNode;
  /** Set (even empty) to make the item a branch that expands. */
  children?: TreeViewItem[];
}

export interface TreeViewRow {
  item: TreeViewItem;
  level: number;
  parent: string | null;
  branch: boolean;
  posinset: number;
  setsize: number;
}

/** The visible rows in order: each branch is followed by its rows while it is expanded. */
export const visibleRows = (
  items: TreeViewItem[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent: string | null = null
): TreeViewRow[] =>
  items.flatMap((item, i) => {
    const branch = item.children !== undefined;
    const row = { item, level, parent, branch, posinset: i + 1, setsize: items.length };
    const kids =
      branch && expanded.has(item.id)
        ? visibleRows(item.children ?? [], expanded, level + 1, item.id)
        : [];
    return [row, ...kids];
  });

export type TreeMove =
  { focus: string } | { expand: string; open: boolean } | { activate: TreeViewRow } | null;

const stepKeys: Record<string, (at: number, rows: TreeViewRow[]) => number> = {
  ArrowDown: (at, rows) => Math.min(at + 1, rows.length - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_at, rows) => rows.length - 1,
};

const typeAhead = (key: string, at: number, rows: TreeViewRow[]): TreeMove => {
  const k = key.toLowerCase();
  const order = [...rows.slice(at + 1), ...rows.slice(0, at + 1)];
  const hit = order.find((r) => r.item.label.toLowerCase().startsWith(k));
  return hit ? { focus: hit.item.id } : null;
};

/** What a key does on the focused row, per the WAI-ARIA tree view pattern. */
export const treeKeyMove = (
  key: string,
  at: number,
  rows: TreeViewRow[],
  expanded: ReadonlySet<string>
): TreeMove => {
  const row = rows[at];
  if (!row) return null;
  const step = stepKeys[key];
  if (step) return { focus: rows[step(at, rows)].item.id };
  const open = row.branch && expanded.has(row.item.id);
  if (key === 'ArrowRight') {
    if (!row.branch) return null;
    return open
      ? rows[at + 1]?.parent === row.item.id
        ? { focus: rows[at + 1].item.id }
        : null
      : { expand: row.item.id, open: true };
  }
  if (key === 'ArrowLeft') {
    if (open) return { expand: row.item.id, open: false };
    return row.parent ? { focus: row.parent } : null;
  }
  if (key === 'Enter' || key === ' ') return { activate: row };
  return key.length === 1 && key !== ' ' ? typeAhead(key, at, rows) : null;
};
