import type { GraphLink, GraphNode } from '../lib/graph';

export interface Graph3DGroup {
  key: string;
  label: string;
  /** Any CSS colour, `var(--color-info)` included. */
  color: string;
}

export interface Graph3DForces {
  center: number;
  repel: number;
  link: number;
  distance: number;
}

export interface Graph3DDisplay {
  /** `hubs` (default) names the top hubs, the pointed and the selected node and their neighbours. */
  labels?: 'hubs' | 'all' | 'none';
  /** Default 1.8. */
  nodeSize?: number;
  /** Default 0.6. */
  linkThickness?: number;
  /** Shows the direction of each link. Default false. */
  arrows?: boolean;
  /** Default true; off for a user who asks for reduced motion. */
  autoRotate?: boolean;
  /** Default 1.2. */
  rotateSpeed?: number;
  /** Default `{ center: 0.1, repel: 10, link: 0.5, distance: 30 }`. */
  forces?: Partial<Graph3DForces>;
}

export type ResolvedDisplay = Required<Omit<Graph3DDisplay, 'forces'>> & { forces: Graph3DForces };

const DEFAULT_DISPLAY: Omit<ResolvedDisplay, 'forces'> = {
  labels: 'hubs',
  nodeSize: 1.8,
  linkThickness: 0.6,
  arrows: false,
  autoRotate: true,
  rotateSpeed: 1.2,
};

const DEFAULT_FORCES: Graph3DForces = { center: 0.1, repel: 10, link: 0.5, distance: 30 };

const defined = <T extends object>(value: T = {} as T): Partial<T> =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;

export const resolveDisplay = ({ forces, ...rest }: Graph3DDisplay = {}): ResolvedDisplay => ({
  ...DEFAULT_DISPLAY,
  ...defined(rest),
  forces: { ...DEFAULT_FORCES, ...defined(forces) },
});

/** Every colour is `#rrggbb`: the 3D library cannot read `oklch()` or `var()`. */
export interface GraphPalette {
  background: string;
  text: string;
  neutral: string;
  accent: string;
  groups: Map<string, string>;
}

export interface GraphView {
  display: ResolvedDisplay;
  palette: GraphPalette;
  hidden: ReadonlySet<string>;
  selected: string | null;
  /** No camera flight and no rotation. */
  still: boolean;
}

export interface GraphRendererEvents {
  onHover: (id: string | null) => void;
  onClick: (id: string | null, event: MouseEvent) => void;
}

export interface GraphRenderer {
  setData(nodes: GraphNode[], links: GraphLink[]): void;
  setView(view: GraphView): void;
  resize(width: number, height: number): void;
  fit(): void;
  /** Below 1 moves the camera closer. */
  zoom(factor: number): void;
  rotate(left: number, up: number): void;
  /** The wheel zooms only while this is on, else the page scrolls. */
  setWheelZoom(on: boolean): void;
  pointerLeft(): void;
  destroy(): void;
}

export type CreateGraphRenderer = (
  mount: HTMLElement,
  view: GraphView,
  events: GraphRendererEvents
) => GraphRenderer;
