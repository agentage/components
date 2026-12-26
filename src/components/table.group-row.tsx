'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { GroupHeader } from './group-header';

export interface TableGroupRowProps extends Omit<
  React.HTMLAttributes<HTMLTableRowElement>,
  'title'
> {
  label: React.ReactNode;
  /** Quiet number after the label. */
  count?: React.ReactNode;
  /** Muted note at the right end. */
  summary?: React.ReactNode;
  /** Number of columns of the table. */
  colSpan: number;
}

/** A group header row inside a Table body: label, count and an end note across every column. */
export const TableGroupRow = React.forwardRef<HTMLTableRowElement, TableGroupRowProps>(
  ({ label, count, summary, colSpan, className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn('border-b border-border', className)}
      data-slot="table-group-row"
      {...props}
    >
      {/* max-w-0 lets a long note truncate; px-0! beats the cell inset of a dense Table. */}
      <th scope="colgroup" colSpan={colSpan} className="max-w-0 p-0 px-0! text-left">
        <GroupHeader label={label} count={count} summary={summary} className="border-b-0" />
      </th>
    </tr>
  )
);
TableGroupRow.displayName = 'TableGroupRow';
