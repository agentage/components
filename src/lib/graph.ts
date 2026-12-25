export type GraphNodeKind = 'note' | 'tag' | 'attachment' | 'unresolved';

export interface GraphNode {
  id: string;
  label: string;
  /** Key of the colour group. */
  group?: string;
  /** Default `note`. A tag draws as a diamond, an unresolved node as a ghost. */
  kind?: GraphNodeKind;
  /** Weight of the node; the radius grows with its cube root. Default 1 plus the number of links. */
  size?: number;
}

export interface GraphLink {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

/** One link for each linked pair; links to an unknown node and links to itself are dropped. */
export const cleanLinks = (nodes: GraphNode[], links: GraphLink[]): GraphLink[] => {
  const known = new Set(nodes.map((n) => n.id));
  const pairs = new Map<string, GraphLink>();
  for (const { source, target } of links) {
    if (source === target || !known.has(source) || !known.has(target)) continue;
    const key = JSON.stringify(source < target ? [source, target] : [target, source]);
    if (!pairs.has(key)) pairs.set(key, { source, target });
  }
  return [...pairs.values()];
};

/** Id to the ids it links to, in both directions. */
export const neighborMap = (nodes: GraphNode[], links: GraphLink[]): Map<string, Set<string>> => {
  const map = new Map(nodes.map((n) => [n.id, new Set<string>()]));
  for (const { source, target } of cleanLinks(nodes, links)) {
    map.get(source)?.add(target);
    map.get(target)?.add(source);
  }
  return map;
};

/** Id to the number of nodes it links to, in both directions. */
export const degreeMap = (nodes: GraphNode[], links: GraphLink[]): Map<string, number> =>
  new Map([...neighborMap(nodes, links)].map(([id, near]) => [id, near.size]));

/** The local graph: the nodes at most `depth` links away from `id`, and the links between them. */
export const neighborhood = (
  nodes: GraphNode[],
  links: GraphLink[],
  id: string,
  depth = 1
): GraphData => {
  const near = neighborMap(nodes, links);
  const kept = new Set(near.has(id) ? [id] : []);
  let edge = [...kept];
  for (let step = 0; step < depth; step++) {
    edge = [...new Set(edge.flatMap((n) => [...(near.get(n) ?? [])]))].filter((n) => !kept.has(n));
    for (const n of edge) kept.add(n);
  }
  return {
    nodes: nodes.filter((n) => kept.has(n.id)),
    links: cleanLinks(nodes, links).filter((l) => kept.has(l.source) && kept.has(l.target)),
  };
};

/** Ids of the nodes with the most links, most first; a node with fewer than two links is no hub. */
export const topHubs = (nodes: GraphNode[], links: GraphLink[], count = 12): string[] =>
  [...degreeMap(nodes, links)]
    .filter(([, degree]) => degree > 1)
    .sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))
    .slice(0, count)
    .map(([id]) => id);
