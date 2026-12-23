import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TimeChart, type TimeSeries } from './time-chart';
import {
  axisOf,
  nearest,
  pathOf,
  runsOf,
  snap,
  timeAt,
  timeText,
  valueFormat,
} from './time-chart.model';

const MIN = 60_000;
const FROM = new Date(2026, 11, 18, 10, 0).getTime();
const range = { from: FROM, to: FROM + 60 * MIN, step: MIN };
const pts = (vs: (number | null)[]) => vs.map((v, i) => ({ t: FROM + i * MIN, v }));
const cpu: TimeSeries = { name: 'average', points: pts([10, 20, 30]), fill: true };
const maxPts = [...pts([40, 50, 90, null]), { t: range.to + MIN, v: 99 }];
const top: TimeSeries = { name: 'max', color: 'red', points: maxPts, thin: true };
const readout = () => document.querySelector('[data-slot="time-chart-readout"]')?.textContent;

describe('time chart model', () => {
  it('breaks runs, finds near samples, snaps and writes times', () => {
    const p = [...pts([1, null, 3, 4]), { t: FROM + 10 * MIN, v: 5 }];
    expect(runsOf(p, MIN).map((r) => r.map((s) => s.v))).toEqual([[1], [3, 4], [5]]);
    expect(nearest(pts([1, 2]), FROM + 1.2 * MIN, MIN)?.v).toBe(2);
    expect(nearest(pts([1, 2]), FROM + 5 * MIN, MIN)).toBeNull();
    expect(timeAt(36 + 100 * 0.51, 36, 100, range)).toBe(FROM + 31 * MIN);
    expect(timeAt(10, 36, 100, range)).toBeNull();
    expect(snap(FROM + 90 * MIN, { ...range, from: FROM + 3 * MIN })).toBe(range.to);
    const long = { ...range, to: FROM + 3 * 86_400_000 };
    const times = [timeText(FROM, range), timeText(FROM, long, true), timeText(FROM, long)];
    expect(times).toEqual(['10:00', '18 Dec', '18 Dec 10:00']);
    const id = (n: number) => n;
    const run = [
      { t: 0, v: 1 },
      { t: 1, v: 2 },
    ];
    expect(pathOf(run, id, id, 9)).toBe('M0.0,9.0L0.0,1.0L1.0,2.0L1.0,9.0Z');
    expect(pathOf([{ t: 1, v: 2 }], id, id)).toBe('M1.0,2.0h0');
  });

  it('formats values by the scale', () => {
    const quarters = [100, 50, 1, 0.2, 100_000].map((m) =>
      [1, 3].map((k) => valueFormat(m)((k * m) / 4))
    );
    const want = [
      ['25', '75'],
      ['12.5', '37.5'],
      ['0.25', '0.75'],
      ['0.05', '0.15'],
      ['25K', '75K'],
    ];
    expect(quarters).toEqual(want);
  });
});

