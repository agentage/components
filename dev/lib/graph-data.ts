import type { Graph3DGroup, GraphLink, GraphNode } from '../../src';

const FOLDERS = [
  { key: 'research', color: '#338ced', size: 62 },
  { key: 'features', color: '#e76624', size: 46 },
  { key: 'specs', color: '#00a888', size: 34 },
  { key: 'tasks', color: '#d28e05', size: 26 },
  { key: 'templates', color: '#e24d8b', size: 16 },
  { key: 'inbox', color: '#9887ef', size: 12 },
];

export const GROUPS: Graph3DGroup[] = FOLDERS.map(({ key, color }) => ({
  key,
  color,
  label: key.charAt(0).toUpperCase() + key.slice(1),
}));

let seed = 11;
/** Seeded, so the sample is the same on each load. */
const random = (): number => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = (ids: string[]): string => ids[Math.floor(random() * ids.length)]!;

const buildSample = () => {
  const nodes: GraphNode[] = [{ id: 'home', label: 'Home' }];
  const links: GraphLink[] = [];
  for (const { key, size } of FOLDERS) {
    const index = `${key}/index`;
    nodes.push({ id: index, label: `${key} index`, group: key });
    links.push({ source: 'home', target: index });
    const topics = Array.from({ length: Math.ceil(size / 12) }, (_, i) => `${key}/topic-${i + 1}`);
    for (const id of topics) {
      nodes.push({ id, label: id.slice(key.length + 1), group: key });
      links.push({ source: index, target: id });
    }
    for (let i = 1; i < size - topics.length; i++) {
      const id = `${key}/note-${i}`;
      nodes.push({ id, label: `note ${i}`, group: key });
      if (random() < 0.95) links.push({ source: id, target: pick(topics) });
      if (random() < 0.2) links.push({ source: id, target: pick(nodes.map((n) => n.id)) });
    }
  }
  for (const label of ['#decision', '#draft']) {
    const notes = nodes.filter((n) => n.group && random() < 0.05);
    nodes.push({ id: label, label, kind: 'tag' });
    links.push(...notes.map((n) => ({ source: label, target: n.id })));
  }
  nodes.push({ id: 'missing', label: 'not written yet', kind: 'unresolved' });
  links.push({ source: 'specs/topic-1', target: 'missing' });
  return { nodes, links };
};

export const SAMPLE = buildSample();
