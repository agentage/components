import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './icon-button';

const Icon = (): React.JSX.Element => <svg aria-hidden="true" />;

describe('IconButton', () => {
  it('takes its accessible name from the required label', () => {
    render(<IconButton icon={<Icon />} label="Refresh" onClick={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Refresh' })).not.toBeNull();
  });

  it('keeps a focus-visible ring and activates from the keyboard', async () => {
    const onClick = vi.fn();
    render(<IconButton icon={<Icon />} label="Refresh" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Refresh' });
    expect(button.className).toContain('focus-ring');
    await userEvent.tab();
    expect(document.activeElement).toBe(button);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('shows the label as a tooltip on focus, without a duplicate description', async () => {
    render(<IconButton icon={<Icon />} label="Refresh" onClick={vi.fn()} />);
    await userEvent.tab();
    expect(screen.getByRole('tooltip').textContent).toBe('Refresh');
    expect(screen.getByRole('button').hasAttribute('aria-describedby')).toBe(false);
  });

  it('can skip the tooltip', () => {
    render(<IconButton icon={<Icon />} label="Refresh" tooltip={false} onClick={vi.fn()} />);
    act(() => screen.getByRole('button').focus());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('forwards a ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} icon={<Icon />} label="Refresh" onClick={vi.fn()} />);
    expect(ref.current?.getAttribute('data-slot')).toBe('icon-button');
  });
});

describe('IconButton sizes and states', () => {
  it.each([
    ['sm', 'size-6'],
    ['md', 'size-7'],
  ] as const)('renders size %s as %s', (size, cls) => {
    render(<IconButton icon={<Icon />} label="Refresh" size={size} onClick={vi.fn()} />);
    expect(screen.getByRole('button').className).toContain(cls);
  });

  it('defaults to 28 px with the row radius and a pointer cursor', () => {
    render(<IconButton icon={<Icon />} label="Refresh" className="mt-4" onClick={vi.fn()} />);
    const cls = screen.getByRole('button').className;
    expect(cls).toContain('size-7');
    expect(cls).toContain('rounded-row');
    expect(cls).toContain('cursor-pointer');
    expect(cls.endsWith('mt-4')).toBe(true);
  });

  it('is natively disabled with the default cursor and ignores clicks', () => {
    const onClick = vi.fn();
    render(<IconButton icon={<Icon />} label="Refresh" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(button.className).toContain('disabled:cursor-default');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('exposes the pressed state', () => {
    render(<IconButton icon={<Icon />} label="Grid" pressed onClick={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Grid' }).getAttribute('aria-pressed')).toBe('true');
  });
});
