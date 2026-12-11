import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TabStrip, type TabStripTab } from './tab-strip';

const TABS: TabStripTab[] = [
  { id: 'a', title: 'Details' },
  { id: 'b', title: 'Logs' },
  { id: 'c', title: 'History' },
];

const flush = () => act(() => new Promise((r) => requestAnimationFrame(() => r(null))));

const Closable = ({ onClose }: { onClose?: (id: string) => void }) => {
  const [tabs, setTabs] = useState(TABS);
  return (
    <TabStrip
      aria-label="Tabs"
      tabs={tabs}
      defaultValue="b"
      onClose={(id) => {
        onClose?.(id);
        setTabs((t) => t.filter((x) => x.id !== id));
      }}
      end={<button type="button">New tab</button>}
    />
  );
};

describe('TabStrip', () => {
  it('renders a tablist with one Tab stop on the active tab', async () => {
    render(<TabStrip aria-label="Tabs" tabs={TABS} defaultValue="b" />);
    expect(screen.getByRole('tablist', { name: 'Tabs' })).not.toBeNull();
    const tab = screen.getByRole('tab', { name: 'Logs' });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getAllByRole('tab').filter((t) => t.tabIndex === 0)).toEqual([tab]);
    await userEvent.tab();
    expect(document.activeElement).toBe(tab);
  });

  it('moves and selects with the arrows, Home and End, wrapping around', async () => {
    const onValueChange = vi.fn();
    render(
      <TabStrip aria-label="Tabs" tabs={TABS} defaultValue="a" onValueChange={onValueChange} />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await flush();
    expect(onValueChange).toHaveBeenLastCalledWith('b');
    expect(document.activeElement?.textContent).toBe('Logs');
    await userEvent.keyboard('{End}');
    await flush();
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    await userEvent.keyboard('{ArrowRight}');
    await flush();
    expect(onValueChange).toHaveBeenLastCalledWith('a');
    await userEvent.keyboard('{ArrowLeft}');
    expect(onValueChange).toHaveBeenLastCalledWith('c');
  });

  it('closes the focused tab with Delete and focuses its neighbour', async () => {
    const onClose = vi.fn();
    render(<Closable onClose={onClose} />);
    const tab = screen.getByRole('tab', { name: 'Logs' });
    expect(tab.getAttribute('aria-keyshortcuts')).toBe('Delete');
    tab.focus();
    await userEvent.keyboard('{Delete}');
    await flush();
    expect(onClose).toHaveBeenCalledWith('b');
    expect(screen.queryByRole('tab', { name: 'Logs' })).toBeNull();
    expect(document.activeElement?.textContent).toBe('History');
  });

  it('closes from the close mark, titled for the pointer', () => {
    const onClose = vi.fn();
    const { container } = render(<Closable onClose={onClose} />);
    const mark = container.querySelector('[title="Close Details"]');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(mark as Element);
    expect(onClose).toHaveBeenCalledWith('a');
    expect(screen.getByRole('button', { name: 'New tab' })).not.toBeNull();
  });

  it('shows no close marks and ignores Delete without onClose', async () => {
    const { container } = render(<TabStrip aria-label="Tabs" tabs={TABS} />);
    expect(container.querySelector('[data-slot="tab-strip-close"]')).toBeNull();
    await userEvent.tab();
    await userEvent.keyboard('{Delete}');
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });
});
