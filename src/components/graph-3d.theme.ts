'use client';

import * as React from 'react';
import { cssToHex } from '../lib/css-color';
import type { Graph3DGroup, GraphPalette } from './graph-3d.types';

/** The same reference while the content is the same, so a literal in JSX does not redraw the graph. */
export const useSameContent = <T>(value: T): T => {
  const key = JSON.stringify([value]);
  return React.useMemo(() => (JSON.parse(key) as [T])[0], [key]);
};

const media = (query: string): MediaQueryList | undefined => window.matchMedia?.(query);
const REDUCED = '(prefers-reduced-motion: reduce)';
const DARK = '(prefers-color-scheme: dark)';

const subscribe = (notify: () => void) => {
  const lists = [media(REDUCED), media(DARK)];
  lists.forEach((list) => list?.addEventListener('change', notify));
  const theme = new MutationObserver(notify);
  theme.observe(document.documentElement, { attributeFilter: ['data-theme', 'class'] });
  return () => {
    lists.forEach((list) => list?.removeEventListener('change', notify));
    theme.disconnect();
  };
};

const themeKey = () => {
  const { className, dataset } = document.documentElement;
  return `${dataset.theme ?? ''} ${className} ${String(media(DARK)?.matches)}`;
};

export const useTheme = (): string => React.useSyncExternalStore(subscribe, themeKey, () => '');

export const useReducedMotion = (): boolean =>
  React.useSyncExternalStore(
    subscribe,
    () => !!media(REDUCED)?.matches,
    () => false
  );

/** The library tokens and the group colours as hex, read in the scope of `host`. */
export const readPalette = (host: HTMLElement, groups: Graph3DGroup[]): GraphPalette => {
  const token = (name: string) => cssToHex(`var(--color-${name})`, host);
  return {
    background: token('background'),
    text: token('foreground'),
    neutral: token('muted-foreground'),
    accent: token('primary'),
    groups: new Map(groups.map((g) => [g.key, cssToHex(g.color, host)])),
  };
};
