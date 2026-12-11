import type * as React from 'react';

const NEXT: Record<string, (i: number, n: number) => number> = {
  ArrowDown: (i, n) => Math.min(n - 1, i + 1),
  ArrowUp: (i) => Math.max(0, i - 1),
  Home: () => 0,
  End: (_i, n) => n - 1,
};

/** Up, Down, Home and End move the focus between the rows of one list, not into nested lists. */
export const navListKeyDown = (e: React.KeyboardEvent<HTMLUListElement>): void => {
  const move = NEXT[e.key];
  if (!move || e.altKey || e.ctrlKey || e.metaKey) return;
  const rows = [
    ...e.currentTarget.querySelectorAll<HTMLElement>('[data-slot="nav-item-link"]'),
  ].filter((el) => el.closest('[data-slot="nav-list"]') === e.currentTarget);
  const at = rows.findIndex((el) => el === document.activeElement);
  if (at < 0 && e.key.startsWith('Arrow')) return;
  e.preventDefault();
  e.stopPropagation();
  rows[move(at, rows.length)]?.focus();
};
