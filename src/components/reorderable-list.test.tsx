import * as React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReorderableList } from './reorderable-list';

const ITEMS = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

const List = ({ onReorder }: { onReorder: (ids: string[]) => void }) => {
  const [items, setItems] = React.useState(ITEMS);
  return (
    <ReorderableList
      aria-label="Steps"
      items={items}
      renderItem={(i) => <span>item {i.id}</span>}
      onReorder={(ids) => {
        onReorder(ids);
        setItems(ids.map((id) => ({ id })));
      }}
    />
  );
};

const grip = (n: number) => screen.getByRole('button', { name: `Move item ${String(n)} of 3` });
const rect = (top: number) =>
  ({ top, bottom: top + 36, left: 0, right: 200, width: 200, height: 36 }) as DOMRect;

describe('ReorderableList', () => {
  beforeEach(() =>
    vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  );
  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders a named list with a grip per row', () => {
    render(<List onReorder={vi.fn()} />);
    expect(screen.getByRole('list', { name: 'Steps' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(grip(1).getAttribute('aria-describedby')).toBeTruthy();
  });

  it('Alt+ArrowDown moves the row, keeps focus on its grip and announces it', () => {
    const onReorder = vi.fn();
    render(<List onReorder={onReorder} />);
    grip(1).focus();
    fireEvent.keyDown(grip(1), { key: 'ArrowDown', altKey: true });
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);
    act(() => vi.advanceTimersToNextFrame());
    expect(document.activeElement).toBe(grip(2));
    act(() => vi.advanceTimersByTime(100));
    expect(document.querySelector('[role="status"]')?.textContent).toBe('Moved to position 2 of 3');
  });

  it('Alt+ArrowUp moves up; a plain arrow and the first row up do nothing', () => {
    const onReorder = vi.fn();
    render(<List onReorder={onReorder} />);
    fireEvent.keyDown(grip(2), { key: 'ArrowUp' });
    fireEvent.keyDown(grip(1), { key: 'ArrowUp', altKey: true });
    expect(onReorder).not.toHaveBeenCalled();
    fireEvent.keyDown(grip(3), { key: 'ArrowUp', altKey: true });
    expect(onReorder).toHaveBeenCalledWith(['a', 'c', 'b']);
  });

  it('ignores Alt+arrows from the row content', () => {
    const onReorder = vi.fn();
    render(<List onReorder={onReorder} />);
    fireEvent.keyDown(screen.getByText('item a'), { key: 'ArrowDown', altKey: true });
    expect(onReorder).not.toHaveBeenCalled();
  });

  const layout = () => {
    const rows = [...document.querySelectorAll<HTMLElement>('[data-drag-id]')];
    rows.forEach((r, i) => vi.spyOn(r, 'getBoundingClientRect').mockReturnValue(rect(i * 36)));
    const list = screen.getByRole('list');
    list.scrollBy = vi.fn();
    vi.spyOn(list, 'getBoundingClientRect').mockReturnValue({
      ...rect(0),
      bottom: 108,
      height: 108,
    } as DOMRect);
  };

  it('drags by the grip, shows a straight line, and drops at the pointer', () => {
    const onReorder = vi.fn();
    render(<List onReorder={onReorder} />);
    layout();
    fireEvent.pointerDown(grip(1), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 20, clientY: 80 });
    act(() => vi.advanceTimersToNextFrame());
    const line = document.querySelector<HTMLElement>('[data-slot="reorderable-drop-line"]');
    expect(line?.style.top).toBe('72px');
    expect(line?.className).not.toContain('rounded');
    fireEvent.pointerUp(window, { clientX: 20, clientY: 80 });
    expect(onReorder).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(document.querySelector('[data-slot="reorderable-drop-line"]')).toBeNull();
  });

  it('does not start a drag from the row content, and Escape cancels a drag', () => {
    const onReorder = vi.fn();
    render(<List onReorder={onReorder} />);
    layout();
    fireEvent.pointerDown(screen.getByText('item a'), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 20, clientY: 80 });
    expect(document.querySelector('[data-slot="drag-ghost"]')).toBeNull();
    fireEvent.pointerDown(grip(1), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 20, clientY: 80 });
    act(() => vi.advanceTimersToNextFrame());
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.pointerUp(window, { clientX: 20, clientY: 80 });
    expect(onReorder).not.toHaveBeenCalled();
    expect(document.querySelector('[data-slot="drag-ghost"]')).toBeNull();
  });

  it('adds the scroll offset of the list to the line', () => {
    render(<List onReorder={vi.fn()} />);
    layout();
    const root = document.querySelector('[data-slot="reorderable-list"]') as HTMLElement;
    root.scrollTop = 30;
    fireEvent.pointerDown(grip(1), { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 20, clientY: 80 });
    act(() => vi.advanceTimersToNextFrame());
    const line = document.querySelector<HTMLElement>('[data-slot="reorderable-drop-line"]');
    expect(line?.style.top).toBe('102px');
  });

  it('a nested list moves only its own rows', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <ReorderableList
        aria-label="Outer"
        items={[{ id: 'x' }, { id: 'y' }]}
        onReorder={outer}
        renderItem={(i) =>
          i.id === 'x' ? (
            <ReorderableList
              aria-label="Inner"
              items={[{ id: 'p' }, { id: 'q' }]}
              onReorder={inner}
              renderItem={(n) => <span>{n.id}</span>}
            />
          ) : (
            <span>y</span>
          )
        }
      />
    );
    const g = screen.getAllByRole('button', { name: /^Move item 1 of 2$/ });
    fireEvent.keyDown(g[1] as HTMLElement, { key: 'ArrowDown', altKey: true });
    expect(inner).toHaveBeenCalledWith(['q', 'p']);
    expect(outer).not.toHaveBeenCalled();
  });
});
