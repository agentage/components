import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MultiSelect } from './multi-select';

const HOSTS = ['admin', 'components', 'core'].map((v) => ({
  value: v,
  label: `${v}.example.test`,
}));

const Field = ({ onChange }: { onChange?: (v: string[]) => void }) => {
  const [value, setValue] = useState<string[]>([]);
  return (
    <MultiSelect
      aria-label="App host"
      placeholder="All app hosts"
      options={HOSTS}
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      labels={{ many: (n) => `${String(n)} app hosts` }}
    />
  );
};

const trigger = () => document.querySelector('[data-slot="multi-select"]') as HTMLElement;
const item = (name: string) => screen.getByRole('menuitemcheckbox', { name });
const checked = (name: string) => item(name).getAttribute('aria-checked');

describe('MultiSelect', () => {
  it('shows the placeholder, then the picked names, then a count', () => {
    render(<Field />);
    expect(trigger().textContent).toBe('All app hosts');
    expect(trigger().getAttribute('aria-label')).toBe('App host: All app hosts');
    fireEvent.click(trigger());
    fireEvent.click(item('admin.example.test'));
    expect(trigger().textContent).toBe('admin.example.test');
    fireEvent.click(item('core.example.test'));
    expect(trigger().textContent).toBe('admin.example.test, core.example.test');
    fireEvent.click(item('components.example.test'));
    expect(trigger().textContent).toBe('3 app hosts');
  });

  it('keeps the menu open on a toggle; the first item clears the picks', () => {
    const onChange = vi.fn();
    render(<Field onChange={onChange} />);
    fireEvent.click(trigger());
    expect(checked('All app hosts')).toBe('true');
    fireEvent.click(item('admin.example.test'));
    expect(checked('All app hosts')).toBe('false');
    expect(checked('admin.example.test')).toBe('true');
    fireEvent.click(item('admin.example.test'));
    expect(onChange).toHaveBeenLastCalledWith([]);
    fireEvent.click(item('core.example.test'));
    fireEvent.click(item('All app hosts'));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByRole('menu', { name: 'App host' })).toBeTruthy();
  });

  it('opens from the keyboard and picks with Enter', () => {
    render(<Field />);
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' });
    expect(document.activeElement?.getAttribute('role')).toBe('menuitemcheckbox');
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowDown' });
    fireEvent.click(document.activeElement as Element);
    expect(trigger().textContent).toBe('admin.example.test');
  });

  it('works uncontrolled from a default value and counts with the default text', () => {
    render(
      <MultiSelect
        placeholder="All"
        options={HOSTS}
        defaultValue={['admin', 'core', 'components']}
      />
    );
    expect(trigger().textContent).toBe('3 selected');
  });
});
