import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DialogWindow } from './dialog';
import { DIALOG_MIN, fitRect, resizeRect } from './dialog.rect';

const panel = () => screen.getByRole('dialog');

// jsdom has no layout: give the panel a box so the drag has a start rect.
const box = (x: number, y: number, w: number, h: number) => {
  const el = panel();
  Object.defineProperty(el, 'offsetWidth', { configurable: true, value: w });
  Object.defineProperty(el, 'offsetHeight', { configurable: true, value: h });
  el.getBoundingClientRect = () => ({ left: x, top: y, width: w, height: h }) as DOMRect;
};

const pointer = (type: string, target: EventTarget, x: number, y: number) =>
  fireEvent(target, new MouseEvent(type, { bubbles: true, button: 0, clientX: x, clientY: y }));

describe('Dialog size', () => {
  it.each([
    ['sm', 'max-w-[440px]'],
    ['md', 'max-w-[560px]'],
    ['lg', 'max-w-[800px]'],
  ] as const)('sizes %s as %s', (size, cls) => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="T" size={size}>
        body
      </DialogWindow>
    );
    expect(panel().className).toContain(cls);
  });
});

describe('Dialog drag and resize', () => {
  it('moves by the title bar with listeners on window, so a fast drag never sticks', () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" draggable>
        body
      </DialogWindow>
    );
    box(100, 100, 400, 300);
    const bar = document.querySelector('[data-slot="dialog-drag"]') as HTMLElement;
    expect(bar.className).toContain('cursor-move');
    pointer('pointerdown', bar, 150, 110);
    expect(document.body.style.cursor).toBe('move');
    pointer('pointermove', window, 250, 160);
    expect(panel().style.left).toBe('200px');
    expect(panel().style.top).toBe('150px');
    pointer('pointerup', window, 250, 160);
    pointer('pointermove', window, 600, 600);
    expect(panel().style.left).toBe('200px');
    expect(document.body.style.cursor).toBe('');
  });

  it('does not start a drag from the close button', () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" draggable>
        body
      </DialogWindow>
    );
    box(100, 100, 400, 300);
    pointer('pointerdown', screen.getByRole('button', { name: 'Close dialog' }), 0, 0);
    pointer('pointermove', window, 50, 50);
    expect(panel().style.left).toBe('');
  });

  it('resizes from a corner down to the minimum size', () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" resizable>
        body
      </DialogWindow>
    );
    box(100, 100, 400, 300);
    const se = document.querySelector('[data-edge="se"]') as HTMLElement;
    expect(se.style.cursor).toBe('nwse-resize');
    expect(document.querySelectorAll('[data-slot="dialog-resize"]')).toHaveLength(8);
    pointer('pointerdown', se, 500, 400);
    pointer('pointermove', window, 100, 100);
    pointer('pointerup', window, 100, 100);
    expect(panel().style.width).toBe(`${DIALOG_MIN.w}px`);
    expect(panel().style.height).toBe(`${DIALOG_MIN.h}px`);
  });

  it('moves and resizes from the keyboard with Alt and Alt+Shift arrows', async () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" draggable resizable>
        body
      </DialogWindow>
    );
    box(100, 100, 400, 300);
    panel().focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(panel().style.left).toBe('116px');
    await userEvent.keyboard('{Alt>}{Shift>}{ArrowDown}{/Shift}{/Alt}');
    expect(panel().style.height).toBe('316px');
  });

  it('keeps focus trap and focus return', async () => {
    const Opener = () => (
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" draggable resizable>
        <button type="button">Inside</button>
      </DialogWindow>
    );
    render(<Opener />);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close dialog');
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Inside');
    await userEvent.tab();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close dialog');
  });
});

describe('dialog rect math', () => {
  it('keeps the box inside the viewport', () => {
    const r = fitRect({ x: -50, y: 5000, w: 400, h: 300 });
    expect(r.x).toBe(0);
    expect(r.y).toBe(window.innerHeight - 300);
  });

  it('moves the west edge and keeps the east edge', () => {
    const r = resizeRect({ x: 100, y: 100, w: 400, h: 300 }, 'w', 50, 0);
    expect(r).toEqual({ x: 150, y: 100, w: 350, h: 300 });
  });
});

describe('Dialog window resize', () => {
  it('pulls a moved dialog back inside a smaller window', () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" draggable>
        body
      </DialogWindow>
    );
    box(100, 100, 400, 300);
    const bar = document.querySelector('[data-slot="dialog-drag"]') as HTMLElement;
    pointer('pointerdown', bar, 150, 110);
    pointer('pointermove', window, 650, 410);
    pointer('pointerup', window, 650, 410);
    const before = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 700 });
    fireEvent(window, new Event('resize'));
    expect(panel().style.left).toBe('300px');
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: before });
  });
});

describe('Dialog xl and flush', () => {
  it('sizes xl as the 1020 x 800 px settings box and drops the body padding when flush', () => {
    render(
      <DialogWindow open onOpenChange={vi.fn()} title="Settings" size="xl" flush>
        <div data-testid="grid">grid</div>
      </DialogWindow>
    );
    expect(panel().className).toContain('max-w-[1020px]');
    expect(panel().className).toContain('h-[800px]');
    const body = screen.getByTestId('grid').parentElement as HTMLElement;
    expect(body.className).toContain('overflow-hidden');
    expect(body.className).not.toContain('p-4');
  });
});
