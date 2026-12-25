import * as React from 'react';
import { cn } from '../lib/utils';

const TABLE_CELL_BASE = 'h-9 px-3 py-0 align-middle [&:has([role=checkbox])]:pr-0';

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** For text on more than one line: it wraps and keeps space from the row rules. */
  wrap?: boolean;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, wrap = false, ...props }, ref) => (
    <td
      ref={ref}
      className={cn(TABLE_CELL_BASE, wrap && 'py-1.5 whitespace-normal break-words', className)}
      data-slot="table-cell"
      {...props}
    />
  )
);
TableCell.displayName = 'TableCell';
