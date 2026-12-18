'use client';

import type * as React from 'react';
import { cn } from '../lib/utils';
import * as M from './time-chart.model';
import type { TimeRange, TimeSeries, Tone } from './time-chart.model';

export interface TimeChartPlotProps {
  tones: { s: TimeSeries; tone: Tone }[];
  range: TimeRange;
  max: number;
  limit?: number;
  num: (v: number) => string;
  width: number;
  height: number;
  cursor: number | null;
  setCursor: (t: number | null) => void;
  time: (t: number, tick?: boolean) => string;
  label: string;
}

const [R, T, B] = [8, 8, 22];

const paint = (s: TimeSeries, cls: string, prop: 'stroke' | 'fill') => ({
  className: s.color ? undefined : cls,
  style: s.color ? { [prop]: s.color } : undefined,
});

/** The SVG of a TimeChart in a slider: Left and Right move the cursor a step, Escape hides it. */
export const TimeChartPlot = (p: TimeChartPlotProps) => {
  const { range, max, width: W, height: H, cursor, setCursor } = p;
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: f * max, text: p.num(f * max) }));
  // The gutter fits the widest label: 2xs mono is about 6.6 px a character.
  const L = 12 + Math.ceil(Math.max(...grid.map((g) => g.text.length)) * 6.6);
  const w = Math.max(1, W - L - R);
  const x = (t: number) => L + ((t - range.from) / (range.to - range.from)) * w;
  const y = (v: number) => T + (1 - Math.min(max, Math.max(0, v)) / max) * (H - T - B);
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    setCursor(M.timeAt(((e.clientX - b.left) / (b.width || W)) * W, L, w, range));
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (e.key === 'Escape') setCursor(null);
    if (!dir) return;
    e.preventDefault();
    setCursor(M.snap((cursor ?? range.to) + dir * range.step, range));
  };
  const cx = cursor === null ? 0 : x(cursor);
  const hits = p.tones.flatMap(({ s, tone }, i) => {
    const h = cursor === null ? null : M.nearest(s.points, cursor, range.step);
    return h?.v == null ? [] : [{ s, tone, i, cy: y(h.v), hx: x(h.t) }];
  });
  return (
    <div
      role="slider"
      aria-label={`${p.label}, cursor`}
      aria-valuemin={range.from}
      aria-valuemax={range.to}
      aria-valuenow={cursor ?? range.to}
      aria-valuetext={cursor === null ? 'No cursor' : p.time(cursor)}
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={() => setCursor(null)}
      className="rounded-sm focus-ring"
      data-slot="time-chart-plot"
    >
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        className="block touch-none font-mono text-2xs"
        role="img"
        aria-label={p.label}
        onPointerMove={onMove}
        onPointerLeave={() => setCursor(null)}
      >
        {grid.map((g) => (
          <g key={g.v}>
            <line x1={L} x2={W - R} y1={y(g.v)} y2={y(g.v)} className="stroke-border" />
            <text x={L - 6} y={y(g.v) + 4} textAnchor="end" className="fill-muted-foreground">
              {g.text}
            </text>
          </g>
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const t = range.from + ((range.to - range.from) * i) / 5;
          const anchor = i === 0 ? 'start' : i === 5 ? 'end' : 'middle';
          return (
            <text key={i} x={x(t)} y={H - 5} textAnchor={anchor} className="fill-muted-foreground">
              {p.time(t, true)}
            </text>
          );
        })}
        {p.tones.map(({ s, tone }, i) =>
          M.runsOf(s.points, range.step).map((run, k) => (
            <g key={`${String(i)}-${String(k)}`} data-series={s.name}>
              {s.fill && (
                <path
                  d={M.pathOf(run, x, y, y(0))}
                  opacity={0.14}
                  {...paint(s, tone.area, 'fill')}
                />
              )}
              <path
                d={M.pathOf(run, x, y)}
                fill="none"
                strokeWidth={s.thin ? 1 : 1.7}
                opacity={s.thin ? 0.55 : 1}
                strokeLinejoin="round"
                strokeLinecap="round"
                {...paint(s, tone.line, 'stroke')}
              />
            </g>
          ))
        )}
        {p.limit !== undefined && (
          <line
            x1={L}
            x2={W - R}
            y1={y(p.limit)}
            y2={y(p.limit)}
            strokeDasharray="4 4"
            className="stroke-destructive"
            data-slot="time-chart-limit"
          />
        )}
        {cursor !== null && (
          <g data-slot="time-chart-cursor">
            <line x1={cx} x2={cx} y1={T} y2={H - B} className="stroke-muted-foreground" />
            {hits.map(({ s, tone, i, cy, hx }) => (
              <circle
                key={i}
                {...{ cx: hx, cy, r: 3.2, strokeWidth: 1.5 }}
                className={cn('stroke-card', !s.color && tone.area)}
                style={s.color ? { fill: s.color } : undefined}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
};
