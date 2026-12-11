'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils';
import {
  ColumnResizeHandle,
  DEFAULT_MIN_WIDTH,
  TableResizeContext,
  useTableResize,
} from './table.resize';

// 32 px header (12 px regular muted), 36 px rows at 13 px.
const TABLE_HEAD_BASE =
  'h-8 bg-background px-3 text-left align-middle text-xs font-normal text-muted-foreground whitespace-nowrap [&:has([role=checkbox])]:pr-0';

const TABLE_CELL_BASE = 'h-9 px-3 py-0 align-middle [&:has([role=checkbox])]:pr-0';

const TABLE_ROW_BASE = cn(
  'border-b border-border transition-colors duration-fast hover:bg-accent data-[state=selected]:bg-accent',
  'hover:on-accent',
  'data-[state=selected]:on-accent'
);

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  /** Show a drag handle on each head cell that has a `columnKey`. */
  resizable?: boolean;
  /** Keep resized widths in localStorage under this name. */
  storageKey?: string;
  /** Called with the new width in px, or `null` after a reset. */
  onColumnResize?: (columnKey: string, width: number | null) => void;
  /** md (default): 32 px head, 36 px rows at 13 px; sm: dense 26 px rows at 12 px, 10 px cell inset. */
  size?: 'sm' | 'md';
}

const DENSE = '[&_:is(td,th)]:h-[26px] [&_:is(td,th)]:px-2.5 [&_:is(td,th)]:text-xs';

// Empty cva base keeps the pin classes ahead of TABLE_HEAD_BASE, so the merged string is unchanged.
export const tableHeadVariants = cva('', {
  variants: {
    sticky: {
      true: 'sticky top-0 z-10',
      false: '',
    },
  },
  defaultVariants: {
    sticky: true,
  },
});

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, resizable = false, storageKey, onColumnResize, size = 'md', ...props }, ref) => {
    const resize = useTableResize(resizable, storageKey, onColumnResize);
    return (
      <TableResizeContext.Provider value={resize}>
        <div className="relative w-full overflow-auto" data-slot="table-container">
          <table
            ref={ref}
            className={cn('w-full caption-bottom text-ui', size === 'sm' && DENSE, className)}
            data-slot="table"
            {...props}
          />
        </div>
      </TableResizeContext.Provider>
    );
  }
);
Table.displayName = 'Table';

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('[&_tr]:border-b', className)}
    data-slot="table-header"
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn('[&_tr:last-child]:border-0', className)}
    data-slot="table-body"
    {...props}
  />
));
TableBody.displayName = 'TableBody';

export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('bg-muted/50 border-t font-medium [&>tr]:last:border-b-0', className)}
    data-slot="table-footer"
    {...props}
  />
));
TableFooter.displayName = 'TableFooter';

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr ref={ref} className={cn(TABLE_ROW_BASE, className)} data-slot="table-row" {...props} />
));
TableRow.displayName = 'TableRow';

export interface TableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement>, VariantProps<typeof tableHeadVariants> {
  /** Pin the header cell while the table body scrolls. */
  sticky?: boolean;
  /** Stable id of the column; a resizable table needs it (a text child is the fallback). */
  columnKey?: string;
  /** Starting width in px of a resizable column. */
  defaultWidth?: number;
  /** Smallest width in px a resizable column can take (default 48). */
  minWidth?: number;
}

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  (
    { className, sticky = true, columnKey, defaultWidth, minWidth, style, children, ...props },
    ref
  ) => {
    const inner = React.useRef<HTMLTableCellElement | null>(null);
    const resize = React.useContext(TableResizeContext);
    const key = columnKey ?? (typeof children === 'string' ? children : undefined);
    const min = minWidth ?? DEFAULT_MIN_WIDTH;
    const width = resize && key ? (resize.widths[key] ?? defaultWidth) : undefined;
    const setRef = (node: HTMLTableCellElement | null): void => {
      inner.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };
    return (
      <th
        ref={setRef}
        scope="col"
        className={cn(
          tableHeadVariants({ sticky }),
          TABLE_HEAD_BASE,
          resize && key && !sticky && 'relative',
          className
        )}
        style={width === undefined ? style : { width, ...style }}
        data-slot="table-head"
        {...props}
      >
        {children}
        {resize && key && (
          <ColumnResizeHandle
            cell={inner}
            columnKey={key}
            label={typeof children === 'string' ? children : key}
            minWidth={min}
            defaultWidth={defaultWidth}
            resize={resize}
          />
        )}
      </th>
    );
  }
);
TableHead.displayName = 'TableHead';

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td ref={ref} className={cn(TABLE_CELL_BASE, className)} data-slot="table-cell" {...props} />
));
TableCell.displayName = 'TableCell';

export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn('mt-3 text-xs text-muted-foreground', className)}
    data-slot="table-caption"
    {...props}
  />
));
TableCaption.displayName = 'TableCaption';
