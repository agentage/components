'use client';

import type * as React from 'react';
import { EDGE_CURSOR, type DialogEdge } from './dialog.rect';

// Edges are 6 px strips, corners 12 px squares, half outside the panel border.
const PLACE: Record<DialogEdge, string> = {
  n: 'inset-x-2 -top-[3px] h-1.5',
  s: 'inset-x-2 -bottom-[3px] h-1.5',
  e: 'inset-y-2 -right-[3px] w-1.5',
  w: 'inset-y-2 -left-[3px] w-1.5',
  ne: '-top-[3px] -right-[3px] size-3',
  nw: '-top-[3px] -left-[3px] size-3',
  se: '-right-[3px] -bottom-[3px] size-3',
  sw: '-bottom-[3px] -left-[3px] size-3',
};

export interface DialogHandlesProps {
  begin: (edge: DialogEdge) => (e: React.PointerEvent<HTMLElement>) => void;
}

/** The eight resize handles of a resizable dialog; pointer only (Alt+Shift+arrows on the panel). */
export const DialogHandles = ({ begin }: DialogHandlesProps) =>
  (Object.keys(PLACE) as DialogEdge[]).map((edge) => (
    <div
      key={edge}
      aria-hidden="true"
      className={`absolute z-20 touch-none ${PLACE[edge]}`}
      style={{ cursor: EDGE_CURSOR[edge] }}
      onPointerDown={begin(edge)}
      data-slot="dialog-resize"
      data-edge={edge}
    />
  ));
