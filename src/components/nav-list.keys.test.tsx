import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NavItem, NavList, NavSeparator } from './nav-list';

const setup = () =>
  render(
    <nav aria-label="Sections">
      <NavList>
        <NavItem current>Account</NavItem>
        <NavItem>Tokens</NavItem>
        <NavSeparator />
        <NavItem>Appearance</NavItem>
      </NavList>
    </nav>
  );

describe('NavList keys', () => {
  it('moves the focus with Up, Down, Home and End and skips the separator', async () => {
    setup();
    screen.getByRole('button', { name: 'Account' }).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Tokens');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Appearance');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Appearance');
    await userEvent.keyboard('{Home}');
    expect(document.activeElement?.textContent).toBe('Account');
    await userEvent.keyboard('{End}');
    expect(document.activeElement?.textContent).toBe('Appearance');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement?.textContent).toBe('Tokens');
  });

  it('renders the separator as a hidden list item, so the list stays valid', () => {
    const { container } = setup();
    const sep = container.querySelector('[data-slot="nav-separator"]') as HTMLElement;
    expect(sep.tagName).toBe('LI');
    expect(sep.getAttribute('aria-hidden')).toBe('true');
  });
});
