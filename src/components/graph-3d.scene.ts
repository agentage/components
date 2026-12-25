import { withAlpha } from '../lib/css-color';
import { cleanLinks, neighborMap, topHubs, type GraphLink, type GraphNode } from '../lib/graph';
import { type GraphView } from './graph-3d.types';

const TAG_FACTOR = 4;
const MAX_LABELS = 26;

export interface GraphIndex {
  nodes: Map<string, GraphNode>;
  links: GraphLink[];
  near: Map<string, Set<string>>;
  /** For each id, how many nodes its links join, itself included. */
  clusters: Map<string, number>;
}

const clusterSizes = (near: GraphIndex['near']): Map<string, number> => {
  const sizes = new Map<string, number>();
  for (const start of near.keys()) {
    if (sizes.has(start)) continue;
    const found = new Set([start]);
    // A set also visits the ids added while it is read.
    for (const id of found) near.get(id)?.forEach((other) => found.add(other));
    found.forEach((id) => sizes.set(id, found.size));
  }
  return sizes;
};

export const indexGraph = (nodes: GraphNode[], links: GraphLink[]): GraphIndex => {
  const near = neighborMap(nodes, links);
  return {
    nodes: new Map(nodes.map((n) => [n.id, n])),
    links: cleanLinks(nodes, links),
    near,
    clusters: clusterSizes(near),
  };
};

export const nodeWeight = (index: GraphIndex, node: GraphNode): number =>
  node.size ?? (1 + (index.near.get(node.id)?.size ?? 0)) * (node.kind === 'tag' ? TAG_FACTOR : 1);

export const isHidden = (view: GraphView, node?: GraphNode): boolean =>
  !node || (node.group !== undefined && view.hidden.has(node.group));

/** The node in focus: the selected one, else the pointed one. Everything not linked to it is dim. */
const focusOf = (index: GraphIndex, view: GraphView, hovered: string | null): string | null =>
  [view.selected, hovered].find((id) => id && !isHidden(view, index.nodes.get(id))) ?? null;

export interface GraphPaint {
  node: (node: GraphNode) => string;
  link: (source: string, target: string) => string;
}

export const paintOf = (index: GraphIndex, view: GraphView, hovered: string | null): GraphPaint => {
  const { neutral, text, groups } = view.palette;
  const focus = focusOf(index, view, hovered);
  const isLit = (id: string) => !focus || id === focus || !!index.near.get(focus)?.has(id);
  return {
    node: (node) => {
      const color = groups.get(node.group ?? '') ?? neutral;
      if (!isLit(node.id)) return withAlpha(color, 0.14);
      return node.kind === 'unresolved' ? withAlpha(color, 0.45) : color;
    },
    link: (source, target) => {
      if (focus && (source === focus || target === focus)) return withAlpha(text, 0.7);
      return withAlpha(neutral, focus ? 0.08 : 0.5);
    },
  };
};

/** Ids to name, the most important first: selected, pointed, their neighbours or the hubs. */
export const labelIds = (index: GraphIndex, view: GraphView, hovered: string | null): string[] => {
  const { labels } = view.display;
  if (labels === 'none') return [];
  const shown = [...index.nodes.values()].filter((n) => !isHidden(view, n));
  const focus = focusOf(index, view, hovered);
  const degree = (id: string) => index.near.get(id)?.size ?? 0;
  const near = focus ? [...(index.near.get(focus) ?? [])] : [];
  const rest = focus ? near.sort((a, b) => degree(b) - degree(a)) : topHubs(shown, index.links);
  const first = [view.selected, hovered, ...rest].filter((id) => id !== null);
  const ids = labels === 'all' ? [...first, ...shown.map((n) => n.id)] : first;
  const unique = [...new Set(ids)].filter((id) => !isHidden(view, index.nodes.get(id)));
  return labels === 'all' ? unique : unique.slice(0, MAX_LABELS);
};

export interface LabelBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Which boxes to show so that none overlaps an earlier one; null is a label behind the camera. */
export const placeLabels = (boxes: (LabelBox | null)[]): boolean[] => {
  const placed: LabelBox[] = [];
  return boxes.map((b) => {
    const hit = (p: LabelBox) =>
      Math.abs(p.x - b!.x) * 2 < p.width + b!.width &&
      Math.abs(p.y - b!.y) * 2 < p.height + b!.height;
    if (!b || placed.some(hit)) return false;
    placed.push(b);
    return true;
  });
};
