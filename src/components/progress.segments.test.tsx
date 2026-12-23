import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MetaItem, PageHeader } from './page-header';
import { Progress } from './progress';

const SEGMENTS = [
  { key: 'backlog', label: 'Backlog', count: 1 },
  { key: 'todo', label: 'Todo', count: 2, tone: 'subtle' as const },
  { key: 'canceled', label: 'Canceled', count: 0 },
  {
    key: 'done',
    label: 'Done',
    count: 4,
    tone: 'success' as const,
    glyph: <svg data-testid="g" />,
  },
];

describe('Progress segments', () => {
  it('is an image named by its counts, with proportional segments', () => {
    const { container } = render(<Progress segments={SEGMENTS} legend />);
    expect(screen.getByRole('img', { name: 'Backlog 1, Todo 2, Canceled 0, Done 4' })).toBeTruthy();
    const segs = Array.from(container.querySelectorAll<HTMLElement>('[data-key]'));
    expect(segs.map((s) => s.style.flexGrow)).toEqual(['1', '2', '0', '4']);
    expect(segs.map((s) => s.style.marginLeft)).toEqual(['0px', '2px', '0px', '2px']);
    expect(screen.getByText('Done 4')).toBeTruthy();
    expect(screen.getByTestId('g')).toBeTruthy();
  });

  it('takes a custom label', () => {
    render(<Progress segments={SEGMENTS} label="7 items by status" />);
    expect(screen.getByRole('img', { name: '7 items by status' })).toBeTruthy();
  });
});

const MONEY = [
  { key: 'models', label: 'Models', count: 0.1 + 0.2 },
  { key: 'ci', label: 'CI', count: 0.2 },
];
const usd = (v: number) => `$${v.toFixed(2)}`;
const grows = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLElement>('[role] > span')).map((s) =>
    Number(s.style.flexGrow)
  );

describe('Progress segments with formatValue and max', () => {
  it('formats the legend and the summary, with the sum as max by default', () => {
    const format = vi.fn(usd);
    const { container } = render(<Progress segments={MONEY} formatValue={format} legend />);
    expect(screen.getByRole('img', { name: 'Models $0.30, CI $0.20' })).toBeTruthy();
    expect(screen.getByText('Models $0.30')).toBeTruthy();
    expect(format).toHaveBeenCalledWith(0.2, 0.1 + 0.2 + 0.2);
    expect(container.querySelector('[data-slot="segmented-rest"]')).toBeNull();
  });

  it('leaves the rest empty below max, for amounts under 1 too', () => {
    const { container } = render(<Progress segments={MONEY} max={1} formatValue={usd} />);
    const bar = screen.getByRole('meter', { name: 'Models $0.30, CI $0.20' });
    expect(bar.getAttribute('aria-valuenow')).toBe(String(0.1 + 0.2 + 0.2));
    expect(bar.getAttribute('aria-valuemax')).toBe('1');
    expect(bar.getAttribute('aria-valuetext')).toBe('Models $0.30, CI $0.20');
    expect(grows(container).map(Math.round)).toEqual([30, 20, 50]);
  });

  it('fills the bar when the sum is above max', () => {
    const { container } = render(<Progress segments={MONEY} max={0.25} label="Spend" />);
    const bar = screen.getByRole('meter', { name: 'Spend' });
    expect(bar.getAttribute('aria-valuetext')).toBe('Models 0.30000000000000004, CI 0.2');
    expect(bar.getAttribute('aria-valuenow')).toBe('0.25');
    const [models, ci, rest] = grows(container);
    expect(Math.round(models + ci)).toBe(100);
    expect(rest).toBe(0);
  });
});

describe('Progress segments edge totals', () => {
  it('fills the bar without max when the sum is under 1', () => {
    const { container } = render(<Progress segments={MONEY} />);
    const [models, ci] = grows(container);
    expect(models + ci).toBeCloseTo(1);
  });

  it('gives the empty rest no gap when every count is zero', () => {
    const { container } = render(<Progress segments={[{ ...MONEY[1], count: 0 }]} max={5} />);
    const rest = container.querySelector<HTMLElement>('[data-slot="segmented-rest"]');
    expect(rest?.style.marginLeft).toBe('0px');
  });
});

describe('PageHeader meta with MetaItem', () => {
  it('lays out labelled facts next to a progress bar with its value', () => {
    render(
      <PageHeader
        variant="detail"
        title="Website"
        meta={
          <>
            <MetaItem label="Target">Dec 4</MetaItem>
            <Progress value={29} label="2 of 7 done" showValue />
          </>
        }
      />
    );
    expect(screen.getByText('Target')).toBeTruthy();
    expect(screen.getByText('Dec 4')).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: '2 of 7 done, 29%' })).toBeTruthy();
    expect(screen.getByText('2 of 7 done, 29%')).toBeTruthy();
  });
});
