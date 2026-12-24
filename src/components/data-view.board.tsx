'use client';

import * as React from 'react';
import { useDragReorder, type DragGroup, type DragMove } from '../lib/use-drag-reorder';
import { useCellStack } from '../lib/use-cell-stack';
import { useFlip } from '../lib/use-flip';
import { useKeepFocus } from '../lib/use-keep-focus';
import { BoardColumnHead } from './data-view.board-head';
import { BoardCards } from './data-view.board-cards';
import { laneRows, placeCards } from './data-view.board-place';
import type { BoardMove, BoardViewProps } from './data-view.board.types';

export type { BoardGroup, BoardMove, BoardViewProps } from './data-view.board.types';

const COL = 280;
const STRIP = 40;
const GAP = 8;
const INSET = 6;
const HINT = 'Alt with an arrow key moves the card.';

/**
 * Columns by the Group by field; every card is a child of one grid, so a move between
 * columns only changes its grid cell and the card keeps its DOM node. Cards of a cell share it
 * and stack by their top margin.
 */
export const BoardView = <T,>(p: BoardViewProps<T>) => {
  const root = React.useRef<HTMLDivElement>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const hintId = `${React.useId()}-hint`;
  // Empty columns fold by default; opening one is local, so a drop into it never folds it.
  const [opened, setOpened] = React.useState<string[]>([]);
  const { lanes, byPid, copies, at } = placeCards(p);
  const count = (c: string) => lanes.reduce((n, l) => n + at(c, l.key).length, 0);
  const folds = (c: string) => !p.showEmpty && count(c) === 0;
  const shut = (c: string) => (folds(c) ? !opened.includes(c) : p.collapsed.includes(c));
  const layout = (): DragGroup[] =>
    lanes.flatMap((l) =>
      p.columns.map((c) => ({
        key: c.key,
        row: l.key || undefined,
        ids: at(c.key, l.key).map((x) => x.pid),
      }))
    );
  const label = (key: string) => {
    const c = p.columns.find((x) => x.key === key);
    return typeof c?.label === 'string' ? c.label : key;
  };
  const translate = (m: DragMove): BoardMove => {
    const from = byPid.get(m.id);
    if (!from || (copies.get(p.getRowId(from.row)) ?? 0) < 2) return m;
    return { ...m, id: p.getRowId(from.row), fromGroup: from.col, fromRow: from.lane || undefined };
  };
  const drag = useDragReorder({
    rootRef: root,
    scrollRef: scroller,
    layout,
    onMove: p.onMove && ((m) => p.onMove?.(translate(m))),
    describe: (m, total) =>
      `Moved to ${label(m.toGroup)}, position ${String(m.toIndex + 1)} of ${String(total)}`,
  });
  // Before useFlip: FLIP must read the stacked places.
  useCellStack(root, GAP, INSET);
  useKeepFocus(root);
  const order = [...byPid.values()].map((x) => `${x.pid}:${x.col}:${x.lane}`).join('|');
  const shape = p.columns.map((c) => (shut(c.key) ? '0' : '1')).join('');
  useFlip(root, '[data-drag-id]', 'data-drag-id', 180, `${order}#${shape}`);

  const placed = laneRows(lanes);
  const flip = (list: string[], c: string) =>
    list.includes(c) ? list.filter((x) => x !== c) : [...list, c];
  const toggle = (c: string) =>
    folds(c) ? setOpened((o) => flip(o, c)) : p.onCollapsedChange(flip(p.collapsed, c));
  const last = placed[placed.length - 1];
  const rowEnd = last ? last.start + 1 : 2;

  return (
    <div ref={scroller} className="h-full overflow-auto p-4" data-slot="data-view-board">
      <div
        ref={root}
        className="relative grid w-max auto-rows-min gap-x-2 gap-y-2"
        style={{
          gridTemplateColumns: p.columns
            .map((c) => `${String(shut(c.key) ? STRIP : COL)}px`)
            .join(' '),
        }}
      >
        {p.columns.map((c, ci) => (
          <BoardColumnHead
            key={c.key}
            column={c}
            index={ci}
            count={count(c.key)}
            collapsed={shut(c.key)}
            rowEnd={rowEnd}
            onToggle={() => toggle(c.key)}
            onAdd={p.onAdd}
          />
        ))}
        {placed.map(({ lane, head, start }) => (
          <React.Fragment key={`lane:${lane.key}`}>
            {head !== null && (
              <div
                className="sticky left-0 flex h-8 w-max items-center gap-2 pt-2 text-ui font-semibold"
                style={{ gridColumn: '1 / -1', gridRow: head }}
                data-slot="board-lane"
              >
                {lane.icon}
                {lane.label}
                <span className="text-xs font-normal tabular-nums text-muted-foreground">
                  {p.columns.reduce((n, c) => n + at(c.key, lane.key).length, 0)}
                </span>
              </div>
            )}
            {p.columns.map((c, ci) => (
              <div
                key={c.key}
                className="rounded-lg bg-muted/40"
                style={{ gridColumn: ci + 1, gridRow: start }}
                data-drop-group={c.key}
                data-drop-row={lane.key}
                aria-hidden="true"
              />
            ))}
          </React.Fragment>
        ))}
        <BoardCards
          board={p}
          placed={placed}
          inset={INSET}
          shut={shut}
          label={label}
          itemProps={drag.itemProps}
          hintId={hintId}
          at={at}
          copies={copies}
        />
        {p.onMove && (
          <span id={hintId} hidden>
            {HINT}
          </span>
        )}
        {drag.target && (
          <div
            className="pointer-events-none absolute z-20 h-0.5 rounded-full bg-primary"
            style={drag.target.line}
            data-slot="board-drop-line"
          />
        )}
      </div>
    </div>
  );
};
