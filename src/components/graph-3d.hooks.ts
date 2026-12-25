'use client';

import * as React from 'react';
import type { GraphLink, GraphNode } from '../lib/graph';
import { readPalette, useTheme } from './graph-3d.theme';
import type {
  CreateGraphRenderer,
  Graph3DGroup,
  GraphPalette,
  GraphRenderer,
  GraphRendererEvents,
  GraphView,
} from './graph-3d.types';

type Box = React.RefObject<HTMLDivElement | null>;

const useSize = (box: Box, renderer: GraphRenderer | null) =>
  React.useEffect(() => {
    const el = box.current;
    if (!el || !renderer) return;
    const read = () =>
      el.clientWidth && el.clientHeight && renderer.resize(el.clientWidth, el.clientHeight);
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [box, renderer]);

export interface GraphInput {
  nodes: GraphNode[];
  links: GraphLink[];
  groups: Graph3DGroup[];
  view: Omit<GraphView, 'palette'>;
  events: GraphRendererEvents;
}

/** Loads the 3D code after mount, so no other component and no server render pulls it in. */
const useRenderer = (box: Box, first: () => GraphView | null, events: GraphRendererEvents) => {
  const [renderer, setRenderer] = React.useState<GraphRenderer | null>(null);
  const [failed, setFailed] = React.useState(false);
  const latest = React.useRef({ first, events });
  React.useLayoutEffect(() => {
    latest.current = { first, events };
  });
  React.useEffect(() => {
    let live = true;
    let made: GraphRenderer | undefined;
    const start = ({ createGraphRenderer }: { createGraphRenderer: CreateGraphRenderer }) => {
      const view = latest.current.first();
      if (!live || !box.current || !view) return;
      made = createGraphRenderer(box.current, view, {
        onHover: (id) => latest.current.events.onHover(id),
        onClick: (id, event) => latest.current.events.onClick(id, event),
      });
      setRenderer(made);
    };
    import('./graph-3d.renderer').then(start).catch(() => live && setFailed(true));
    return () => {
      live = false;
      made?.destroy();
      setRenderer(null);
    };
  }, [box]);
  return [renderer, failed] as const;
};

export const useGraphRenderer = (box: Box, input: GraphInput) => {
  const { nodes, links, groups, view, events } = input;
  const palette = React.useRef<GraphPalette | null>(null);
  const theme = useTheme();
  React.useEffect(() => {
    if (box.current) palette.current = readPalette(box.current, groups);
  }, [box, groups, theme]);
  const full = () => palette.current && { ...view, palette: palette.current };
  const [renderer, failed] = useRenderer(box, full, events);
  useSize(box, renderer);
  React.useEffect(() => renderer?.setData(nodes, links), [renderer, nodes, links]);
  React.useEffect(() => {
    if (palette.current) renderer?.setView({ ...view, palette: palette.current });
  }, [renderer, view, groups, theme]);
  return [renderer, failed] as const;
};

const DOUBLE_MS = 400;
const DOUBLE_PX = 6;

/** The second click of a pair opens the node of the first: the camera moves between the two. */
export const useClicks = (select: (id: string | null) => void, open?: (id: string) => void) => {
  const last = React.useRef<{ id: string; event: MouseEvent } | null>(null);
  return (id: string | null, event: MouseEvent) => {
    const first = last.current;
    last.current = null;
    if (first && event.timeStamp - first.event.timeStamp < DOUBLE_MS) {
      const { clientX, clientY } = first.event;
      const moved = Math.hypot(event.clientX - clientX, event.clientY - clientY);
      if (moved < DOUBLE_PX) return open?.(first.id);
    }
    if (id) last.current = { id, event };
    select(id);
  };
};
