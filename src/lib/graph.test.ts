import { describe, expect, it } from 'vitest';
import { cleanLinks, degreeMap, neighborhood, topHubs, type GraphLink } from './graph';

const nodes = ['a', 'b', 'c', 'd', 'e', 'alone'].map((id) => ({ id, label: id }));
const link = (pair: string): GraphLink => ({ source: pair[0]!, target: pair[1]! });
const links = ['ab', 'ba', 'ac', 'cd', 'de', 'aa', 'az'].map(link);
const ids = (depth?: number, id = 'a') =>
  neighborhood(nodes, links, id, depth).nodes.map((n) => n.id);

describe('graph helpers', () => {
  it('keeps one link for each pair and drops self links and unknown ends', () => {
    expect(cleanLinks(nodes, links)).toEqual(['ab', 'ac', 'cd', 'de'].map(link));
  });

  it('counts the linked nodes in both directions', () => {
    expect([...degreeMap(nodes, links).values()]).toEqual([2, 1, 2, 2, 1, 0]);
  });

  it('cuts a local graph of depth 1 to 3', () => {
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(ids(2)).toEqual(['a', 'b', 'c', 'd']);
    expect(ids(3)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(neighborhood(nodes, links, 'a').links).toEqual(['ab', 'ac'].map(link));
    expect(neighborhood(nodes, links, 'd').links).toEqual(['cd', 'de'].map(link));
    expect(ids(1, 'alone')).toEqual(['alone']);
    expect(ids(1, 'missing')).toEqual([]);
  });

  it('lists the top hubs, ties by id', () => {
    expect(topHubs(nodes, links)).toEqual(['a', 'c', 'd']);
    expect(topHubs(nodes, links, 1)).toEqual(['a']);
  });
});
