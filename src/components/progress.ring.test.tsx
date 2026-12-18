import { cleanup, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgressRing } from './progress.ring';

const arc = () => document.querySelector('[data-slot="progress-ring-arc"]');

describe('ProgressRing', () => {
  it('is a meter with the rounded percentage in the centre', () => {
    render(<ProgressRing label="CPU" value={41.6} detail="4 cores" />);
    const meter = screen.getByRole('meter', { name: 'CPU' });
    expect(meter.getAttribute('aria-valuenow')).toBe('41.6');
    expect(meter.getAttribute('aria-valuetext')).toBe('42%');
    expect(screen.getByText('4 cores')).toBeTruthy();
    expect(arc()?.getAttribute('class')).toContain('stroke-primary');
  });

  it('turns destructive past the limit and says so', () => {
    render(
      <ProgressRing
        label="Memory"
        value={6}
        max={8}
        limit={5}
        formatValue={(v) => `${String(v)} GB`}
      />
    );
    const meter = screen.getByRole('meter');
    expect(meter.getAttribute('aria-valuetext')).toBe('6 GB, over the limit');
    expect(meter.dataset.over).toBe('true');
    expect(arc()?.getAttribute('class')).toContain('stroke-destructive');
    expect(arc()?.getAttribute('stroke-dasharray')).toBe('131.9 175.9');
    expect(document.querySelector('[data-slot="progress-level-cue"]')).toBeTruthy();
  });

  it('shows a dash and no arc without a reading', () => {
    render(<ProgressRing label="Idle" value={0} />);
    expect([arc(), screen.getByText('0%').tagName]).toEqual([null, 'text']);
    cleanup();
    render(<ProgressRing label="Disk" value={null} />);
    const meter = screen.getByRole('meter');
    expect([meter.getAttribute('aria-valuenow'), meter.getAttribute('aria-valuetext')]).toEqual([
      '0',
      'No reading',
    ]);
    expect([arc(), screen.getByText('-').tagName]).toEqual([null, 'text']);
  });
});
