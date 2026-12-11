import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TreeView, type TreeViewItem } from './tree-view';

const ITEMS: TreeViewItem[] = [
  { id: 'journal', label: 'journal', count: 2, children: [{ id: 'j1', label: 'day.md' }] },
  {
    id: 'work',
    label: 'work',
    count: 2,
    children: [
      { id: 'tasks', label: 'tasks', children: [{ id: 'plan', label: 'plan.md' }] },
      { id: 'notes', label: 'notes.md' },
    ],
  },
  { id: 'readme', label: 'README.md' },
];

const item = (name: string) => screen.getByRole('treeitem', { name: new RegExp(`^${name}`) });
const focused = () => (document.activeElement as HTMLElement).getAttribute('data-id');

describe('TreeView', () => {
  it('renders one Tab stop with levels, set sizes and counts', async () => {
    render(<TreeView aria-label="Files" items={ITEMS} defaultExpanded={['work']} />);
    expect(screen.getAllByRole('treeitem')).toHaveLength(5);
    expect(item('tasks').getAttribute('aria-level')).toBe('2');
    expect(item('work').getAttribute('aria-posinset')).toBe('2');
    expect(item('work').getAttribute('aria-setsize')).toBe('3');
    expect(item('work').textContent).toContain('2');
    await userEvent.tab();
    expect(focused()).toBe('journal');
    expect(screen.getAllByRole('treeitem').filter((r) => r.tabIndex === 0)).toHaveLength(1);
  });

  it('moves with Up, Down, Home and End', async () => {
    render(<TreeView aria-label="Files" items={ITEMS} defaultExpanded={['work']} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(focused()).toBe('tasks');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('readme');
    await userEvent.keyboard('{ArrowUp}');
    expect(focused()).toBe('notes');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('journal');
  });

  it('opens with Right, enters with Right, closes with Left and goes to the parent', async () => {
    const onExpandedChange = vi.fn();
    render(<TreeView aria-label="Files" items={ITEMS} onExpandedChange={onExpandedChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(item('journal').getAttribute('aria-expanded')).toBe('true');
    expect(onExpandedChange).toHaveBeenLastCalledWith(['journal']);
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('j1');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('journal');
    await userEvent.keyboard('{ArrowLeft}');
    expect(item('journal').getAttribute('aria-expanded')).toBe('false');
  });

  it('selects a leaf with Enter or a click and toggles a branch', async () => {
    const onValueChange = vi.fn();
    render(<TreeView aria-label="Files" items={ITEMS} onValueChange={onValueChange} />);
    fireEvent.click(item('README'));
    expect(onValueChange).toHaveBeenCalledWith('readme', ITEMS[2]);
    expect(item('README').getAttribute('aria-selected')).toBe('true');
    fireEvent.click(item('work'));
    expect(item('work').getAttribute('aria-expanded')).toBe('true');
    item('notes').focus();
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(
      'notes',
      expect.objectContaining({ id: 'notes' })
    );
    await userEvent.keyboard('{ArrowUp} ');
    expect(item('tasks').getAttribute('aria-expanded')).toBe('true');
  });

  it('jumps by the first letter', async () => {
    render(<TreeView aria-label="Files" items={ITEMS} />);
    await userEvent.tab();
    await userEvent.keyboard('r');
    expect(focused()).toBe('readme');
  });

  it('marks the current item, starts the Tab stop there and sizes the rows', () => {
    render(<TreeView aria-label="Files" items={ITEMS} current="readme" value="readme" size="sm" />);
    expect(item('README').getAttribute('aria-current')).toBe('page');
    expect(item('README').tabIndex).toBe(0);
    expect(item('README').className).toContain('h-[26px]');
    expect(item('README').getAttribute('style')).toContain(
      'calc(10px + 0 * var(--spacing-indent))'
    );
  });

  it('renders custom labels', () => {
    render(
      <TreeView
        aria-label="Files"
        items={ITEMS}
        renderItem={(it, s) => `${it.label}${s.expanded ? ' (open)' : ''}`}
        expanded={['work']}
      />
    );
    expect(item('work \\(open\\)')).not.toBeNull();
  });
});
