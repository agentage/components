import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSub,
} from './dropdown-menu';

const flush = () => act(() => new Promise((r) => requestAnimationFrame(() => r(null))));

const setup = (onPick = vi.fn()) =>
  render(
    <DropdownMenu trigger={<button type="button">Menu</button>} size="md">
      <DropdownMenuItem hint="Ctrl N">New</DropdownMenuItem>
      <DropdownMenuItem disabled>Locked</DropdownMenuItem>
      <DropdownMenuSub label="Move to">
        <DropdownMenuItem onClick={onPick}>Work</DropdownMenuItem>
        <DropdownMenuItem>People</DropdownMenuItem>
      </DropdownMenuSub>
      <DropdownMenuCheckboxItem checked>Show hidden</DropdownMenuCheckboxItem>
    </DropdownMenu>
  );

const focusedText = () => document.activeElement?.textContent;

describe('DropdownMenu size, hint and disabled', () => {
  it('sizes the surface and items md and shows the hint at the right', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const item = screen.getByRole('menuitem', { name: /New/ });
    expect(item.className).toContain('h-[30px]');
    expect(item.className).toContain('text-row');
    expect(screen.getByRole('menu').className).toContain('rounded-row');
    expect(item.querySelector('[data-slot="menu-hint"]')?.textContent).toBe('Ctrl N');
  });

  it('keeps a disabled item native disabled with the default cursor', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const locked = screen.getByRole('menuitem', { name: 'Locked' }) as HTMLButtonElement;
    expect(locked.disabled).toBe(true);
    expect(locked.className).toContain('disabled:cursor-default');
  });

  it('defaults to the sm item size (28 px)', async () => {
    render(
      <DropdownMenu trigger={<button type="button">M</button>}>
        <DropdownMenuItem>A</DropdownMenuItem>
      </DropdownMenu>
    );
    await userEvent.click(screen.getByRole('button', { name: 'M' }));
    expect(screen.getByRole('menuitem', { name: 'A' }).className).toContain('h-7');
  });
});

describe('DropdownMenuSub', () => {
  it('opens with ArrowRight, closes with ArrowLeft and returns focus', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(focusedText()).toBe('Show hidden');
    await userEvent.keyboard('{ArrowUp}');
    expect(focusedText()).toBe('Move to');
    const trigger = screen.getByRole('menuitem', { name: 'Move to' });
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    await userEvent.keyboard('{ArrowRight}');
    await flush();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(focusedText()).toBe('Work');
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedText()).toBe('People');
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes only the submenu on Escape, then the menu', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    screen.getByRole('menuitem', { name: 'Move to' }).focus();
    await userEvent.keyboard('{Enter}');
    await flush();
    expect(screen.getAllByRole('menu')).toHaveLength(2);
    await userEvent.keyboard('{Escape}');
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('a click on a submenu item runs it and closes the whole menu', async () => {
    const onPick = vi.fn();
    setup(onPick);
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Move to' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Work' }));
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
