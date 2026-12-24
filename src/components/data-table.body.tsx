'use client';

import type * as React from 'react';
import { BodyRow, type BodyOptions } from './data-table.body-row';
import { groupParts } from './data-table.group-parts';
import { type DataTableGroupSlice } from './data-table.group';
import { GroupHeadRow } from './data-table.group-head';

export type { BodyOptions };

export interface GroupedBodyProps<T> extends BodyOptions<T> {
  /** `null` renders the rows without group headers. */
  groups: DataTableGroupSlice<T>[] | null;
  rows: T[];
  collapsed: string[];
  onToggleGroup: (key: string) => void;
  columnCount: number;
  groupIcon?: (key: string) => React.ReactNode;
  groupSize?: 'sm' | 'md';
  onAddToGroup?: (key: string) => void;
  addToGroupLabel?: (label: string) => string;
}

/**
 * One flat list of sibling rows with group headers between them: a regroup or a sort moves the
 * existing row nodes instead of re-creating them.
 */
export const DataTableRows = <T,>({
  groups,
  rows,
  collapsed,
  onToggleGroup,
  columnCount,
  groupIcon,
  groupSize,
  onAddToGroup,
  addToGroupLabel,
  ...o
}: GroupedBodyProps<T>): React.JSX.Element[] => {
  const keyOf = (row: T, index: number) => (o.rowKey ? o.rowKey(row, index) : String(index));
  const bodyRow = (row: T, i: number, shut: boolean) => {
    const id = keyOf(row, i);
    return <BodyRow key={id} row={row} rowId={id} shut={shut} {...o} />;
  };
  if (!groups) return rows.map((row, i) => bodyRow(row, i, false));
  let index = 0;
  return groups.flatMap((group) => {
    const shut = collapsed.includes(group.key);
    const parts = groupParts(
      o.columns,
      group,
      o.selection?.mode === 'multi',
      columnCount,
      groupSize
    );
    const text = typeof group.label === 'string' ? group.label : group.key;
    const head = (
      <GroupHeadRow
        key={`group:${group.key}`}
        groupKey={group.key}
        columnCount={columnCount}
        expanded={!shut}
        count={group.rows.length}
        icon={groupIcon?.(group.key)}
        size={groupSize}
        onToggle={() => onToggleGroup(group.key)}
        onAdd={onAddToGroup ? () => onAddToGroup(group.key) : undefined}
        addLabel={addToGroupLabel ? addToGroupLabel(text) : `Add to ${text}`}
        {...parts}
      >
        {group.label}
      </GroupHeadRow>
    );
    return [head, ...group.rows.map((row) => bodyRow(row, index++, shut))];
  });
};
