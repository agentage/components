import {
  BackSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OctahedronGeometry,
  SphereGeometry,
  Vector3,
  type PerspectiveCamera,
} from 'three';
import SpriteText from 'three-spritetext';
import type { GraphNode } from '../lib/graph';
import { placeLabels } from './graph-3d.scene';
import type { GraphPalette } from './graph-3d.types';

/** A node of the simulation; the layout engine writes the place and the speed. */
export interface SimNode {
  id: string;
  node: GraphNode;
  radius: number;
  /** How many nodes its links join, itself included: 1 is a node without links. */
  cluster: number;
  x?: number;
  y?: number;
  z?: number;
  vx?: number;
  vy?: number;
  vz?: number;
}

export const pointOf = ({ x = 0, y = 0, z = 0 }: SimNode): Vector3 => new Vector3(x, y, z);

const LABEL_PX = 14;
const RING = 1.3;
const MAX_CHARS = 36;
const FONT = 'system-ui, sans-serif';

/** A tag is a diamond; `color` is `#rrggbb` or `#rrggbbaa`. */
export const buildTag = (radius: number, color: string): Mesh => {
  const opacity = color.length > 7 ? parseInt(color.slice(7), 16) / 255 : 1;
  const look = { color: color.slice(0, 7), opacity, transparent: opacity < 1 };
  return new Mesh(new OctahedronGeometry(radius), new MeshLambertMaterial(look));
};

const buildLabel = (text: string, palette: GraphPalette): SpriteText => {
  const short = text.length > MAX_CHARS ? `${text.slice(0, MAX_CHARS - 1)}…` : text;
  const sprite = new SpriteText(short, 1, palette.text);
  Object.assign(sprite, { fontFace: FONT, fontSize: 40, strokeWidth: 2 });
  sprite.strokeColor = palette.background;
  Object.assign(sprite.material, { sizeAttenuation: false, depthTest: false, fog: false });
  // Without this the transparent black of the canvas makes a grey edge on a light page.
  Object.assign(sprite.material, { premultipliedAlpha: true });
  if (sprite.material.map) sprite.material.map.premultiplyAlpha = true;
  sprite.renderOrder = 20;
  sprite.userData = { text, aspect: sprite.scale.x / sprite.scale.y };
  return sprite;
};

const freeLabel = (sprite: SpriteText): void => {
  sprite.removeFromParent();
  sprite.material.map?.dispose();
  sprite.material.dispose();
};

/** Labels of a fixed pixel size and the ring of the selected node, kept beside the graph objects. */
export class GraphOverlay {
  readonly group = new Group();
  private readonly labels = new Map<string, SpriteText>();
  private readonly ring = new Mesh(
    new SphereGeometry(1, 32, 32),
    new MeshBasicMaterial({ side: BackSide, fog: false })
  );
  private order: SimNode[] = [];
  private selected?: SimNode;
  private palette?: GraphPalette;

  constructor() {
    this.group.add(this.ring);
  }

  set(order: SimNode[], selected: SimNode | undefined, palette: GraphPalette): void {
    const keep = new Map(order.map((n) => [n.id, n.node.label]));
    for (const [id, sprite] of this.labels) {
      if (palette === this.palette && keep.get(id) === sprite.userData.text) continue;
      freeLabel(sprite);
      this.labels.delete(id);
    }
    Object.assign(this, { order, selected, palette });
    this.ring.material.color.set(palette.accent);
    for (const { id, node } of order) {
      if (this.labels.has(id)) continue;
      const sprite = buildLabel(node.label, palette);
      this.labels.set(id, sprite);
      this.group.add(sprite);
    }
  }

  /** Runs before each frame: follows the nodes and hides a label that would cover another. */
  update(camera: PerspectiveCamera, width: number, height: number): void {
    this.ring.visible = !!this.selected;
    if (this.selected) {
      this.ring.position.copy(pointOf(this.selected));
      this.ring.scale.setScalar(this.selected.radius * RING);
    }
    const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const boxes = this.order.map((sim) => this.place(sim, camera, up, width, height));
    placeLabels(boxes).forEach((shown, i) => {
      this.labels.get(this.order[i]!.id)!.visible = shown;
    });
    this.group.updateMatrixWorld(true);
  }

  private place(
    sim: SimNode,
    camera: PerspectiveCamera,
    up: Vector3,
    width: number,
    height: number
  ) {
    const sprite = this.labels.get(sim.id)!;
    const { aspect } = sprite.userData as { aspect: number };
    const size = (LABEL_PX / height) * 2 * Math.tan((camera.fov * Math.PI) / 360);
    sprite.scale.set(size * aspect, size, 1);
    sprite.center.set(0.5, -0.2);
    sprite.position.copy(pointOf(sim)).addScaledVector(up, sim.radius * RING);
    const { x, y, z } = sprite.position.clone().project(camera);
    if (Math.abs(z) > 1) return null;
    const box = { width: LABEL_PX * aspect + 8, height: LABEL_PX + 2 };
    return { x: (x * width) / 2, y: (y * height) / 2, ...box };
  }

  clear(): void {
    this.labels.forEach(freeLabel);
    this.labels.clear();
    this.ring.geometry.dispose();
    this.ring.material.dispose();
  }
}
