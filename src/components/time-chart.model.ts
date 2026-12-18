export interface TimePoint {
  /** Time in ms since the epoch. */
  t: number;
  /** Null is a missing sample: it breaks the line. */
  v: number | null;
}

export interface TimeSeries {
  name: string;
  /** A CSS colour; by default the next theme colour: primary, info, violet, cyan. */
  color?: string;
  /** Oldest first. */
  points: TimePoint[];
  /** Shades the area under the line. */
  fill?: boolean;
  /** A thin faint line, as a max beside an average. */
  thin?: boolean;
}

export interface TimeRange {
  from: number;
  to: number;
  /** Ms between samples: a gap wider than 1.5 steps breaks the line. */
  step: number;
}

export type Tone = { line: string; area: string; swatch: string };
export const CHART_TONES: Tone[] = [
  { line: 'stroke-primary', area: 'fill-primary', swatch: 'bg-primary' },
  { line: 'stroke-info', area: 'fill-info', swatch: 'bg-info' },
  { line: 'stroke-violet-400', area: 'fill-violet-400', swatch: 'bg-violet-400' },
  { line: 'stroke-cyan-400', area: 'fill-cyan-400', swatch: 'bg-cyan-400' },
];

type Sample = { t: number; v: number };

/** Runs of samples with no missing value and no gap wider than 1.5 steps. */
export const runsOf = (points: TimePoint[], step: number): Sample[][] => {
  const out: Sample[][] = [[]];
  for (const p of points) {
    const run = out[out.length - 1]!;
    const last = run[run.length - 1];
    if (run.length && (p.v === null || (last && p.t - last.t > step * 1.5))) out.push([]);
    if (p.v !== null) out[out.length - 1]!.push({ t: p.t, v: p.v });
  }
  return out.filter((r) => r.length > 0);
};

/** The sample nearest to `t`, if it is at most one step away. */
export const nearest = (points: TimePoint[], t: number, step: number): TimePoint | null => {
  let best: TimePoint | null = null;
  for (const p of points) if (!best || Math.abs(p.t - t) < Math.abs(best.t - t)) best = p;
  return best && Math.abs(best.t - t) <= step ? best : null;
};

const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const md = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric' });

/** Hours and minutes, with the day too over a range longer than a day. */
export const timeText = (t: number, range: TimeRange, tick = false): string => {
  if (range.to - range.from <= 86_400_000) return hm.format(t);
  return tick ? md.format(t) : `${md.format(t)} ${hm.format(t)}`;
};

/** Values follow the scale: exact quarters with up to 2 decimals, compact from 10 000. */
export const valueFormat = (max: number): ((v: number) => string) => {
  const q = max / 4;
  const digits = [0, 1].find((d) => Math.abs(q * 10 ** d - Math.round(q * 10 ** d)) < 1e-9) ?? 2;
  const opts: Intl.NumberFormatOptions =
    max >= 10_000
      ? { notation: 'compact', maximumFractionDigits: 1 }
      : { maximumFractionDigits: digits };
  const nf = new Intl.NumberFormat('en-US', opts);
  return (v) => nf.format(v);
};

/** `t` snapped to `from` plus whole steps, inside the range. */
export const snap = (t: number, { from, to, step }: TimeRange) =>
  Math.min(to, Math.max(from, from + Math.round((t - from) / step) * step));

/** The time under `x`, snapped to the step; null outside the plot. */
export const timeAt = (x: number, left: number, width: number, range: TimeRange) =>
  x < left || x > left + width
    ? null
    : snap(range.from + ((x - left) / width) * (range.to - range.from), range);

/** An SVG path through the samples, closed down to `base` for an area. */
export const pathOf = (
  run: Sample[],
  x: (t: number) => number,
  y: (v: number) => number,
  base?: number
) => {
  const xy = (t: number, v: number) => `${x(t).toFixed(1)},${v.toFixed(1)}`;
  const line = run.map((p) => xy(p.t, y(p.v))).join('L');
  return base === undefined
    ? `M${line}${run.length === 1 ? 'h0' : ''}`
    : `M${xy(run[0]!.t, base)}L${line}L${xy(run.at(-1)!.t, base)}Z`;
};
