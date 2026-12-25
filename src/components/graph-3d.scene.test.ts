import { describe, expect, it } from 'vitest';
import type { GraphLink, GraphNode } from '../lib/graph';
import { indexGraph, isHidden, labelIds, nodeWeight, paintOf, placeLabels } from './graph-3d.scene';
import { resolveDisplay, type GraphView } from './graph-3d.types';

const node = (id: string, more: Partial<GraphNode> = {}): GraphNode => ({ id, label: id, ...more });
const link = (pair: string): GraphLink => ({ source: pair[0]!, target: pair[1]! });
const nodes = [
  node('a', { group: 'x' }),
  node('b', { group: 'y' }),
  node('c'),
  node('t', { kind: 'tag', group: 'other' }),
  node('u', { kind: 'unresolved' }),
];
const index = indexGraph(nodes, ['ab', 'ac', 'bt'].map(link));
const [a, b, c, t, u] = nodes as [GraphNode, GraphNode, GraphNode, GraphNode, GraphNode];
const palette = {
  background: '#000000',
  text: '#ffffff',
  neutral: '#888888',
  accent: '#ff0000',
  groups: new Map([['x', '#0000ff']]),
};
const view = (more: Partial<GraphView> = {}, labels?: 'all' | 'none'): GraphView => ({
  display: resolveDisplay({ labels }),
  palette,
  hidden: new Set(),
  selected: null,
  still: false,
  ...more,
});

describe('graph scene', () => {
  it('fills the display defaults and ignores undefined', () => {
    const display = resolveDisplay({ nodeSize: undefined, arrows: true, forces: { repel: 4 } });
    expect(display).toMatchObject({ nodeSize: 1.8, arrows: true, labels: 'hubs' });
    expect(display.forces).toEqual({ center: 0.1, repel: 4, link: 0.5, distance: 30 });
  });

  it('weighs a node by its links, a tag more, and takes a given size', () => {
    const weights = [a, c, t, node('a', { size: 7 })].map((n) => nodeWeight(index, n));
    expect(weights).toEqual([3, 2, 8, 7]);
  });

  it('hides the listed groups and unknown nodes', () => {
    const hidden = view({ hidden: new Set(['x']) });
    expect([a, b, c, undefined].map((n) => isHidden(hidden, n))).toEqual([
      true,
      false,
      false,
      true,
    ]);
  });

  it('paints groups, neutral for an unlisted group, and a ghost for an unresolved node', () => {
    const paint = paintOf(index, view(), null);
    expect([a, b, t, u].map(paint.node)).toEqual(['#0000ff', '#888888', '#888888', '#88888873']);
    expect(paint.link('a', 'b')).toBe('#88888880');
  });

  it('dims all that is not linked to the selected node, else to the pointed one', () => {
    const paint = paintOf(index, view({ selected: 'a' }), 't');
    expect([a, c, t].map(paint.node)).toEqual(['#0000ff', '#888888', '#88888824']);
    expect(paint.link('a', 'b')).toBe('#ffffffb3');
    expect(paint.link('b', 't')).toBe('#88888814');
    expect(paintOf(index, view(), 't').node(a)).toBe('#0000ff24');
    const hidden = view({ selected: 'a', hidden: new Set(['x']) });
    expect(paintOf(index, hidden, null).node(t)).toBe('#888888');
  });

  it('names the hubs, or the node in focus first and then its neighbours', () => {
    expect(labelIds(index, view(), null)).toEqual(['a', 'b']);
    expect(labelIds(index, view({ selected: 'c' }), 't')).toEqual(['c', 't', 'a']);
    expect(labelIds(index, view({ hidden: new Set(['x']) }), null)).toEqual([]);
    expect(labelIds(index, view({ selected: 't' }, 'all'), null)).toEqual([
      't',
      'b',
      'a',
      'c',
      'u',
    ]);
    expect(labelIds(index, view({ selected: 'a' }, 'none'), 'b')).toEqual([]);
  });

  it('drops a label that would cover an earlier one or is behind the camera', () => {
    const box = (x: number, y = 0) => ({ x, y, width: 20, height: 10 });
    expect(placeLabels([box(0), box(15), null, box(25), box(0, 12)])).toEqual([
      true,
      false,
      false,
      true,
      true,
    ]);
  });
});
