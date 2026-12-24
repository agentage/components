'use client';

import { hideBelowClass } from './data-table.hide';
import { cn } from '../lib/utils';
import type { DataTableGroupSlice } from './data-table.group';
import { groupCellTone } from './data-table.group-head';
import type { DataTableColumn } from './data-table';

const SUMMARY_CELL =
  'sticky z-20 whitespace-nowrap border-b border-border bg-card px-3 text-xs font-medium text-muted-foreground';

/** The name cell spans the always-visible columns before the first summary; later ones get cells. */
export const groupParts = <T,>(
  columns: DataTableColumn<T>[],
  group: DataTableGroupSlice<T>,
  multi: boolean,
  columnCount: number,
  size: 'sm' | 'md' = 'sm'
) => {
  const at = columns.findIndex((c, i) => i > 0 && c.groupCell);
  const first = columns[0]?.groupCell?.(group.rows, group);
  if (at < 0) return { summary: first };
  // A column hidden by a container query takes no grid slot, so a span over it would shift cells.
  const stable = columns.findIndex((c, i) => i > 0 && c.hideBelow !== undefined);
  const run = Math.min(at, stable < 0 ? at : stable);
  const rest = columns.slice(run);
  const lead = (multi ? 1 : 0) + run;
  const tail = columnCount - lead - rest.length;
  const align = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;
  return {
    summary: first,
    span: lead,
    trailing: (
      <>
        {rest.map((c) => (
          <td
            key={c.key}
            className={cn(
              SUMMARY_CELL,
              size === 'md' ? 'h-11' : 'h-8',
              groupCellTone(size),
              align[c.align ?? 'left'],
              hideBelowClass(c.hideBelow)
            )}
            style={{ top: 'var(--dt-head, 0px)' }}
            data-slot="data-table-group-cell"
            data-col={c.key}
          >
            {columns.indexOf(c) >= at ? c.groupCell?.(group.rows, group) : null}
          </td>
        ))}
        {tail > 0 && (
          <td
            className={cn(SUMMARY_CELL, size === 'md' ? 'h-11' : 'h-8', groupCellTone(size))}
            colSpan={tail}
            style={{ top: 'var(--dt-head, 0px)' }}
            aria-hidden="true"
          />
        )}
      </>
    ),
  };
};
