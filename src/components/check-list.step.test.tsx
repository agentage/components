import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CheckItem, CheckList } from './check-list';

describe('CheckItem step', () => {
  it('shows the number until the step is done, and pending is the default', () => {
    render(
      <CheckList title="Steps">
        <CheckItem step={1} status="ok" label="Pick" />
        <CheckItem step={2} status="running" label="Make" />
        <CheckItem step={3} label="Add" />
      </CheckList>
    );
    expect(screen.getByRole('img', { name: 'Step 1, done' }).textContent).toBe('');
    expect(screen.getByRole('img', { name: 'Step 2, current' }).textContent).toBe('2');
    expect(screen.getByRole('img', { name: 'Step 3, not done' }).textContent).toBe('3');
    expect(screen.getByText('1 of 3 passed, 1 running')).toBeTruthy();
    const current = document.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain('Make');
  });

  it('marks a failed and a skipped step', () => {
    render(
      <CheckList>
        <CheckItem step={1} status="fail" label="Test" />
        <CheckItem step={2} status="skipped" label="Call">
          Not read.
        </CheckItem>
      </CheckList>
    );
    expect(screen.getByRole('img', { name: 'Step 1, failed' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Step 2, skipped' }).textContent).toBe('2');
  });
});
