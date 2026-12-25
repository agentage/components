import ForceGraph3D, { type ForceGraph3DInstance } from '3d-force-graph';
import type { Object3D } from 'three';
import type { GraphNode } from '../lib/graph';
import { buildTag, type SimNode } from './graph-3d.objects';
import type { Graph3DForces, GraphView } from './graph-3d.types';

/** The layout engine replaces the two ids with the node objects. */
export interface SimLink {
  source: string | SimNode;
  target: string | SimNode;
}
export type Graph = ForceGraph3DInstance<SimNode, SimLink>;

type Force = Partial<Record<'strength' | 'distance' | 'distanceMax', (value: number) => unknown>>;

const REPEL_SCALE = 5;
// Past this range nodes do not repel, else a node without links flies far out.
const REPEL_RANGE = 300;

export const createGraph = (mount: HTMLElement): Graph =>
  (new ForceGraph3D(mount, { controlType: 'orbit' }) as unknown as Graph)
    .showNavInfo(false)
    .enableNodeDrag(false)
    // The library writes a label as HTML, so the component draws its own tooltip.
    .nodeLabel(() => '')
    .linkLabel(() => '')
    .nodeRelSize(1)
    .nodeOpacity(1)
    .linkOpacity(1)
    .linkDirectionalArrowRelPos(1)
    .showPointerCursor((o) => !!o && 'node' in o)
    .warmupTicks(60);

export const applyForces = (graph: Graph, forces: Graph3DForces): void => {
  const force = (name: string) => graph.d3Force(name) as unknown as Force | undefined;
  force('charge')?.strength?.(-forces.repel * REPEL_SCALE);
  force('charge')?.distanceMax?.(REPEL_RANGE);
  force('link')?.distance?.(forces.distance);
  force('link')?.strength?.(forces.link);
  force('center')?.strength?.(forces.center);
};

export const endId = (end: string | SimNode): string => (typeof end === 'string' ? end : end.id);

export const applyLook = (
  graph: Graph,
  { palette, display }: GraphView,
  count: number,
  shown: (end: string | SimNode) => boolean
): void => {
  graph
    .backgroundColor(palette.background)
    .nodeResolution(count > 1000 ? 8 : 16)
    .nodeVal((n) => n.radius ** 3)
    .nodeVisibility((n) => shown(n))
    .linkVisibility((l) => shown(l.source) && shown(l.target))
    .linkWidth(display.linkThickness)
    .linkDirectionalArrowLength(display.arrows ? 3.5 : 0);
};

export const isTag = (sim: SimNode): boolean => sim.node.kind === 'tag';

/** Tags get their own object; every other node stays in the fast instanced drawing. */
export const drawTags = (graph: Graph, color: (node: GraphNode) => string): void => {
  graph
    .optimizeNodeRendering((n) => !isTag(n))
    .nodeThreeObjectExtend((n) => !isTag(n))
    .nodeThreeObject((n) => (isTag(n) ? buildTag(n.radius, color(n.node)) : null) as never);
};

interface Engine extends Object3D {
  resetCountdown: () => unknown;
  tickFrame: () => unknown;
}

/**
 * A new colour makes new objects, and the library places objects only while its engine runs.
 * So a settled graph takes one more frame; with a cooldown of 0 ticks no node moves.
 */
export const placeNewObjects = (graph: Graph): void => {
  const scene = graph.scene();
  const engine = scene.children.find((o): o is Engine => 'resetCountdown' in o);
  if (!engine?.children.some((o) => !o.visible)) return;
  engine.resetCountdown();
  engine.tickFrame();
  scene.updateMatrixWorld();
};
