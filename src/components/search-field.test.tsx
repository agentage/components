import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './icon-button';
import { SearchField } from './search-field';

describe('SearchField', () => {
  it('is a searchbox named by its placeholder with a leading icon', () => {
    const { container } = render(<SearchField placeholder="Filter files" />);
    expect(screen.getByRole('searchbox', { name: 'Filter files' })).not.toBeNull();
    expect(container.querySelector('label > svg')).not.toBeNull();
  });

  it('types, reports the value and clears on Escape', async () => {
    const onValueChange = vi.fn();
    const onOuterKey = vi.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onKeyDown={onOuterKey}>
        <SearchField aria-label="Search" onValueChange={onValueChange} />
      </div>
    );
    const box = screen.getByRole('searchbox');
    await userEvent.type(box, 'plan');
    expect(onValueChange).toHaveBeenLastCalledWith('plan');
    await userEvent.keyboard('{Escape}');
    expect((box as HTMLInputElement).value).toBe('');
    expect(onOuterKey).not.toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));
    await userEvent.keyboard('{Escape}');
    expect(onOuterKey).toHaveBeenCalled();
  });

  it('renders the trailing slot and keeps its button usable', () => {
    const onClick = vi.fn();
    render(
      <SearchField
        aria-label="Filter"
        end={
          <button type="button" onClick={onClick}>
            Sort
          </button>
        }
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sort' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['sm', 'h-7'],
    ['md', 'h-8'],
  ] as const)('sizes %s as %s with the ring on the whole field', (size, cls) => {
    const { container } = render(<SearchField aria-label="Find" size={size} icon={null} />);
    const field = container.querySelector('[data-slot="search-field"]');
    expect(field?.className).toContain(cls);
    expect(field?.className).toContain('focus-within-ring');
    expect(container.querySelector('label > svg')).toBeNull();
  });

  it('keeps an IconButton in the trailing slot at 24 px', () => {
    render(
      <SearchField
        aria-label="Filter"
        end={<IconButton size="sm" icon={null} label="Sort" onClick={vi.fn()} />}
      />
    );
    const slot = screen.getByRole('button', { name: 'Sort' }).closest('.ml-auto');
    expect(slot?.className).toContain('[&_[data-slot=icon-button]]:size-6');
  });

  it('works controlled', () => {
    render(<SearchField aria-label="Find" value="abc" onValueChange={vi.fn()} />);
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('abc');
  });
});
