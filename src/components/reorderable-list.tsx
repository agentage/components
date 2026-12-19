'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { useDragReorder, type DragMove } from '../lib/use-drag-reorder';

export interface ReorderableListProps<T extends { id: string }> {
  items: T[];
  /** Content of one row; the grip handle is added beside it. */
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Called with all ids in the new order after a drag or an Alt + arrow move. */
  onReorder: (ids: string[]) => void;
  /** Accessible name of the list. */
  'aria-label': string;
  className?: string;
}

const GROUP = 'list';
const HINT = 'Drag the handle, or press Alt with the up or down arrow, to move the row.';

const GripIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="size-4"
  >
    {[5, 12, 19].flatMap((y) =>
      [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />)
    )}
  </svg>
);

const moved = (ids: string[], m: DragMove): string[] => {
  const rest = ids.filter((id) => id !== m.id);
  return [...rest.slice(0, m.toIndex), m.id, ...rest.slice(m.toIndex)];
};

/** Insertion line y, relative to the list: the top of the row it lands before, or the end. */
const lineTop = (root: HTMLElement, dragging: string | null, toIndex: number): number => {
  const rows = [...root.querySelectorAll<HTMLElement>(':scope > ul > [data-drag-id]')].filter(
    (r) => r.dataset.dragId !== dragging
  );
  const at = rows[toIndex];
  const edge = at ? at.getBoundingClientRect().top : rows.at(-1)?.getBoundingClientRect().bottom;
  return (
    (edge ?? root.getBoundingClientRect().top) - root.getBoundingClientRect().top + root.scrollTop
  );
};

/** A vertical list whose rows move by dragging the grip or by Alt + arrow keys; the caller owns the order. */
export const ReorderableList = <T extends { id: string }>({
  items,
  renderItem,
  onReorder,
  'aria-label': label,
  className,
}: ReorderableListProps<T>) => {
  const root = React.useRef<HTMLDivElement>(null);
  const hintId = React.useId();
  const ids = items.map((i) => i.id);
  const drag = useDragReorder({
    rootRef: root,
    layout: () => [{ key: GROUP, ids }],
    onMove: (m) => onReorder(moved(ids, m)),
    describe: (m, total) => `Moved to position ${String(m.toIndex + 1)} of ${String(total)}`,
  });
  const [top, setTop] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    const el = root.current;
    setTop(el && drag.target ? lineTop(el, drag.dragging, drag.target.toIndex) : null);
  }, [drag.target, drag.dragging]);
  // A nested list's events bubble to this row too; only a grip of this very row counts.
  const onGrip = (e: React.SyntheticEvent<HTMLElement>): boolean =>
    (e.target as HTMLElement).closest('[data-slot="reorderable-grip"]')?.closest('li') ===
    e.currentTarget;

  return (
    <div ref={root} className={cn('relative', className)} data-slot="reorderable-list">
      <ul
        aria-label={label}
        className="m-0 flex list-none flex-col p-0"
        data-drop-group={GROUP}
        data-drop-row=""
      >
        {items.map((item, index) => {
          const base = drag.itemProps(item.id);
          const props = {
            ...base,
            onPointerDown: (e: React.PointerEvent<HTMLElement>) =>
              onGrip(e) && base.onPointerDown(e),
            onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => onGrip(e) && base.onKeyDown(e),
          };
          return (
            <li
              key={item.id}
              {...props}
              className="group/row flex min-h-9 items-center gap-1 rounded-md px-1 hover:bg-muted/50 data-[dragging]:opacity-40"
              data-slot="reorderable-row"
            >
              <button
                type="button"
                data-card-activator
                data-slot="reorderable-grip"
                aria-label={`Move item ${String(index + 1)} of ${String(items.length)}`}
                aria-describedby={hintId}
                className="flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground opacity-0 focus-ring focus-visible:opacity-100 in-data-[slot=drag-ghost]:opacity-100 group-data-[dragging]/row:opacity-100 group-hover/row:opacity-100 group-focus-within/row:opacity-100"
              >
                <GripIcon />
              </button>
              <div className="min-w-0 flex-1 text-ui">{renderItem(item, index)}</div>
            </li>
          );
        })}
      </ul>
      {top !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-20 h-0.5 -translate-y-1/2 bg-primary"
          style={{ top }}
          data-slot="reorderable-drop-line"
        />
      )}
      <span id={hintId} hidden>
        {HINT}
      </span>
    </div>
  );
};
