import { Fog, Vector3, type PerspectiveCamera } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Graph } from './graph-3d.engine';
import { pointOf, type SimNode } from './graph-3d.objects';

const FLIGHT_MS = 700;
const MIN_REACH = 40;

/** The radius around `center` that holds the given part of the nodes. */
const reach = (nodes: SimNode[], center: Vector3, part = 1): number => {
  const far = nodes.map((n) => pointOf(n).distanceTo(center) + n.radius).sort((a, b) => a - b);
  return Math.max(MIN_REACH, (far[Math.floor((far.length - 1) * part)] ?? 0) * 1.05);
};

/** Moves the camera over the graph and keeps the fog behind it. */
export class GraphCamera {
  readonly fog = new Fog(0);
  size = { width: 1, height: 1 };
  /** No flight: the camera jumps. */
  still = false;
  /** The user moved the camera, so a layout or a new size must not move it. */
  touched = false;
  private center = new Vector3();
  private radius = 1;

  constructor(private readonly graph: Graph) {
    graph.scene().fog = this.fog;
    this.controls.enableZoom = false;
    this.controls.zoomToCursor = true;
    this.controls.addEventListener('start', () => (this.touched = true));
  }

  get controls(): OrbitControls {
    return this.graph.controls() as OrbitControls;
  }

  get camera(): PerspectiveCamera {
    return this.graph.camera() as PerspectiveCamera;
  }

  updateFog(): void {
    const distance = this.camera.position.distanceTo(this.center);
    this.fog.near = Math.max(0, distance - this.radius * 0.2);
    this.fog.far = distance + this.radius * 2.2;
  }

  fit(nodes: SimNode[], animate: boolean): void {
    this.measure(nodes);
    this.lookAt(this.center, this.radius, animate);
  }

  /** Close enough to show the node with most of its neighbours. */
  flyTo(node: SimNode, near: SimNode[], animate: boolean): void {
    const at = pointOf(node);
    this.lookAt(at, Math.min(reach(near, at, 0.95), this.radius), animate);
  }

  measure(nodes: SimNode[]): void {
    const sum = nodes.reduce((total, n) => total.add(pointOf(n)), new Vector3());
    this.center = sum.divideScalar(nodes.length || 1);
    this.radius = reach(nodes, this.center);
  }

  private lookAt(target: Vector3, radius: number, animate: boolean): void {
    const tall = (this.camera.fov * Math.PI) / 360;
    const wide = Math.atan(Math.tan(tall) * (this.size.width / this.size.height));
    const side = this.camera.position.clone().sub(this.controls.target).normalize();
    const position = side.multiplyScalar(radius / Math.sin(Math.min(tall, wide))).add(target);
    this.graph.cameraPosition(position, target, animate && !this.still ? FLIGHT_MS : 0);
  }

  zoom(factor: number): void {
    this.step(() => this.controls.dollyIn(factor));
  }

  rotate(left: number, up: number): void {
    this.step(() => {
      this.controls.rotateLeft(left);
      this.controls.rotateUp(up);
    });
  }

  /** Runs a move as a user action, which also stops a running flight. */
  private step(move: () => void): void {
    this.controls.dispatchEvent({ type: 'start' });
    move();
    this.controls.dispatchEvent({ type: 'end' });
  }
}
