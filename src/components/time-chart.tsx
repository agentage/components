'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { useControlled } from '../lib/use-controlled';
import { TimeChartPlot } from './time-chart.plot';
import {
  CHART_TONES,
  nearest,
  timeText,
  valueFormat,
  type TimeRange,
  type TimeSeries,
} from './time-chart.model';

export type { TimePoint, TimeRange, TimeSeries } from './time-chart.model';

export interface TimeChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  series: TimeSeries[];
  /** The time window and the sample step, in ms. */
  range: TimeRange;
  title: string;
  /** The top of the value axis and the unit after a value. Default `{ max: 100, unit: '%' }`. */
  scale?: { max?: number; unit?: string };
  /** A dashed destructive line at this value, named in the title; off the scale it has no line. */
  limit?: number;
  /** The time under the cursor; pass it with `onCursorChange` to move several charts together. */
  cursor?: number | null;
  onCursorChange?: (time: number | null) => void;
  /** Time text for the readout and the ticks; the default is hours and minutes, with days past a day. */
  formatTime?: (time: number, tick: boolean) => string;
  /** Plot height in px. Default 176. */
  height?: number;
  /** Shown in place of the plot when no series has a sample. */
  empty?: React.ReactNode;
}

const READ = 'text-right text-xs text-muted-foreground tabular-nums';

const useWidth = (ref: React.RefObject<HTMLDivElement | null>, fallback: number) => {
  const [width, setWidth] = React.useState(fallback);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const read = () => el.clientWidth && setWidth(el.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
};

/** Series over time in plain SVG, with a limit line and a cursor that can be shared. */
export const TimeChart = React.forwardRef<HTMLDivElement, TimeChartProps>((props, ref) => {
  const { series, range, title, scale, limit, cursor: cursorProp, onCursorChange, ...more } = props;
  const { formatTime, height = 176, empty, className, ...rest } = more;
  const [shared, setCursor] = useControlled<number | null>(cursorProp, null, onCursorChange);
  const inRange = (t: number | null) => t !== null && t >= range.from && t <= range.to;
  const cursor = inRange(shared) ? shared : null;
  const box = React.useRef<HTMLDivElement>(null);
  const width = useWidth(box, 320);
  const max = scale?.max ?? 100;
  const unit = scale?.unit ?? '%';
  const num = valueFormat(max);
  const onScale = limit !== undefined && limit >= 0 && limit <= max;
  const tones = series
    .map((s, i) => ({ s, tone: CHART_TONES[i % CHART_TONES.length]! }))
    .map(({ s, tone }) => ({ s: { ...s, points: s.points.filter((p) => inRange(p.t)) }, tone }))
    .filter(({ s }) => s.points.some((p) => p.v !== null));
  const ends = tones.map(({ s }) => s.points.findLast((p) => p.v !== null)!.t);
  const at = cursor ?? (ends.length ? Math.max(...ends) : null);
  const time = (t: number, tick = false) => formatTime?.(t, tick) ?? timeText(t, range, tick);
  const value = (s: TimeSeries) => {
    const p = at === null ? null : nearest(s.points, at, range.step);
    return p?.v == null ? '-' : `${num(p.v)} ${unit}`;
  };
  return (
    <div
      ref={ref}
      className={cn(
        'min-w-0 rounded-row border border-border bg-card px-3 pt-2.5 pb-1.5',
        className
      )}
      data-slot="time-chart"
      {...rest}
    >
      <div className="flex min-h-[2.6em] flex-wrap justify-between gap-x-3 gap-y-1">
        <span className="text-ui font-semibold">
          {title}
          {limit !== undefined && (
            <span className="ml-1.5 text-xs font-normal text-destructive">
              limit {num(limit)} {unit}
              {onScale ? '' : ', off the scale'}
            </span>
          )}
        </span>
        {at !== null && tones.length > 0 && (
          <span className={READ} data-slot="time-chart-readout">
            {time(at)}
            {tones.map(({ s, tone }, i) => (
              <span key={i} className="ml-2 inline-flex items-center gap-1">
                <i
                  className={cn('size-2 rounded-[2px]', !s.color && tone.swatch)}
                  style={{ background: s.color }}
                />
                {s.name} <b className="font-medium text-foreground">{value(s)}</b>
              </span>
            ))}
          </span>
        )}
      </div>
      <div ref={box}>
        {tones.length === 0 ? (
          <div
            className="flex items-center justify-center text-ui text-muted-foreground"
            style={{ height }}
            data-slot="time-chart-empty"
          >
            {empty ?? 'No samples in this range.'}
          </div>
        ) : (
          <TimeChartPlot
            {...{ tones, range, max, num, width }}
            limit={onScale ? limit : undefined}
            {...{ height, cursor, setCursor, time }}
            label={`${title} over time`}
          />
        )}
      </div>
    </div>
  );
});
TimeChart.displayName = 'TimeChart';
