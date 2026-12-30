'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { ChevronDownIcon } from './chat.icons';

/** Distance from the end, in px, that still counts as "at the bottom". */
const STICK = 24;

export interface ConversationProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Name of the message log for assistive tech. Default "Conversation". */
  label?: string;
  /** Name of the button that jumps to the newest message. Default "Scroll to the latest message". */
  scrollLabel?: string;
}

const gap = (el: HTMLElement): number => el.scrollHeight - el.scrollTop - el.clientHeight;
const atEnd = (el: HTMLElement): boolean => gap(el) <= STICK;

/** True when a wheel up moves `el` itself: not a zoom, a sideways swipe or a nested scroller. */
const wheelsUp = (e: React.WheelEvent, el: HTMLElement): boolean => {
  if (e.ctrlKey || e.deltaY >= 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return false;
  let node = e.target as Element | null;
  while (node && node !== el && node.scrollTop <= 0) node = node.parentElement;
  return node === el && el.scrollTop > 0;
};

/**
 * The message column. It stays pinned to the newest content while the reader is at the bottom;
 * once they move up by any amount it holds still and shows a scroll-to-latest button.
 */
export const Conversation = React.forwardRef<HTMLDivElement, ConversationProps>(
  (
    {
      label = 'Conversation',
      scrollLabel = 'Scroll to the latest message',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const scroller = React.useRef<HTMLDivElement>(null);
    const column = React.useRef<HTMLDivElement>(null);
    const follow = React.useRef(true);
    const held = React.useRef(false);
    const top = React.useRef(0);
    const [away, setAway] = React.useState(false);

    const toEnd = React.useCallback((smooth: boolean) => {
      const el = scroller.current;
      if (!el) return;
      el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
      top.current = el.scrollTop;
    }, []);

    /** After any change: show the end to a follower (never under a finger), else update the button. */
    const settle = React.useCallback(() => {
      if (follow.current && !held.current) toEnd(false);
      else if (scroller.current) setAway(!follow.current && !atEnd(scroller.current));
    }, [toEnd]);

    React.useLayoutEffect(() => {
      const col = column.current;
      if (!col || typeof ResizeObserver === 'undefined') return;
      // New or growing content: keep the end in view only while the reader is following.
      const ro = new ResizeObserver(settle);
      ro.observe(col);
      if (scroller.current) ro.observe(scroller.current);
      return () => ro.disconnect();
    }, [settle]);

    const onScroll = (): void => {
      const el = scroller.current;
      if (!el) return;
      const moved = el.scrollTop - top.current;
      top.current = el.scrollTop;
      // A content shrink also lowers scrollTop, but it leaves the view exactly at the end.
      if (moved < 0 && gap(el) > 1) follow.current = false;
      else if (moved !== 0 && atEnd(el)) follow.current = true;
      setAway(!follow.current && !atEnd(el));
    };

    const onWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
      if (wheelsUp(e, e.currentTarget)) follow.current = false;
    };

    const release = React.useCallback(
      (e: Event) => {
        const others = Array.from((e as TouchEvent).touches ?? []);
        held.current = others.some((t) => scroller.current?.contains(t.target as Node));
        settle();
      },
      [settle]
    );

    const onTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
      held.current = true;
      // On the target itself: a re-render can remove it, and then its touchend does not bubble.
      e.target.addEventListener('touchend', release);
      e.target.addEventListener('touchcancel', release);
    };

    return (
      <div
        ref={ref}
        className={cn('relative min-h-0 flex-1', className)}
        data-slot="conversation"
        {...props}
      >
        <div
          ref={scroller}
          role="log"
          aria-label={label}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          onScroll={onScroll}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          className="absolute inset-0 overflow-auto overscroll-contain [scrollbar-gutter:stable] focus-ring"
          data-slot="conversation-scroller"
        >
          <div
            ref={column}
            className="mx-auto flex max-w-[760px] flex-col gap-3 px-3.5 pb-6 pt-4"
            data-slot="conversation-column"
          >
            {children}
          </div>
        </div>
        <button
          type="button"
          aria-label={scrollLabel}
          aria-hidden={!away || undefined}
          tabIndex={away ? 0 : -1}
          onClick={() => {
            follow.current = true;
            setAway(false);
            toEnd(true);
          }}
          className={cn(
            'absolute bottom-2.5 right-[18px] grid size-7 place-items-center rounded-full border border-border bg-accent text-foreground shadow-popover transition-opacity duration-fast focus-ring',
            away ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
          data-slot="conversation-scroll-button"
        >
          <ChevronDownIcon />
        </button>
      </div>
    );
  }
);
Conversation.displayName = 'Conversation';
