'use client';

import * as React from 'react';
import { cn } from '../lib/utils';

export const DEFAULT_MIN_WIDTH = 48;
const KEY_STEP = 10;
const KEY_STEP_LARGE = 40;
const STORE_PREFIX = 'agentage:table-widths:';

export type ColumnWidths = Record<string, number>;

export interface TableResize {
  widths: ColumnWidths;
  setWidth: (key: string, width: number) => void;
  reset: (key: string) => void;
}

export const TableResizeContext = React.createContext<TableResize | null>(null);

const read = (storageKey: string): ColumnWidths => {
  try {
    const raw = window.localStorage.getItem(STORE_PREFIX + storageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(([, v]) => typeof v === 'number' && Number.isFinite(v))
    ) as ColumnWidths;
  } catch {
    return {};
  }
};

const write = (storageKey: string, widths: ColumnWidths): void => {
  try {
    window.localStorage.setItem(STORE_PREFIX + storageKey, JSON.stringify(widths));
  } catch {
    // storage unavailable or full: widths stay in memory only
  }
};

export const useTableResize = (
  enabled: boolean,
  storageKey?: string,
  onColumnResize?: (key: string, width: number | null) => void
): TableResize | null => {
  const [widths, setWidths] = React.useState<ColumnWidths>({});
  const latest = React.useRef(widths);
  const notify = React.useRef(onColumnResize);
  React.useEffect(() => {
    notify.current = onColumnResize;
  });

  React.useEffect(() => {
    if (!enabled || !storageKey) return;
    latest.current = read(storageKey);
    setWidths(latest.current);
  }, [enabled, storageKey]);

  const commit = React.useCallback(
    (next: ColumnWidths) => {
      latest.current = next;
      setWidths(next);
      if (storageKey) write(storageKey, next);
    },
    [storageKey]
  );

  return React.useMemo(
    () =>
      enabled
        ? {
            widths,
            setWidth: (key, width) => {
              commit({ ...latest.current, [key]: width });
              notify.current?.(key, width);
            },
            reset: (key) => {
              const { [key]: _removed, ...rest } = latest.current;
              commit(rest);
              notify.current?.(key, null);
            },
          }
        : null,
    [enabled, widths, commit]
  );
};

export interface ColumnResizeHandleProps {
  cell: React.RefObject<HTMLTableCellElement | null>;
  columnKey: string;
  label: string;
  minWidth: number;
  defaultWidth?: number;
  resize: TableResize;
}

export const ColumnResizeHandle = ({
  cell,
  columnKey,
  label,
  minWidth,
  defaultWidth,
  resize,
}: ColumnResizeHandleProps): React.JSX.Element => {
  const [dragging, setDragging] = React.useState(false);
  const drag = React.useRef<{ x: number; width: number } | null>(null);
  const measured = (): number => cell.current?.getBoundingClientRect().width ?? minWidth;
  const current = Math.round(resize.widths[columnKey] ?? defaultWidth ?? measured());
  const apply = (width: number): void => resize.setWidth(columnKey, Math.max(minWidth, width));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, width: measured() };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (drag.current) apply(drag.current.width + e.clientX - drag.current.x);
  };
  const onPointerEnd = (): void => {
    drag.current = null;
    setDragging(false);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    const step = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    if (e.key === 'ArrowLeft') apply(current - step);
    else if (e.key === 'ArrowRight') apply(current + step);
    else if (e.key === 'Enter') resize.reset(columnKey);
    else return;
    e.preventDefault();
  };

  return (
    // The WAI window splitter pattern requires a focusable separator with key handling.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${label} column`}
      aria-valuenow={current}
      aria-valuemin={minWidth}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="table-resize-handle"
      data-dragging={dragging || undefined}
      className={cn(
        'group absolute inset-y-0 right-0 flex w-2 translate-x-1/2 cursor-col-resize touch-none select-none justify-center focus-ring',
        'z-10 outline-none'
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onDoubleClick={() => resize.reset(columnKey)}
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-full w-px bg-border transition-colors duration-fast group-hover:bg-primary group-focus-visible:bg-primary',
          dragging && 'bg-primary'
        )}
      />
    </div>
  );
};
