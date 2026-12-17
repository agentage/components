import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { LogView, type LogLine } from './log-view';
import { countBefore } from './log-view.model';

// Newest first: line n is newer than line n - 1, and the list starts with the highest number.
const make = (from: number, to: number): LogLine[] =>
  Array.from({ length: to - from }, (_, k) => {
    const i = to - 1 - k;
    return { id: `l${String(i)}`, level: 'info', message: `line ${String(i)}` };
  });

const fakeBox = (el: HTMLElement, total: () => number, height = 240) => {
  let top = 0;
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => height });
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: total });
  Object.defineProperty(el, 'scrollTop', {
    configurable: true,
    get: () => top,
    set: (v: number) => (top = Math.max(0, Math.min(v, total() - height))),
  });
};

const grid = () => screen.getByRole('grid');
const jump = () => document.querySelector('[data-slot="log-view-jump"]');

const Harness = (p: { lines: LogLine[]; start: boolean; spy: (f: boolean) => void }) => {
  const [follow, setFollow] = useState(p.start);
  const change = (f: boolean) => {
    p.spy(f);
    setFollow(f);
  };
  return <LogView lines={p.lines} newest="top" follow={follow} onFollowChange={change} />;
};

const setup = (follow: boolean) => {
  let lines = make(0, 100);
  const onFollowChange = vi.fn();
  const view = () => <Harness lines={lines} start={follow} spy={onFollowChange} />;
  const r = render(view());
  const el = grid();
  fakeBox(el, () => lines.length * 24);
  const show = (next: LogLine[]) => {
    lines = next;
    r.rerender(view());
  };
  return { el, show, onFollowChange };
};

describe('LogView with the newest line at the top', () => {
  it('counts the lines before the one seen, or all when it is gone', () => {
    const lines = make(0, 5);
    expect(countBefore(lines, 'l2', () => true)).toBe(2);
    expect(countBefore(lines, 'gone', () => true)).toBe(5);
  });

  it('stays at the top while following and shows no jump button', () => {
    const { el, show } = setup(true);
    expect(el.scrollTop).toBe(0);
    show(make(0, 103));
    expect(el.scrollTop).toBe(0);
    expect(jump()).toBeNull();
  });

  it('pauses on a scroll down and follows again back at the top', () => {
    const { el, onFollowChange } = setup(true);
    el.scrollTop = 500;
    fireEvent.scroll(el);
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
    el.scrollTop = 0;
    fireEvent.scroll(el);
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
  });

  it('while paused counts lines added at the top, keeps the view still, and ignores older lines', () => {
    const { el, show } = setup(false);
    el.scrollTop = 1000;
    fireEvent.scroll(el);
    show(make(0, 103));
    expect(screen.getByRole('button', { name: '3 new lines' })).toBeTruthy();
    expect(el.scrollTop).toBe(1000 + 3 * 24);
    show([...make(0, 103), ...make(-50, 0)]);
    expect(screen.getByRole('button', { name: '3 new lines' })).toBeTruthy();
  });

  it('puts the jump button at the top and goes to the top with it', () => {
    const { el, show, onFollowChange } = setup(false);
    el.scrollTop = 1000;
    fireEvent.scroll(el);
    show(make(0, 102));
    expect(jump()?.className).toContain('top-2');
    fireEvent.click(screen.getByRole('button', { name: '2 new lines' }));
    expect(el.scrollTop).toBe(0);
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
  });

  it('follows with Home, and End only moves to the oldest line', () => {
    const { el, onFollowChange } = setup(false);
    fireEvent.keyDown(el, { key: 'End' });
    expect(onFollowChange).not.toHaveBeenCalled();
    fireEvent.keyDown(el, { key: 'Home' });
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
  });

  it('counts from the new edge when newest changes while paused', () => {
    const lines = make(0, 100);
    const { rerender } = render(<LogView lines={lines} follow={false} />);
    rerender(<LogView lines={lines} follow={false} newest="top" />);
    expect(jump()).toBeNull();
    rerender(<LogView lines={lines} follow={false} />);
    expect(jump()).toBeNull();
  });

  it('keeps the jump button at the bottom by default', () => {
    let lines = make(0, 100).reverse();
    const { rerender } = render(<LogView lines={lines} follow={false} />);
    fakeBox(grid(), () => lines.length * 24);
    lines = [...lines, { id: 'n', message: 'new' }];
    rerender(<LogView lines={lines} follow={false} />);
    expect(jump()?.className).toContain('bottom-2');
  });
});
