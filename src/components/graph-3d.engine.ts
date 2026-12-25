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

type Force = Partial<
  Record<
    'strength' | 'distance' | 'distanceMax',
    (value: number | ((node: SimNode) => number)) => unknown
  >
>;

const REPEL_SCALE = 5;
const REPEL_RANGE = 300;
// With the full repel, many nodes without links make a sparse cloud larger than the linked part.
const ALONE_REPEL = 0.2;

/** Pulls each group of linked nodes to the center, the largest the least: no link holds it there. */
const gather = (strength: number) => {
  let sims: SimNode[] = [];
  const force = (alpha: number): void => {
    for (const sim of sims) {
      const pull = strength * alpha * (1 - sim.cluster / sims.length);
      sim.vx = (sim.vx ?? 0) - (sim.x ?? 0) * pull;
      sim.vy = (sim.vy ?? 0) - (sim.y ?? 0) * pull;
      sim.vz = (sim.vz ?? 0) - (sim.z ?? 0) * pull;
    }
  };
  return Object.assign(force, { initialize: (nodes: SimNode[]) => void (sims = nodes) });
};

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
  const repel = -forces.repel * REPEL_SCALE;
  force('charge')?.strength?.((sim) => (sim.cluster > 1 ? repel : repel * ALONE_REPEL));
  force('charge')?.distanceMax?.(REPEL_RANGE);
  force('link')?.distance?.(forces.distance);
  force('link')?.strength?.(forces.link);
  force('center')?.strength?.(forces.center);
  graph.d3Force('gather', gather(forces.center));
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
