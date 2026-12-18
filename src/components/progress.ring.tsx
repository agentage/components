import * as React from 'react';
import { cn } from '../lib/utils';
import { LevelCue } from './progress.meter';

export interface ProgressRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Null or omitted shows a dash: no reading. */
  value?: number | null;
  max?: number;
  /** Past this value the arc turns destructive and the value text says so. */
  limit?: number;
  /** The name beside the ring, and the meter's accessible name. */
  label: string;
  /** A second line under the label, such as "3.1 of 8 GB". */
  detail?: React.ReactNode;
  /** Centre text; defaults to the rounded percentage. */
  formatValue?: (value: number, max: number) => string;
}

const R = 28;
const C = 2 * Math.PI * R;

/** A ring gauge with the value in the centre and a label beside it, as a `meter`. */
export const ProgressRing = React.forwardRef<HTMLDivElement, ProgressRingProps>(
  ({ value = null, max = 100, limit, label, detail, formatValue, className, ...props }, ref) => {
    const pct = value === null || max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
    const over = value !== null && limit !== undefined && value > limit;
    const text =
      value === null ? '-' : (formatValue?.(value, max) ?? `${String(Math.round(pct))}%`);
    return (
      <div
        ref={ref}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value === null ? 0 : Math.min(max, Math.max(0, value))}
        aria-valuetext={value === null ? 'No reading' : over ? `${text}, over the limit` : text}
        data-slot="progress-ring"
        data-over={over || undefined}
        className={cn('inline-flex items-center gap-3', className)}
        {...props}
      >
        <svg viewBox="0 0 68 68" className="size-[68px] shrink-0" aria-hidden="true">
          <circle cx={34} cy={34} r={R} fill="none" strokeWidth={6} className="stroke-accent" />
          {value !== null && pct > 0 && (
            <circle
              cx={34}
              cy={34}
              r={R}
              fill="none"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={`${((pct / 100) * C).toFixed(1)} ${C.toFixed(1)}`}
              transform="rotate(-90 34 34)"
              className={cn(
                'transition-all duration-300',
                over ? 'stroke-destructive' : 'stroke-primary'
              )}
              data-slot="progress-ring-arc"
            />
          )}
          <text
            x={34}
            y={39}
            textAnchor="middle"
            className={cn(
              'font-mono text-sm font-semibold',
              over ? 'fill-destructive' : 'fill-foreground'
            )}
          >
            {text}
          </text>
        </svg>
        <span className="min-w-0">
          <span className="block text-xs text-muted-foreground">
            <LevelCue level={over ? 'critical' : undefined} />
            {label}
          </span>
          {detail && <span className="block text-ui">{detail}</span>}
        </span>
      </div>
    );
  }
);
ProgressRing.displayName = 'ProgressRing';
