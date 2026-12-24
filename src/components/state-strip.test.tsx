import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StateStrip, type StripState } from './state-strip';

const cells = () => [...document.querySelectorAll<HTMLElement>('[data-state]')];

describe('StateStrip', () => {
  it('draws one cell for each period and counts the states in its name', () => {
    const states: StripState[] = ['ok', 'ok', 'degraded', 'down', 'none'];
    render(<StateStrip states={states} label="State in 7 days" />);
    expect(cells().map((c) => c.dataset.state)).toEqual(states);
    const colours = ['bg-success/55', 'bg-success/55', 'bg-warning', 'bg-destructive', 'bg-border'];
    expect(colours.map((c, i) => cells()[i]!.classList.contains(c))).not.toContain(false);
    const name = 'State in 7 days: 2 ok, 1 degraded, 1 down, 1 without data of 5 periods';
    expect(screen.getByRole('img', { name })).toBeTruthy();
  });

  it('counts one period in the singular', () => {
    render(<StateStrip states={['ok']} />);
    expect(screen.getByRole('img', { name: 'State: 1 ok of 1 period' })).toBeTruthy();
  });

  it('keeps one muted cell and the same height with no periods', () => {
    render(<StateStrip states={[]} />);
    expect(screen.getByRole('img', { name: 'State: no data yet' })).toBeTruthy();
    expect(cells().map((c) => c.dataset.state)).toEqual(['none']);
    expect(document.querySelector('[data-slot="state-strip"]')?.className).toContain('h-[26px]');
  });

  it('says there is no data when every period is empty', () => {
    render(<StateStrip states={['none', 'none']} />);
    expect(screen.getByRole('img', { name: 'State: no data yet' })).toBeTruthy();
    expect(cells()).toHaveLength(2);
  });

  it.each([
    [84, '252px'],
    [4, '12px'],
  ])('hides the gaps below the width that %i cells need', (count, width) => {
    render(<StateStrip states={Array<StripState>(count).fill('ok')} />);
    expect(screen.getByRole('img').style.columnGap).toContain(width);
  });

  it('draws the one cell of an empty list muted', () => {
    render(<StateStrip states={[]} />);
    expect(cells()).toHaveLength(1);
    expect(cells()[0]!.classList.contains('bg-border')).toBe(true);
  });
});
