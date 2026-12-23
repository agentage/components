import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LatencyRange } from './latency-range';

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const pos = () => {
  const bar = slot('latency-range-bar')!;
  const dot = slot('latency-range-dot');
  return [bar.style.left, bar.style.width, dot?.style.left].map(
    (v) => v && Math.round(parseFloat(v))
  );
};

describe('LatencyRange', () => {
  it('places P50, P90 and P99 on the log scale and names them', () => {
    render(<LatencyRange p50={10} p90={100} p99={1000} label="core" />);
    expect(pos()).toEqual([25, 50, 50]);
    const name = 'core: P50 10 ms, P90 100 ms, P99 1 s';
    expect(screen.getByRole('img', { name })).toBeTruthy();
    expect(slot('latency-range-label')?.textContent).toBe('P90 100 ms');
    expect(slot('latency-range-dot')?.className).toContain('bg-primary');
  });

  it('keeps zero and very large values on the bar, with a warning dot', () => {
    render(<LatencyRange p50={0} p90={2345} p99={90_000} tone="warning" />);
    expect(pos()).toEqual([0, 100, 84]);
    expect(slot('latency-range-label')?.textContent).toBe('P90 2.3 s');
    expect(slot('latency-range-dot')?.className).toContain('bg-warning');
  });

  it('writes a value below 1 ms as such', () => {
    render(<LatencyRange p50={0} p90={0.4} p99={1} />);
    expect(slot('latency-range-label')?.textContent).toBe('P90 <1 ms');
    const name = 'Latency: P50 <1 ms, P90 <1 ms, P99 1 ms';
    expect(screen.getByRole('img', { name })).toBeTruthy();
  });

  it('draws no dot without P90', () => {
    render(<LatencyRange p50={10} p99={100} />);
    expect(pos()).toEqual([25, 25, undefined]);
    expect(slot('latency-range-label')?.textContent).toBe('no P90 yet');
  });

  it('says there is no data, with the same parts', () => {
    render(<LatencyRange p50={null} p90={Number.NaN} />);
    expect(screen.getByRole('img', { name: 'Latency: no data yet' })).toBeTruthy();
    expect(slot('latency-range-label')?.textContent).toBe('no data yet');
    expect(slot('latency-range-bar')).toBeNull();
    expect(slot('latency-range')?.childElementCount).toBe(2);
  });
});
