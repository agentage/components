import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NavHeading, NavItem, NavList } from './nav-list';

const Icon = (): React.JSX.Element => <svg aria-hidden="true" />;

describe('NavItem', () => {
  it('renders a link with aria-current when current, else a button', () => {
    render(
      <NavList aria-label="Apps">
        <NavItem href="/memory" icon={<Icon />} current>
          Memory
        </NavItem>
        <NavItem onClick={vi.fn()}>Logs</NavItem>
      </NavList>
    );
    const link = screen.getByRole('link', { name: 'Memory' });
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Logs' }).getAttribute('type')).toBe('button');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('indents by depth with the indent token', () => {
    render(
      <NavList>
        <NavItem href="/a" depth={2}>
          Deep
        </NavItem>
      </NavList>
    );
    const style = screen.getByRole('link').getAttribute('style') ?? '';
    expect(style).toContain('calc(10px + 2 * var(--spacing-indent))');
  });

  it('puts the trailing meta in the row name when there is no action', () => {
    render(
      <NavList>
        <NavItem href="/a" trailing="4m">
          plan.md
        </NavItem>
      </NavList>
    );
    expect(screen.getByRole('link', { name: /plan\.md\s*4m/ })).not.toBeNull();
  });

  it('stacks the trailing mark and the hover-only action in one cell', () => {
    render(
      <NavList>
        <NavItem href="/a" trailing="on" action={<button type="button">More</button>}>
          Memory
        </NavItem>
      </NavList>
    );
    expect(screen.getByRole('link').textContent).toBe('Memory');
    const slot = screen.getByRole('button', { name: 'More' }).parentElement;
    expect(slot?.className).toContain('invisible');
    expect(slot?.previousElementSibling?.textContent).toBe('on');
  });

  it('expands with the chevron button and with Right and Left arrows', async () => {
    const onExpandedChange = vi.fn();
    render(
      <NavList>
        <NavItem href="/m" expanded={false} onExpandedChange={onExpandedChange}>
          Memory
        </NavItem>
      </NavList>
    );
    const link = screen.getByRole('link', { name: 'Memory' });
    expect(link.getAttribute('aria-expanded')).toBe('false');
    const chevron = screen.getByRole('button', { name: 'Show Memory items' });
    expect(chevron.className).toContain('size-6');
    fireEvent.click(chevron);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    link.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    await userEvent.keyboard('{ArrowRight}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
  });

  it('activates a button row from the keyboard', async () => {
    const onClick = vi.fn();
    render(
      <NavList>
        <NavItem onClick={onClick}>Inbox</NavItem>
      </NavList>
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('NavHeading', () => {
  it('collapses from its title button and keeps the action', () => {
    const onExpandedChange = vi.fn();
    render(
      <NavHeading
        expanded
        onExpandedChange={onExpandedChange}
        action={<button type="button">Add</button>}
      >
        Apps
      </NavHeading>
    );
    const toggle = screen.getByRole('button', { name: 'Apps' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Add' })).not.toBeNull();
  });

  it('renders plain text without a toggle', () => {
    render(<NavHeading>Recent</NavHeading>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Recent')).not.toBeNull();
  });
});
