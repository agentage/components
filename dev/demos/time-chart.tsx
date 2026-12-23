'use client';
import { useState } from 'react';
import { TimeChart, type TimeSeries } from '../../src';
import { Block } from '../components/demo';

const STEP = 5 * 60_000;
const TO = Math.floor(Date.now() / STEP) * STEP;
const range = { from: TO - 24 * 60 * 60_000, to: TO, step: STEP };

const wave = (base: number, amp: number, phase: number) =>
  Array.from({ length: 289 }, (_, i) => ({
    t: range.from + i * STEP,
    v: i > 150 && i < 175 ? null : base + amp * Math.sin(i / 18 + phase) + ((i * 7) % 11) - 5,
  }));
const cpu: TimeSeries[] = [
  { name: 'average', points: wave(42, 18, 0), fill: true },
  { name: 'max', points: wave(62, 22, 0.4), thin: true },
];
const hosts: TimeSeries[] = ['core-1', 'next-1', 'next-2', 'runner-1'].map((name, i) => ({
  name,
  points: wave(25 + i * 15, 12, i),
}));

export const Example = () => (
  <Block caption="One host over 24 hours: the average with its area, the max as a thin line, a limit, and a gap where no sample came. Point at the plot, or focus it and use Left and Right.">
    <TimeChart title="CPU %" series={cpu} range={range} limit={80} className="max-w-2xl" />
  </Block>
);

const wait = (base: number, phase: number) =>
  Array.from({ length: 289 }, (_, i) => ({
    t: range.from + i * STEP,
    v: i > 150 && i < 175 ? null : base * (1 + 0.3 * Math.sin(i / 18 + phase)),
  }));
const latency: TimeSeries[] = [
  { name: 'P50', points: wait(3, 0) },
  { name: 'P90', points: wait(14, 1) },
  { name: 'P99', points: wait(70, 2) },
];
const duration = (ms: number) =>
  ms < 1000 ? `${String(Math.round(ms))} ms` : `${String(Math.round(ms / 100) / 10)} s`;

export const States = () => (
  <Block caption="A log scale for values that span decades. Here each step is 100 times. Zero sits on the floor and a missing sample breaks the line.">
    <TimeChart
      title="P50, P90 and P99"
      series={latency}
      range={range}
      scale={{ log: true, max: 10_000, format: duration }}
      className="max-w-2xl"
    />
  </Block>
);

export const Variants = () => {
  const [cursor, setCursor] = useState<number | null>(null);
  const shared = { range, cursor, onCursorChange: setCursor };
  return (
    <Block caption="Charts that share cursor and onCursorChange move together; the default colours come from the theme. With no samples a chart says so.">
      <div className="grid max-w-4xl grid-cols-2 gap-3">
        <TimeChart title="CPU per host" series={hosts} limit={80} {...shared} />
        <TimeChart title="Disk %" series={[]} {...shared} />
      </div>
    </Block>
  );
};
