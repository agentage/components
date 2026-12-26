import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './dialog';

const dismissAll = (): void => {
  fireEvent.keyDown(document, { key: 'Escape' });
  const backdrop = document.querySelector('[data-slot="dialog-backdrop"]') as HTMLElement;
  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
};

const Focused = ({ confirm }: { confirm?: boolean }): React.JSX.Element => {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <Dialog
      open
      onOpenChange={vi.fn()}
      title="New token"
      initialFocus={ref}
      onConfirm={confirm ? vi.fn() : undefined}
    >
      <input aria-label="Label" ref={ref} />
    </Dialog>
  );
};

describe.each([
  ['Dialog', undefined],
  ['confirm Dialog', (): void => undefined],
])('%s dismissible', (_name, onConfirm) => {
  it('closes by Escape and the backdrop by default', () => {
    const onOpenChange = vi.fn();
    render(<Dialog open onOpenChange={onOpenChange} title="T" onConfirm={onConfirm} />);
    dismissAll();
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onOpenChange).toHaveBeenCalledTimes(3);
  });

  it('stays open and has no close button when false', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="T"
        onConfirm={onConfirm}
        dismissible={false}
      />
    );
    dismissAll();
    expect(screen.queryByRole('button', { name: 'Close dialog' })).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.querySelector('[dismissible]')).toBeNull();
  });
});

describe('Dialog initialFocus', () => {
  it('focuses the given element in a plain dialog', () => {
    render(<Focused />);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Label' }));
  });

  it('wins over Cancel in a confirm dialog', () => {
    render(<Focused confirm />);
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Label' }));
  });
});
