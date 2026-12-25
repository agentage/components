import { cn } from '../lib/utils';

// 32 px header (12 px regular muted), 36 px rows at 13 px.
export const TABLE_HEAD_BASE =
  'h-8 bg-background px-3 text-left align-middle text-xs font-normal text-muted-foreground whitespace-nowrap [&:has([role=checkbox])]:pr-0';

export const TABLE_CELL_BASE = 'h-9 px-3 py-0 align-middle [&:has([role=checkbox])]:pr-0';

export const TABLE_ROW_BASE = cn(
  'border-b border-border transition-colors duration-fast hover:bg-accent data-[state=selected]:bg-accent',
  'hover:on-accent',
  'data-[state=selected]:on-accent'
);
