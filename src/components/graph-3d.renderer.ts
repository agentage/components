import type { GraphLink, GraphNode } from '../lib/graph';
import { GraphCamera } from './graph-3d.camera';
import {
  applyForces,
  applyLook,
  createGraph,
  drawTags,
  endId,
  isTag,
  placeNewObjects,
  type Graph,
} from './graph-3d.engine';
import { GraphOverlay, type SimNode } from './graph-3d.objects';
import { indexGraph, isHidden, labelIds, nodeWeight, paintOf } from './graph-3d.scene';
import type {
  CreateGraphRenderer,
  GraphRenderer,
  GraphRendererEvents,
  GraphView,
} from './graph-3d.types';

const LAYOUT_TICKS = 200;

const changed = (a: unknown, b: unknown): boolean => JSON.stringify(a) !== JSON.stringify(b);

class ForceRenderer implements GraphRenderer {
  private readonly graph: Graph;
  private readonly camera: GraphCamera;
  private readonly overlay = new GraphOverlay();
  private index = indexGraph([], []);
  private sims = new Map<string, SimNode>();
  private hovered: string | null = null;
  /** The camera shows the current data. */
  private framed = false;
  /** Shows the whole graph, also with a selected node. */
  private whole = false;
  private settled = false;
  /** The new data has its first places. */
  private placed = false;

  constructor(
    private readonly mount: HTMLElement,
    private view: GraphView,
    private readonly events: GraphRendererEvents
  ) {
    this.graph = createGraph(mount);
    this.camera = new GraphCamera(this.graph);
    this.setUp();
    this.listen();
    applyForces(this.graph, view.display.forces);
    this.style();
  }

  private setUp(): void {
    const scene = this.graph.scene();
    scene.add(this.overlay.group);
    scene.onBeforeRender = () => {
      const { width, height } = this.camera.size;
      if (this.settled) placeNewObjects(this.graph);
      this.camera.updateFog();
      this.overlay.update(this.camera.camera, width, height);
    };
  }

  private listen(): void {
    const click = (id: string | null, event: MouseEvent) => this.events.onClick(id, event);
    this.graph
      .onNodeHover((n) => this.hover(n?.id ?? null))
      .onNodeClick((n, event) => click(n.id, event))
      .onLinkClick((_, event) => click(null, event))
      .onBackgroundClick((event) => click(null, event))
      .onEngineTick(() => {
        this.placed = true;
        if (!this.framed) this.frame(false);
      })
      .onEngineStop(() => this.settle());
  }

  private startLayout(): void {
    this.settled = false;
    this.graph.cooldownTicks(LAYOUT_TICKS);
  }

  private settle(): void {
    if (this.settled) return;
    this.settled = true;
    this.graph.cooldownTicks(0);
    if (!this.camera.touched) this.frame(true);
  }

  setData(nodes: GraphNode[], links: GraphLink[]): void {
    const { nodes: oldNodes, links: oldLinks } = this.index;
    this.index = indexGraph(nodes, links);
    const ids = [...this.index.nodes.keys()];
    if (!ids.some((id) => this.sims.has(id))) this.framed = this.camera.touched = false;
    this.sims = new Map(ids.map((id) => [id, this.simOf(id)]));
    this.style();
    if (!changed([...oldNodes.keys()], ids) && !changed(oldLinks, this.index.links)) return;
    const copies = this.index.links.map((l) => ({ ...l }));
    this.startLayout();
    this.placed = false;
    this.graph.graphData({ nodes: [...this.sims.values()], links: copies });
  }

  /** Keeps the object of a known id, so a filter does not start the layout from zero. */
  private simOf(id: string): SimNode {
    const node = this.index.nodes.get(id)!;
    const cluster = this.index.clusters.get(id) ?? 1;
    return Object.assign(this.sims.get(id) ?? { id, radius: 1 }, { node, cluster });
  }

