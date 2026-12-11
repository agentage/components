'use client';

import * as React from 'react';

export type DialogEdge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
type Rect = { x: number; y: number; w: number; h: number };
type Drag = { px: number; py: number; rect: Rect; edge: DialogEdge | 'move'; scale: number };

export const DIALOG_MIN = { w: 320, h: 180 };
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

// Rendered px per layout px: a CSS zoom or transform on an ancestor makes them differ.
const scaleOf = (el: HTMLElement): number => el.getBoundingClientRect().width / el.offsetWidth || 1;
const view = (scale: number) => ({ w: window.innerWidth / scale, h: window.innerHeight / scale });

/** Keeps the box at least the minimum size and wholly inside the viewport. */
export const fitRect = (r: Rect, scale = 1): Rect => {
  const v = view(scale);
  const w = clamp(r.w, Math.min(DIALOG_MIN.w, v.w), v.w);
  const h = clamp(r.h, Math.min(DIALOG_MIN.h, v.h), v.h);
  return { w, h, x: clamp(r.x, 0, v.w - w), y: clamp(r.y, 0, v.h - h) };
};

const resizeX = (r: Rect, edge: string, dx: number, v: { w: number }): Pick<Rect, 'x' | 'w'> => {
  const min = Math.min(DIALOG_MIN.w, v.w);
  if (edge.includes('e')) return { x: r.x, w: clamp(r.w + dx, min, v.w - r.x) };
  if (!edge.includes('w')) return { x: r.x, w: r.w };
  const x = clamp(r.x + dx, 0, r.x + r.w - min);
  return { x, w: r.x + r.w - x };
};

const resizeY = (r: Rect, edge: string, dy: number, v: { h: number }): Pick<Rect, 'y' | 'h'> => {
  const min = Math.min(DIALOG_MIN.h, v.h);
  if (edge.includes('s')) return { y: r.y, h: clamp(r.h + dy, min, v.h - r.y) };
  if (!edge.includes('n')) return { y: r.y, h: r.h };
  const y = clamp(r.y + dy, 0, r.y + r.h - min);
  return { y, h: r.y + r.h - y };
};

/** Moves one edge, or two for a corner; the opposite edges stay where they are. */
export const resizeRect = (r: Rect, edge: DialogEdge, dx: number, dy: number, scale = 1): Rect => {
  const v = view(scale);
  return { ...resizeX(r, edge, dx, v), ...resizeY(r, edge, dy, v) };
};

const nextRect = (d: Drag, x: number, y: number): Rect => {
  const dx = (x - d.px) / d.scale;
  const dy = (y - d.py) / d.scale;
  if (d.edge === 'move') return fitRect({ ...d.rect, x: d.rect.x + dx, y: d.rect.y + dy }, d.scale);
  return resizeRect(d.rect, d.edge, dx, dy, d.scale);
};

export const EDGE_CURSOR: Record<DialogEdge | 'move', string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
  move: 'move',
};

const startRect = (el: HTMLElement, scale: number): Rect => {
  const b = el.getBoundingClientRect();
  return { x: b.left / scale, y: b.top / scale, w: el.offsetWidth, h: el.offsetHeight };
};

/** The free box of a movable dialog: null (centred) until the first move, reset on each open. */
export const useDialogRect = (
  panel: React.RefObject<HTMLElement | null>,
  open: boolean,
  can: { draggable?: boolean; resizable?: boolean }
) => {
  const [rect, setRect] = React.useState<Rect | null>(null);
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setRect(null);
  }
  const begin = (edge: DialogEdge | 'move') => (e: React.PointerEvent<HTMLElement>) => {
    const el = panel.current;
    if (!el || e.button !== 0 || (edge === 'move' && (e.target as Element).closest('button')))
      return;
    e.preventDefault();
    const scale = scaleOf(el);
    const drag: Drag = { px: e.clientX, py: e.clientY, rect: startRect(el, scale), edge, scale };
    trackPointer(drag, setRect);
  };
  const nudge = (move: boolean, dx: number, dy: number): void => {
    const el = panel.current;
    if (!el) return;
    const scale = scaleOf(el);
    const r = rect ?? startRect(el, scale);
    setRect(
      move ? fitRect({ ...r, x: r.x + dx, y: r.y + dy }, scale) : resizeRect(r, 'se', dx, dy, scale)
    );
  };
  React.useEffect(() => {
    if (!open) return;
    // A smaller window pulls the free box back inside it.
    const refit = (): void =>
      setRect((r) => (r && panel.current ? fitRect(r, scaleOf(panel.current)) : r));
    window.addEventListener('resize', refit);
    return () => window.removeEventListener('resize', refit);
  }, [panel, open]);
  const nudgeRef = React.useRef(nudge);
  React.useLayoutEffect(() => {
    nudgeRef.current = nudge;
  });
  const { draggable, resizable } = can;
  React.useEffect(() => {
    const el = panel.current;
    if (!open || !el || (!draggable && !resizable)) return;
    const onKey = arrowKeys((m, dx, dy) => nudgeRef.current(m, dx, dy), { draggable, resizable });
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [panel, open, draggable, resizable]);
  return { rect, begin };
};

const ARROW: Record<string, [number, number]> = {
  ArrowLeft: [-16, 0],
  ArrowRight: [16, 0],
  ArrowUp: [0, -16],
  ArrowDown: [0, 16],
};

// Alt+arrows move the dialog 16 px, Alt+Shift+arrows resize it from the bottom-right corner.
const arrowKeys =
  (
    nudge: (move: boolean, dx: number, dy: number) => void,
    can: { draggable?: boolean; resizable?: boolean }
  ) =>
  (e: KeyboardEvent): void => {
    const step = ARROW[e.key];
    if (!step || !e.altKey || e.defaultPrevented) return;
    const move = !e.shiftKey;
    if (move ? !can.draggable : !can.resizable) return;
    e.preventDefault();
    nudge(move, step[0], step[1]);
  };

// On window, not on the handle: a fast pointer leaves a thin handle before any capture holds.
const trackPointer = (drag: Drag, set: (r: Rect) => void): void => {
  const body = document.body.style;
  const saved = { cursor: body.cursor, select: body.userSelect };
  body.cursor = EDGE_CURSOR[drag.edge];
  body.userSelect = 'none';
  const move = (e: PointerEvent): void => set(nextRect(drag, e.clientX, e.clientY));
  const end = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    body.cursor = saved.cursor;
    body.userSelect = saved.select;
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
};
