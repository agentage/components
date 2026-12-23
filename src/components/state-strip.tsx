import * as React from 'react';
import { cn } from '../lib/utils';

export type StripState = 'ok' | 'degraded' | 'down' | 'none';

export interface StateStripProps extends React.HTMLAttributes<HTMLDivElement> {
  /** One state for each period, the oldest first; an empty list is "no data yet". */
  states: StripState[];
  /** Names the strip and its time span for screen readers. Default `State`. */
  label?: string;
}

const CELL: Record<StripState, { cls: string; text: string }> = {
  ok: { cls: 'bg-success/55', text: 'ok' },
  degraded: { cls: 'bg-warning', text: 'degraded' },
  down: { cls: 'bg-destructive', text: 'down' },
  none: { cls: 'bg-border', text: 'without data' },
};

const summary = (states: StripState[]) => {
  if (states.every((s) => s === 'none')) return 'no data yet';
  const counts = (Object.keys(CELL) as StripState[]).map((key) => {
    const n = states.filter((s) => s === key).length;
    return n ? `${String(n)} ${CELL[key].text}` : null;
  });
  return `${counts.filter(Boolean).join(', ')} of ${String(states.length)} periods`;
};

/** A row of small cells, one for each period, coloured by its state. */
export const StateStrip = React.forwardRef<HTMLDivElement, StateStripProps>(
  ({ states, label = 'State', className, ...props }, ref) => (
    <div
      ref={ref}
      role="img"
      aria-label={`${label}: ${summary(states)}`}
      className={cn('flex h-[26px] min-w-0 gap-px', className)}
      data-slot="state-strip"
      {...props}
    >
      {(states.length ? states : (['none'] as const)).map((state, i) => (
        <span key={i} className={cn('flex-1 rounded-[1px]', CELL[state].cls)} data-state={state} />
      ))}
    </div>
  )
);
StateStrip.displayName = 'StateStrip';
