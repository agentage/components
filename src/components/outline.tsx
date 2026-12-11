'use client';

import * as React from 'react';
import { cn } from '../lib/utils';

export interface OutlineItem {
  label: string;
  /** Heading level: 2 is flush, 3 and deeper step in 12 px a level. */
  level: number;
}

export interface OutlineProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
  items: OutlineItem[];
  /** Index of the heading in view: aria-current="location" and the primary text colour. */
  active?: number;
  onSelect?: (index: number) => void;
}

const MOVE: Record<string, (i: number, n: number) => number> = {
  ArrowDown: (i, n) => (i + 1) % n,
  ArrowUp: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_i, n) => n - 1,
};

const outlineKeyDown = (e: React.KeyboardEvent<HTMLElement>): void => {
  const move = MOVE[e.key];
  if (!move) return;
  const rows = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
  const at = rows.findIndex((el) => el === document.activeElement);
  e.preventDefault();
  rows[move(Math.max(0, at), rows.length)]?.focus();
};

/** A note's contents: 26 px heading rows, one Tab stop, Up and Down between rows. */
export const Outline = React.forwardRef<HTMLElement, OutlineProps>(
  ({ items, active = 0, onSelect, className, 'aria-label': label, ...props }, ref) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- roving focus between the row buttons
    <nav
      ref={ref}
      aria-label={label ?? 'Contents'}
      className={cn('flex flex-col', className)}
      data-slot="outline"
      onKeyDown={outlineKeyDown}
      {...props}
    >
      {items.map((h, i) => (
        <button
          key={`${i}-${h.label}`}
          type="button"
          aria-current={i === active ? 'location' : undefined}
          tabIndex={i === active ? 0 : -1}
          style={{ paddingLeft: 6 + Math.max(0, h.level - 2) * 12 }}
          className={cn(
            'flex h-[26px] w-full min-w-0 cursor-pointer items-center truncate rounded-row pr-1.5 text-left text-row text-muted-foreground',
            'hover:bg-accent hover:text-foreground focus-ring aria-[current=location]:text-primary-emphasis'
          )}
          onClick={() => onSelect?.(i)}
          data-slot="outline-item"
        >
          {h.label}
        </button>
      ))}
    </nav>
  )
);
Outline.displayName = 'Outline';