describe('TimeChart', () => {
  it('names the limit, paints the series and reads the newest sample', () => {
    render(<TimeChart title="CPU" series={[cpu, top]} range={range} limit={80} />);
    expect(screen.getByText('limit 80 %')).toBeTruthy();
    const line = document.querySelector('[data-slot="time-chart-limit"]');
    expect(Number(line?.getAttribute('y1'))).toBeCloseTo(8 + 0.2 * (176 - 30));
    expect(readout()).toBe('10:02average 30 %max 90 %');
    expect(screen.getByRole('img', { name: 'CPU over time' })).toBeTruthy();
    const area = document.querySelector('[data-series="average"] path');
    expect(area?.getAttribute('class')).toBe('fill-primary');
    const max = document.querySelectorAll('[data-series="max"] path');
    expect([max.length, (max[0] as SVGElement).style.stroke]).toEqual([1, 'red']);
  });

  it('hides a limit above max and a cursor outside the range', () => {
    render(
      <TimeChart title="CPU" series={[cpu]} range={range} limit={150} cursor={range.to + MIN} />
    );
    const limit = document.querySelector('[data-slot="time-chart-limit"]');
    expect([limit, readout()]).toEqual([null, '10:02average 30 %']);
    expect(screen.getByText('limit 150 %, off the scale')).toBeTruthy();
  });

  it('shows the empty text when no series has a sample', () => {
    const series = [{ name: 'a', points: pts([null]) }];
    render(<TimeChart title="Disk" series={series} range={range} cursor={FROM} empty="None" />);
    expect([screen.getByText('None').tagName, readout()]).toEqual(['DIV', undefined]);
  });

  it('follows a controlled cursor and reports the time under the pointer', () => {
    const onCursorChange = vi.fn();
    const formatTime = (t: number) => `t${String((t - FROM) / MIN)}`;
    const scale = { max: 200, unit: 'MB' };
    const props = { series: [cpu], range, scale, formatTime, onCursorChange };
    render(<TimeChart title="CPU" cursor={FROM + MIN} {...props} />);
    expect(readout()).toBe('t1average 20 MB');
    expect(document.querySelector('[data-slot="time-chart-limit"]')).toBeNull();
    expect(document.querySelectorAll('[data-slot="time-chart-cursor"] circle')).toHaveLength(1);
    const svg = screen.getByRole('img');
    svg.getBoundingClientRect = () => ({ left: 0, width: 320 }) as DOMRect;
    fireEvent.pointerMove(svg, { clientX: 36 + 276 / 2 });
    expect(onCursorChange).toHaveBeenLastCalledWith(FROM + 30 * MIN);
    fireEvent.pointerLeave(svg);
    expect(onCursorChange).toHaveBeenLastCalledWith(null);
  });

  it('moves the cursor a step with the arrows and hides it with Escape or blur', () => {
    render(<TimeChart title="CPU" series={[cpu]} range={range} />);
    const slider = screen.getByRole('slider', { name: 'CPU over time, cursor' });
    const text = () => slider.getAttribute('aria-valuetext');
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(text()).toBe('10:59');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider.getAttribute('aria-valuenow')).toBe(String(range.to));
    fireEvent.keyDown(slider, { key: 'Escape' });
    expect(text()).toBe('No cursor');
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    fireEvent.blur(slider);
    expect(readout()).toBe('10:02average 30 %');
  });
});

describe('log scale', () => {
  const ms = { log: true, unit: 'ms' };

  it('steps by powers of ten and keeps zero and large values on the axis', () => {
    const axis = axisOf({ ...ms, max: 10_000 }, []);
    expect(axis.ticks).toEqual([1, 100, 10_000]);
    expect([0, 0.5, 1, 100, 10_000, 90_000].map(axis.pos)).toEqual([0, 0, 0, 0.5, 1, 1]);
    expect([axis.text(0), axis.text(1234), axis.tick(10_000)]).toEqual([
      '0 ms',
      '1,230 ms',
      '10,000',
    ]);
  });

  it('takes the top from the data and survives bad bounds', () => {
    expect(axisOf(ms, [3, 250]).ticks).toEqual([1, 10, 100, 1000]);
    expect(axisOf({ ...ms, min: 0, max: 0 }, []).ticks).toEqual([1, 10]);
    expect(axisOf({ ...ms, max: 5 }, []).ticks).toEqual([1, 5]);
    expect(axisOf({ ...ms, min: 10, max: 1000 }, []).pos(100)).toBe(0.5);
    expect(axisOf(ms, [Number.NaN, 250]).ticks).toEqual([1, 10, 100, 1000]);
    expect(axisOf({ ...ms, max: 1_000_000 }, []).tick(1_000_000)).toBe('1M');
  });

  it('writes every value with format', () => {
    const format = (v: number) => (v < 1000 ? `${String(v)} ms` : `${String(v / 1000)} s`);
    const series = [{ name: 'p99', points: pts([100, null, 0]) }];
    const scale = { log: true, max: 10_000, format };
    render(<TimeChart title="Latency" series={series} range={range} scale={scale} limit={0} />);
    expect(screen.getByText('limit 0 ms, off the scale')).toBeTruthy();
    expect(readout()).toBe('10:02p99 0 ms');
    const labels = [...document.querySelectorAll('svg g > text')].map((n) => n.textContent);
    expect(labels).toEqual(['1 ms', '100 ms', '10 s']);
    const paths = [...document.querySelectorAll('[data-series="p99"] path')];
    expect(paths.map((n) => n.getAttribute('d')?.split(',')[1])).toEqual(['81.0h0', '154.0h0']);
  });
});
