import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Graph3D, type Graph3DApi, type Graph3DProps } from './graph-3d';
import type { CreateGraphRenderer, GraphRendererEvents, GraphView } from './graph-3d.types';

const lib = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock('./graph-3d.renderer', () => ({ createGraphRenderer: lib.create }));

const nodes = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
];
const links = [{ source: 'a', target: 'b' }];
const methods = ['setData', 'setView', 'resize', 'fit', 'zoom', 'rotate'] as const;
const more = ['setWheelZoom', 'pointerLeft', 'destroy'] as const;
const makeRenderer = () =>
  Object.fromEntries([...methods, ...more].map((name) => [name, vi.fn()])) as Record<
    (typeof methods)[number] | (typeof more)[number],
    ReturnType<typeof vi.fn>
  >;

let renderer: ReturnType<typeof makeRenderer>;
let events: GraphRendererEvents;
const viewNow = () => renderer.setView.mock.lastCall?.[0] as GraphView;
const show = async (props: Partial<Graph3DProps> = {}) => {
  const result = render(<Graph3D nodes={nodes} links={links} {...props} />);
  await act(() => vi.dynamicImportSettled());
  return { ...result, host: screen.getByRole('application') };
};
const click = (id: string | null, timeStamp: number, clientX = 0) => {
  const event = new MouseEvent('click', { clientX });
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  act(() => events.onClick(id, event));
};

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  renderer = makeRenderer();
  lib.create.mockReset().mockImplementation(((_, __, on) => {
    events = on;
    return renderer;
  }) as CreateGraphRenderer);
});

describe('Graph3D', () => {
  it('has a name and a text summary, and draws after the 3D code loads', async () => {
    const { host } = await show({ 'aria-label': 'Notes', defaultValue: 'a' });
    const description = '2 nodes, 1 link. Selected: Alpha, 1 link.';
    expect(screen.getByRole('application', { name: 'Notes', description })).toBe(host);
    expect(host.tabIndex).toBe(0);
    expect(renderer.setData).toHaveBeenCalledWith(nodes, links);
  });

  it('shows a plain text when the 3D code cannot start', async () => {
    lib.create.mockImplementation(() => {
      throw new Error('no WebGL');
    });
    const { host } = await show();
    expect(host.textContent).toContain('The 3D graph cannot start');
  });

  it('selects on click, clears on empty space and opens on a double click', async () => {
    const onValueChange = vi.fn();
    const onOpen = vi.fn();
    await show({ onValueChange, onOpen });
    click('a', 1000);
    expect(viewNow().selected).toBe('a');
    click(null, 1200, 2);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith('a');
    click('b', 3000);
    click(null, 3100, 50);
    expect(onValueChange.mock.calls).toEqual([['a'], ['b'], [null]]);
  });

  it('stays on a controlled value', async () => {
    await show({ value: 'b' });
    click('a', 1000);
    expect(viewNow().selected).toBe('b');
  });

  it('works by keyboard', async () => {
    const onOpen = vi.fn();
    const { host } = await show({ defaultValue: 'a', onOpen });
    for (const key of ['ArrowLeft', '+', '-', 'Enter', 'Escape', 'x'])
      fireEvent.keyDown(host, { key });
    fireEvent.keyDown(host, { key: '+', ctrlKey: true });
    expect(renderer.rotate).toHaveBeenCalledWith(0.12, 0);
    expect(renderer.zoom).toHaveBeenCalledTimes(2);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith('a');
    expect(viewNow().selected).toBeNull();
  });

  it('shows the name and the links of the pointed node as text', async () => {
    const label = '<b>Alpha</b>';
    await show({ nodes: [{ id: 'a', label }, nodes[1]!] });
    act(() => events.onHover('a'));
    const tip = document.querySelector('[data-slot="graph-3d-tooltip"]');
    expect(tip?.textContent).toBe('<b>Alpha</b>1 link');
    act(() => events.onHover(null));
    expect(document.querySelector('[data-slot="graph-3d-tooltip"]')).toBeNull();
  });

  it('zooms by the wheel only after a press inside', async () => {
    const { host } = await show();
    const box = host.querySelector('.cursor-grab')!;
    fireEvent.pointerDown(box);
    expect(renderer.setWheelZoom).toHaveBeenLastCalledWith(true);
    fireEvent.pointerLeave(box);
    expect(renderer.setWheelZoom).toHaveBeenLastCalledWith(false);
    expect(renderer.pointerLeft).toHaveBeenCalled();
  });

  it('gives fit and zoom to the outside and destroys the renderer on unmount', async () => {
    const api = createRef<Graph3DApi>();
    const { unmount } = await show({ apiRef: api });
    api.current?.fit();
    api.current?.zoomIn();
    api.current?.zoomOut();
    expect(renderer.fit).toHaveBeenCalledTimes(1);
    expect(renderer.zoom.mock.calls[0]?.[0]).toBeLessThan(1);
    unmount();
    expect(renderer.destroy).toHaveBeenCalledTimes(1);
  });

  it('draws again only when the display or the theme changes', async () => {
    const { rerender } = await show({ display: { arrows: true }, hiddenGroups: ['x'] });
    const before = renderer.setView.mock.calls.length;
    const again = (arrows: boolean) =>
      rerender(<Graph3D nodes={nodes} links={links} display={{ arrows }} hiddenGroups={['x']} />);
    again(true);
    expect(renderer.setView).toHaveBeenCalledTimes(before);
    again(false);
    expect(viewNow().display.arrows).toBe(false);
    await act(async () => document.documentElement.setAttribute('data-theme', 'light'));
    expect(renderer.setView).toHaveBeenCalledTimes(before + 2);
    document.documentElement.removeAttribute('data-theme');
  });
});
