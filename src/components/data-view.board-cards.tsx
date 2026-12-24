'use client';

import type * as React from 'react';
import { cn } from '../lib/utils';
import type { laneRows, placeCards } from './data-view.board-place';
import type { BoardViewProps } from './data-view.board.types';

const EST = 98;

type Placement<T> = ReturnType<typeof placeCards<T>>;

interface CardsProps<T> extends Pick<Placement<T>, 'at' | 'copies'> {
  board: BoardViewProps<T>;
  placed: ReturnType<typeof laneRows>;
  inset: number;
  shut: (column: string) => boolean;
  label: (column: string) => string;
  itemProps: (pid: string) => React.HTMLAttributes<HTMLDivElement>;
  hintId: string;
}

/** DOM order is lane, column, position, so Tab follows the board, not the data. */
export const BoardCards = <T,>({
  board: p,
  placed,
  inset,
  shut,
  label,
  itemProps,
  hintId,
  at,
  copies,
}: CardsProps<T>) =>
  placed
    .flatMap(({ lane: l }) => p.columns.flatMap((c) => at(c.key, l.key)))
    .map((item) => {
      const { pid, row, col: c, lane: l } = item;
      const ci = p.columns.findIndex((x) => x.key === c);
      const lane = placed.find((x) => x.lane.key === l);
      const peers = at(c, l);
      const index = peers.indexOf(item);
      if (ci < 0 || !lane) return null;
      const named = typeof lane.lane.label === 'string' && lane.lane.label;
      const where =
        named && (copies.get(p.getRowId(row)) ?? 0) > 1
          ? `${label(c)}, ${lane.lane.label}`
          : label(c);
      return (
        <div
          key={pid}
          {...itemProps(pid)}
          role="group"
          aria-label={`${where}, ${String(index + 1)} of ${String(peers.length)}`}
          aria-describedby={p.onMove ? hintId : undefined}
          className={cn(
            'relative z-10 mx-1.5 mb-1.5 min-w-0 self-start data-[dragging]:opacity-40',
            shut(c) && 'hidden'
          )}
          // A first guess for the server render; useCellStack sets the measured margin.
          style={{ gridColumn: ci + 1, gridRow: lane.start, marginTop: inset + index * EST }}
          data-stack-cell={JSON.stringify([c, l])}
          data-slot="board-card"
        >
          {p.renderCard(row)}
        </div>
      );
    });
