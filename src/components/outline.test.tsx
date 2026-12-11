import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Outline } from './outline';

const ITEMS = [
  { label: 'Headings', level: 2 },
  { label: 'Level three', level: 3 },
  { label: 'Text', level: 2 },
];

describe('Outline', () => {
  it('marks the active heading, indents deeper levels and keeps one Tab stop', () => {
    render(<Outline items={ITEMS} active={1} />);
    const rows = screen.getAllByRole('button');
    expect(rows[1].getAttribute('aria-current')).toBe('location');
    expect(rows.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
    expect(rows[1].style.paddingLeft).toBe('18px');
    expect(rows[0].style.paddingLeft).toBe('6px');
    expect(screen.getByRole('navigation', { name: 'Contents' })).not.toBeNull();
  });

  it('moves with Up, Down, Home and End, wraps, and selects on Enter', async () => {
    const onSelect = vi.fn();
    render(<Outline items={ITEMS} onSelect={onSelect} />);
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Headings');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement?.textContent).toBe('Text');
    await userEvent.keyboard('{Home}{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Level three');
    await userEvent.keyboard('{End}{Enter}');
    expect(onSelect).toHaveBeenCalledWith(2);
  });
});
