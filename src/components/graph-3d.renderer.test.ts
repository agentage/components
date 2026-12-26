import { EventDispatcher, Group, Mesh, PerspectiveCamera, Scene, Sprite, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGraphRenderer } from './graph-3d.renderer';
import { resolveDisplay, type GraphView } from './graph-3d.types';

const lib = vi.hoisted(() => ({ make: (): unknown => null }));
vi.mock('3d-force-graph', () => ({
  default: function ForceGraph() {
    return lib.make();
  },
}));
vi.mock('three-spritetext', () => ({
  default: function Label() {
    return new Sprite();
  },
}));

type Call = (...args: never[]) => unknown;

/** Setters chain and keep their value in `set`; the parts the renderer reads are real. */
const fakeGraph = () => {
  const set: Record<string, unknown> = {};
  const forces: Record<string, unknown> = {};
  const charge = { strength: vi.fn(), distance: vi.fn() };
  const engine = Object.assign(new Group(), { resetCountdown: vi.fn(), tickFrame: vi.fn() });
  const scene = new Scene().add(engine);
  const controls = Object.assign(new EventDispatcher<Record<string, object>>(), {
    target: new Vector3(),
    dollyIn: vi.fn(),
    rotateLeft: vi.fn(),
    rotateUp: vi.fn(),
  });
  const camera = new PerspectiveCamera(50, 1, 0.1, 10_000);
  camera.position.z = 500;
  const own = {
    scene: () => scene,
    controls: () => controls,
    camera: () => camera,
    cameraPosition: vi.fn(),
    renderer: () => ({ forceContextLoss: vi.fn() }),
    d3Force: (name: string, own?: unknown) => (own ? (forces[name] = own) : charge),
    _destructor: vi.fn(),
  };
  const graph: object = new Proxy(own, {
    get: (target, name: string) =>
      Reflect.get(target, name) ??
      ((...args: unknown[]) => (args.length ? ((set[name] = args[0]), graph) : set[name])),
  });
  const call = (name: string, ...args: unknown[]) => (set[name] as Call)(...(args as never[]));
  return { ...own, graph, set, call, engine, scene, controls, forces, charge };
};

const view = (more: Partial<GraphView> = {}): GraphView => ({
  display: resolveDisplay(),
  palette: {
    background: '#000000',
    text: '#ffffff',
    neutral: '#888888',
    accent: '#ff0000',
    groups: new Map([['x', '#0000ff']]),
  },
  hidden: new Set(),
  selected: null,
  still: false,
  ...more,
});
const nodes = [
  { id: 'a', label: 'A', group: 'x' },
  { id: 'b', label: 'B' },
  { id: 't', label: '#t', kind: 'tag' as const },
];
const links = [
  { source: 'a', target: 'b' },
  { source: 'a', target: 't' },
];

let fake: ReturnType<typeof fakeGraph>;
const mount = document.createElement('div');
const events = { onHover: vi.fn(), onClick: vi.fn() };
const simsOf = () => (fake.set.graphData as { nodes: { id: string }[] }).nodes;
const start = (first = view()) => {
  const renderer = createGraphRenderer(mount, first, events);
  renderer.resize(800, 400);
  renderer.setData(nodes, links);
  return renderer;
};
const drawFrame = () => (fake.scene.onBeforeRender as Call)();

beforeEach(() => {
  fake = fakeGraph();
  lib.make = () => fake.graph;
});
afterEach(() => vi.clearAllMocks());