  setView(view: GraphView): void {
    const { selected, display } = this.view;
    this.view = view;
    if (view.selected !== selected) this.whole = false;
    this.style();
    if (changed(display.forces, view.display.forces)) {
      this.startLayout();
      applyForces(this.graph, view.display.forces);
      // `d3ReheatSimulation` throws in this version of the library; the same data also reheats.
      this.graph.graphData(this.graph.graphData());
    }
    if (view.selected && view.selected !== selected && this.framed) this.frame(true);
  }

  private style(): void {
    const { display, palette, still } = this.view;
    for (const sim of this.sims.values())
      sim.radius = Math.cbrt(nodeWeight(this.index, sim.node)) * display.nodeSize;
    const shown = (end: string | SimNode) => !isHidden(this.view, this.index.nodes.get(endId(end)));
    this.camera.still = still;
    this.camera.fog.color.set(palette.background);
    this.camera.controls.autoRotateSpeed = display.rotateSpeed;
    applyLook(this.graph, this.view, this.sims.size, shown);
    this.paint();
  }

  /** The part that a hover changes: colours, labels, the ring. */
  private paint(): void {
    const { palette, display, still } = this.view;
    const paint = paintOf(this.index, this.view, this.hovered);
    this.graph
      .nodeColor((n) => paint.node(n.node))
      .linkColor((l) => paint.link(endId(l.source), endId(l.target)));
    if ([...this.sims.values()].some(isTag)) drawTags(this.graph, paint.node);
    const named = labelIds(this.index, this.view, this.hovered).map((id) => this.sims.get(id)!);
    this.overlay.set(named, this.selected(), palette);
    this.camera.controls.autoRotate = display.autoRotate && !still && !this.hovered;
  }

  private hover(id: string | null): void {
    this.hovered = id;
    this.paint();
    this.events.onHover(id);
  }

  private selected(): SimNode | undefined {
    const sim = this.sims.get(this.view.selected ?? '');
    return sim && !isHidden(this.view, sim.node) ? sim : undefined;
  }

  private near(id: string): SimNode[] {
    return [...(this.index.near.get(id) ?? [])].map((other) => this.sims.get(other)!);
  }

  private shownNodes(): SimNode[] {
    return [...this.sims.values()].filter((s) => !isHidden(this.view, s.node));
  }

  /** The selected node, else the whole graph. */
  private frame(animate: boolean): void {
    this.framed = true;
    this.camera.touched = false;
    const selected = this.whole ? undefined : this.selected();
    if (!selected) return this.camera.fit(this.shownNodes(), animate);
    this.camera.measure(this.shownNodes());
    this.camera.flyTo(selected, this.near(selected.id), animate);
  }

  resize(width: number, height: number): void {
    this.camera.size = { width, height };
    this.graph.width(width).height(height);
    if (this.framed && !this.camera.touched) this.frame(true);
  }

  /** At once, or on the first tick of new data, and again when a running layout ends. */
  fit(): void {
    this.whole = true;
    this.framed = false;
    if (this.placed) this.frame(true);
  }

  zoom = (factor: number): void => this.camera.zoom(factor);
  rotate = (left: number, up: number): void => this.camera.rotate(left, up);

  setWheelZoom(on: boolean): void {
    this.camera.controls.enableZoom = on;
  }

  /** The library keeps the last pointer place, so a node could stay pointed after the pointer left. */
  pointerLeft(): void {
    const away = new PointerEvent('pointermove', { clientX: -1e5, clientY: -1e5 });
    this.mount.querySelector('.scene-container')?.dispatchEvent(away);
  }

  destroy(): void {
    this.overlay.clear();
    this.graph._destructor();
    this.graph.renderer().forceContextLoss();
    this.mount.replaceChildren();
  }
}

export const createGraphRenderer: CreateGraphRenderer = (mount, view, events) =>
  new ForceRenderer(mount, view, events);
