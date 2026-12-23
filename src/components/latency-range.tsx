import * as React from 'react';
import { cn } from '../lib/utils';

export interface LatencyRangeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Percentiles in ms. P50 and P99 are the ends of the bar, P90 is the dot. */
  p50?: number | null;
  p90?: number | null;
  p99?: number | null;
  /** The colour of the dot; the caller owns the threshold. */
  tone?: 'default' | 'warning';
  /** Names the bar for screen readers, before the values. Default `Latency`. */
  label?: string;
}

// The bar is logarithmic, 1 ms to 10 s, so that rows compare and a slow tail stays on it.
const DECADES = 4;
const at = (ms: number) => (Math.min(DECADES, Math.max(0, Math.log10(ms || 1))) / DECADES) * 100;

const text = (ms: number) =>
  ms < 1
    ? '<1 ms'
    : ms < 999.5
      ? `${String(Math.round(ms))} ms`
      : `${(ms / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })} s`;

const known = (v: number | null | undefined): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** A bar from P50 to P99 with a dot at P90 and the P90 value above it. */
export const LatencyRange = React.forwardRef<HTMLDivElement, LatencyRangeProps>(
  ({ p50, p90, p99, tone = 'default', label = 'Latency', className, ...props }, ref) => {
    const values = [p50, p90, p99];
    const said = values
      .map((v, i) => (known(v) ? `${['P50', 'P90', 'P99'][i]} ${text(v)}` : null))
      .filter(Boolean)
      .join(', ');
    const ends = values.filter(known);
    const from = at(Math.min(...ends));
    const to = at(Math.max(...ends));
    return (
      <div
        ref={ref}
        role="img"
        aria-label={`${label}: ${said || 'no data yet'}`}
        className={cn('flex min-w-0 flex-col gap-1', className)}
        data-slot="latency-range"
        {...props}
      >
        <span
          className="h-4 truncate text-xs/4 text-muted-foreground tabular-nums"
          data-slot="latency-range-label"
        >
          {known(p90) ? (
            <>
              P90 <b className="font-medium text-foreground">{text(p90)}</b>
            </>
          ) : said ? (
            'no P90 yet'
          ) : (
            'no data yet'
          )}
        </span>
        <span className="relative my-0.5 block h-1.5 rounded-full bg-border">
          {ends.length > 0 && (
            <span
              className="absolute inset-y-0 rounded-full bg-muted-foreground/65"
              style={{ left: `${String(from)}%`, width: `${String(to - from)}%` }}
              data-slot="latency-range-bar"
            />
          )}
          {known(p90) && (
            <span
              className={cn(
                'absolute -top-0.5 size-2.5 rounded-full ring-2 ring-background',
                tone === 'warning' ? 'bg-warning' : 'bg-primary'
              )}
              style={{ left: `${String(at(p90))}%`, translate: `-${String(at(p90))}% 0` }}
              data-slot="latency-range-dot"
            />
          )}
        </span>
      </div>
    );
  }
);
LatencyRange.displayName = 'LatencyRange';
