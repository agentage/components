'use client';

import * as React from 'react';
import { cleanLinks, degreeMap, type GraphLink, type GraphNode } from '../lib/graph';
import { useControlled } from '../lib/use-controlled';
import { cn } from '../lib/utils';
import { useClicks, useGraphRenderer } from './graph-3d.hooks';
import { useReducedMotion, useSameContent } from './graph-3d.theme';
import { resolveDisplay, type Graph3DDisplay, type Graph3DGroup } from './graph-3d.types';
import { Skeleton } from './skeleton';

export type { Graph3DDisplay, Graph3DForces, Graph3DGroup } from './graph-3d.types';

export interface Graph3DApi {
  /** Shows the whole graph, and again when a running layout ends: call it after a change of `nodes`. */
  fit: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export interface Graph3DProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue'
> {
  nodes: GraphNode[];
  links: GraphLink[];
  /** The colours of the groups, at most 8. A node in no listed group is neutral. */
  groups?: Graph3DGroup[];
  /** Group keys to hide. The layout stays; to hide a kind, filter `nodes`. */
  hiddenGroups?: string[];
  /** The selected node id. The camera flies to it and the nodes not linked to it go dim. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** A double click on a node, or Enter with a selected node. */
  onOpen?: (id: string) => void;
  /** Labels, sizes, arrows, rotation and forces. */
  display?: Graph3DDisplay;
  /** `fit`, `zoomIn` and `zoomOut` for buttons outside the graph. */
  apiRef?: React.Ref<Graph3DApi>;
}

const ZOOM = 0.78;
const TURN = 0.12;
const TURNS: Record<string, [number, number]> = {
  ArrowLeft: [TURN, 0],
  ArrowRight: [-TURN, 0],
  ArrowUp: [0, TURN],
  ArrowDown: [0, -TURN],
};
const NO_GROUPS: Graph3DGroup[] = [];
const count = (n: number, noun: string) => `${n.toLocaleString('en')} ${noun}${n === 1 ? '' : 's'}`;

/** A 3D force graph of linked nodes, drawn with WebGL. */
export const Graph3D = React.forwardRef<HTMLDivElement, Graph3DProps>((props, ref) => {
  const { nodes, links, groups = NO_GROUPS, hiddenGroups, display, apiRef, ...more } = props;
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    onOpen,
    onKeyDown,
    className,
    ...rest
  } = more;
  const [value, setValue] = useControlled<string | null>(valueProp, defaultValue, onValueChange);
  const [tip, setTip] = React.useState<{ id: string; x: number; y: number } | null>(null);
  const box = React.useRef<HTMLDivElement>(null);
  const pointer = React.useRef({ x: 0, y: 0 });
  const summaryId = React.useId();
  const still = useReducedMotion();
  const shape = useSameContent({ display: resolveDisplay(display), hidden: hiddenGroups ?? [] });
  const view = React.useMemo(
    () => ({ display: shape.display, hidden: new Set(shape.hidden), selected: value, still }),
    [shape, value, still]
  );
  const onClick = useClicks(setValue, onOpen);
  const onHover = (id: string | null) => setTip(id ? { id, ...pointer.current } : null);
  const [renderer, failed] = useGraphRenderer(box, {
    ...{ nodes, links, view, groups: useSameContent(groups) },
    events: { onClick, onHover },
  });
  const zoom = (factor: number) => renderer?.zoom(factor);
  React.useImperativeHandle(apiRef, () => ({
    fit: () => renderer?.fit(),
    zoomIn: () => zoom(ZOOM),
    zoomOut: () => zoom(1 / ZOOM),
  }));
  const degrees = React.useMemo(() => degreeMap(nodes, links), [nodes, links]);
  const total = React.useMemo(() => cleanLinks(nodes, links).length, [nodes, links]);
  const describe = (id: string | null) => {
    const node = nodes.find((n) => n.id === id);
    return node && { label: node.label, links: count(degrees.get(node.id) ?? 0, 'link') };
  };
  const [selected, pointed] = [describe(value), describe(tip?.id ?? null)];

  const press = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const turn = TURNS[event.key];
    if (turn) renderer?.rotate(...turn);
    else if (event.key === '+' || event.key === '=') zoom(ZOOM);
    else if (event.key === '-') zoom(1 / ZOOM);
    else if (event.key === 'Enter' && value) onOpen?.(value);
    else if (event.key === 'Escape' && value) setValue(null);
    else return;
    event.preventDefault();
  };
  return (
    // The graph is one keyboard widget: the arrows, plus, minus, Enter and Escape act on it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={ref}
      role="application"
      aria-label="3D graph"
      aria-describedby={summaryId}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="graph-3d"
      {...rest}
      className={cn('focus-ring relative h-96 overflow-hidden bg-background', className)}
      onKeyDown={press}
    >
      <p id={summaryId} className="sr-only">
        {`${count(nodes.length, 'node')}, ${count(total, 'link')}. `}
        {selected ? `Selected: ${selected.label}, ${selected.links}.` : 'No node is selected.'}
      </p>
      <div
        ref={box}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        onPointerDownCapture={() => renderer?.setWheelZoom(true)}
        onPointerMoveCapture={(event) => {
          const { left, top } = event.currentTarget.getBoundingClientRect();
          pointer.current = { x: event.clientX - left, y: event.clientY - top };
        }}
        onPointerLeave={() => {
          renderer?.setWheelZoom(false);
          renderer?.pointerLeft();
        }}
      />
      {!renderer && !failed && <Skeleton className="absolute inset-0 rounded-none" />}
      {failed && (
        <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-ui text-muted-foreground">
          The 3D graph cannot start. This browser has no WebGL, or the 3D code did not load.
        </p>
      )}
      {tip && pointed && (
        <div
          className="pointer-events-none absolute z-10 max-w-52 rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground"
          style={{
            left: `min(${String(tip.x + 14)}px, 100% - 13rem)`,
            top: Math.max(tip.y - 44, 6),
          }}
          data-slot="graph-3d-tooltip"
        >
          <span className="block truncate">{pointed.label}</span>
          <span className="block text-2xs text-muted-foreground">{pointed.links}</span>
        </div>
      )}
    </div>
  );
});
Graph3D.displayName = 'Graph3D';