describe('graph renderer', () => {
  it('feeds clean data, keeps known nodes and restarts the layout only for a new shape', () => {
    const renderer = start();
    const first = fake.set.graphData;
    const [a] = simsOf();
    renderer.setData([{ ...nodes[0]!, label: 'New' }, ...nodes.slice(1)], [...links]);
    expect(fake.set.graphData).toBe(first);
    renderer.setData(nodes.slice(0, 2), links);
    expect(simsOf()).toHaveLength(2);
    expect(simsOf()[0]).toBe(a);
  });

  it('paints by the accessors and hides a group with its links', () => {
    const renderer = start();
    const [a, b, tag] = simsOf();
    expect(fake.call('nodeColor', a)).toBe('#0000ff');
    expect(fake.call('nodeThreeObject', tag)).toBeInstanceOf(Mesh);
    expect(fake.call('nodeThreeObject', a)).toBeNull();
    renderer.setView(view({ hidden: new Set(['x']) }));
    expect([a, b].map((n) => fake.call('nodeVisibility', n))).toEqual([false, true]);
    expect(fake.call('linkVisibility', { source: 'a', target: 'b' })).toBe(false);
  });

  it('frames the graph once, then only while the user has not moved the camera', () => {
    start();
    fake.call('onEngineTick');
    fake.call('onEngineTick');
    expect(fake.cameraPosition).toHaveBeenCalledTimes(1);
    fake.controls.dispatchEvent({ type: 'start' });
    fake.call('onEngineStop');
    expect(fake.cameraPosition).toHaveBeenCalledTimes(1);
  });

  it('fits nodes without links too, and again when the size changes', () => {
    const renderer = start();
    renderer.setData([...nodes, { id: 'far', label: 'Far' }], links);
    simsOf().forEach((sim, i) => Object.assign(sim, { x: i === 3 ? 900 : 0, y: 0, z: 0 }));
    const distance = () => {
      const [from, to] = fake.cameraPosition.mock.lastCall as [Vector3, Vector3];
      return from.distanceTo(to);
    };
    fake.call('onEngineTick');
    const wide = distance();
    expect(wide).toBeGreaterThan(675 / Math.sin((25 * Math.PI) / 180));
    renderer.resize(200, 400);
    expect(distance()).toBeGreaterThan(wide);
    fake.controls.dispatchEvent({ type: 'start' });
    renderer.resize(800, 400);
    expect(fake.cameraPosition).toHaveBeenCalledTimes(2);
  });

  it('fits new data on its first tick and at its end, also with a selection', () => {
    const renderer = start(view({ selected: 'a' }));
    fake.call('onEngineTick');
    fake.controls.dispatchEvent({ type: 'start' });
    renderer.setData(nodes.slice(0, 2), links);
    renderer.fit();
    expect(fake.cameraPosition).toHaveBeenCalledTimes(1);
    simsOf().forEach((sim, i) => Object.assign(sim, { x: i * 100, y: 0, z: 0 }));
    fake.call('onEngineTick');
    fake.call('onEngineStop');
    expect(fake.cameraPosition).toHaveBeenCalledTimes(3);
    expect(fake.cameraPosition.mock.lastCall?.[1]).toMatchObject({ x: 50 });
  });

  it('pulls loose nodes to the center and repels them less', () => {
    start().setData([...nodes, { id: 'alone', label: 'Alone' }], links);
    const sims = simsOf() as { id: string; x: number; vx?: number }[];
    const strength = fake.charge.strength.mock.calls
      .map(([value]) => value as unknown)
      .find((value) => typeof value === 'function') as (sim: object) => number;
    expect([strength(sims[0]!), strength(sims[3]!)]).toEqual([-50, -10]);
    const gather = fake.forces.gather as ((alpha: number) => void) & { initialize: Call };
    gather.initialize(...([sims] as never[]));
    sims.forEach((sim) => Object.assign(sim, { x: 100 }));
    gather(1);
    expect(sims[0]!.vx).toBeCloseTo(-2.5);
    expect(sims[3]!.vx).toBeCloseTo(-7.5);
  });

  it('flies to a new selection, and jumps when motion is reduced', () => {
    const renderer = start();
    fake.call('onEngineTick');
    renderer.setView(view({ selected: 'a' }));
    expect(fake.cameraPosition.mock.lastCall?.[2]).toBe(700);
    renderer.setView(view({ selected: 'b', still: true }));
    expect(fake.cameraPosition.mock.lastCall?.[2]).toBe(0);
    expect(fake.controls).toMatchObject({ autoRotate: false });
  });

  it('reports hover and clicks, and stops the rotation under the pointer', () => {
    start();
    const click = new MouseEvent('click');
    fake.call('onNodeHover', simsOf()[1]);
    expect(events.onHover).toHaveBeenCalledWith('b');
    expect(fake.controls).toMatchObject({ autoRotate: false });
    fake.call('onNodeClick', simsOf()[0], click);
    fake.call('onLinkClick', {}, click);
    fake.call('onBackgroundClick', click);
    expect(events.onClick.mock.calls.map(([id]) => id as unknown)).toEqual(['a', null, null]);
  });

  it('places new objects of a settled graph before the frame', () => {
    start();
    fake.engine.add(Object.assign(new Mesh(), { visible: false }));
    drawFrame();
    expect(fake.engine.tickFrame).not.toHaveBeenCalled();
    fake.call('onEngineStop');
    drawFrame();
    expect(fake.engine.tickFrame).toHaveBeenCalledTimes(1);
  });

  it('restarts the layout when a force changes', () => {
    const renderer = start();
    fake.call('onEngineStop');
    expect(fake.set.cooldownTicks).toBe(0);
    renderer.setView(view({ display: resolveDisplay({ forces: { repel: 2 } }) }));
    expect(fake.set.cooldownTicks).toBe(200);
  });

  it('zooms and rotates as a user action, and cleans up', () => {
    const renderer = start();
    renderer.zoom(0.8);
    renderer.rotate(0.1, 0);
    renderer.setWheelZoom(true);
    expect(fake.controls.dollyIn).toHaveBeenCalledWith(0.8);
    expect(fake.controls.rotateLeft).toHaveBeenCalledWith(0.1);
    expect(fake.controls).toMatchObject({ enableZoom: true });
    renderer.destroy();
    expect(fake._destructor).toHaveBeenCalledTimes(1);
  });
});
