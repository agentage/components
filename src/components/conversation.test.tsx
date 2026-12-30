import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Conversation } from './conversation';

let resize: (() => void) | undefined;
const observed: Element[] = [];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        resize = cb;
      }
      observe(el: Element) {
        observed.push(el);
      }
      disconnect() {}
    }
  );
});
afterEach(() => vi.unstubAllGlobals());

/** jsdom has no layout: give the scroller fixed metrics and a scrollTo that moves it. */
const metrics = (el: HTMLElement, height: number) => {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: height });
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: 100 });
  el.scrollTo = vi.fn(({ top }: ScrollToOptions) => {
    el.scrollTop = Math.min(top ?? 0, height - 100);
  }) as unknown as typeof el.scrollTo;
};

const grow = (el: HTMLElement, height: number) => {
  metrics(el, height);
  act(() => resize?.());
};

const scrollTo = (el: HTMLElement, top: number) => {
  el.scrollTop = top;
  fireEvent.scroll(el);
};

/** A conversation of 500 px that follows: the view is at its end, scrollTop 400. */
const following = () => {
  render(
    <Conversation>
      <pre data-testid="block">hi</pre>
    </Conversation>
  );
  const log = screen.getByRole('log');
  grow(log, 500);
  fireEvent.scroll(log);
  expect(log.scrollTop).toBe(400);
  return log;
};

describe('Conversation', () => {
  it('is a named, keyboard-reachable log', () => {
    observed.length = 0;
    render(<Conversation label="Chat">hi</Conversation>);
    const log = screen.getByRole('log', { name: 'Chat' });
    expect(observed).toContain(log);
    expect(observed).toHaveLength(2);
    expect(log.getAttribute('tabindex')).toBe('0');
  });

  it('follows new content while the reader is at the bottom', () => {
    render(<Conversation>hi</Conversation>);
    const log = screen.getByRole('log');
    metrics(log, 500);
    act(() => resize?.());
    expect(log.scrollTo).toHaveBeenLastCalledWith({ top: 500, behavior: 'auto' });
    expect(log.scrollTop).toBe(400);
  });

  it('holds still after the reader scrolls up and offers a jump back', () => {
    render(<Conversation>hi</Conversation>);
    const log = screen.getByRole('log');
    const jump = screen.getByRole('button', { hidden: true });
    expect(jump.getAttribute('aria-hidden')).toBe('true');
    expect(jump.getAttribute('tabindex')).toBe('-1');

    grow(log, 800);
    scrollTo(log, 100);
    grow(log, 800);
    expect(log.scrollTo).not.toHaveBeenCalled();
    expect(jump.getAttribute('aria-hidden')).toBeNull();
    expect(jump.getAttribute('tabindex')).toBe('0');

    fireEvent.click(screen.getByRole('button', { name: 'Scroll to the latest message' }));
    expect(log.scrollTo).toHaveBeenLastCalledWith({ top: 800, behavior: 'smooth' });
    expect(jump.getAttribute('aria-hidden')).toBe('true');
  });

  it('re-checks the jump button when content changes while away', () => {
    render(<Conversation>hi</Conversation>);
    const log = screen.getByRole('log');
    const jump = screen.getByRole('button', { hidden: true });
    grow(log, 200);
    scrollTo(log, 0);
    metrics(log, 200);
    expect(jump.getAttribute('aria-hidden')).toBeNull();
    log.scrollTop = 100;
    act(() => resize?.());
    expect(log.scrollTo).not.toHaveBeenCalled();
    expect(jump.getAttribute('aria-hidden')).toBe('true');
  });

  it('stops following after a small move up inside the end zone', () => {
    const log = following();
    scrollTo(log, 394);
    expect(screen.getByRole('button', { hidden: true }).getAttribute('aria-hidden')).toBe('true');
    grow(log, 600);
    expect(log.scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole('button').getAttribute('aria-hidden')).toBeNull();
  });

  it('follows again when the reader moves back down to the end', () => {
    const log = following();
    scrollTo(log, 300);
    scrollTo(log, 390);
    grow(log, 600);
    expect(log.scrollTop).toBe(500);
  });

  it('keeps following on a late scroll event after more growth', () => {
    const log = following();
    metrics(log, 700);
    fireEvent.scroll(log);
    expect(screen.getByRole('button', { hidden: true }).getAttribute('aria-hidden')).toBe('true');
    grow(log, 800);
    expect(log.scrollTop).toBe(700);
  });

  it('keeps following when the content shrinks', () => {
    const log = following();
    metrics(log, 450);
    scrollTo(log, 350);
    grow(log, 600);
    expect(log.scrollTop).toBe(500);
  });

  it('does not scroll under a finger and catches up when a still finger lifts', () => {
    const log = following();
    fireEvent.touchStart(log);
    grow(log, 600);
    expect(log.scrollTo).not.toHaveBeenCalled();
    fireEvent.touchEnd(log);
    expect(log.scrollTop).toBe(500);
  });

  it('stays put when a finger lifts after a small move up', () => {
    const log = following();
    fireEvent.touchStart(log);
    scrollTo(log, 390);
    fireEvent.touchEnd(log);
    grow(log, 600);
    expect(log.scrollTo).not.toHaveBeenCalled();
  });

  it('follows again when the finger is released at the end', () => {
    const log = following();
    fireEvent.touchStart(log);
    scrollTo(log, 300);
    scrollTo(log, 400);
    fireEvent.touchEnd(log);
    grow(log, 600);
    expect(log.scrollTop).toBe(500);
  });

  it('waits for the last finger, also when the touched element is gone', () => {
    const log = following();
    const block = screen.getByTestId('block');
    fireEvent.touchStart(block);
    block.remove();
    grow(log, 600);
    fireEvent.touchEnd(block, { touches: [{ identifier: 1, target: log }] });
    expect(log.scrollTo).not.toHaveBeenCalled();
    fireEvent.touchCancel(block);
    expect(log.scrollTop).toBe(500);
  });

  it('does not wait for a finger outside the conversation', () => {
    const log = following();
    fireEvent.touchStart(log);
    grow(log, 600);
    fireEvent.touchEnd(log, { touches: [{ identifier: 1, target: document.body }] });
    expect(log.scrollTop).toBe(500);
  });

  it('stops following on a wheel up, before the scroll event', () => {
    const log = following();
    fireEvent.wheel(log, { deltaY: -4 });
    grow(log, 600);
    expect(log.scrollTo).not.toHaveBeenCalled();
  });

  it('ignores a wheel that does not move the view up', () => {
    const log = following();
    const block = screen.getByTestId('block');
    fireEvent.wheel(log, { deltaY: 4 });
    fireEvent.wheel(log, { deltaY: -4, ctrlKey: true });
    fireEvent.wheel(log, { deltaY: -1, deltaX: 20 });
    block.scrollTop = 30;
    fireEvent.wheel(block, { deltaY: -4 });
    grow(log, 600);
    expect(log.scrollTop).toBe(500);
  });
});
