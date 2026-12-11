import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeBlock } from './code-block';
import { CopyButton } from './copy-button';
import { LogView } from './log-view';
import { Markdown } from './markdown';

describe('copy buttons share the IconButton look', () => {
  it('an icon-only CopyButton is muted with a hover fill and the row radius', () => {
    render(<CopyButton text="x" label="Copy id" iconOnly />);
    const cls = screen.getByRole('button', { name: 'Copy id' }).className;
    for (const c of ['size-6', 'rounded-row', 'text-muted-foreground', 'hover:bg-accent']) {
      expect(cls).toContain(c);
    }
  });

  it('the CodeBlock copy button has the row radius and the pointer cursor', () => {
    render(<CodeBlock code="echo hi" />);
    const cls = screen.getByRole('button', { name: 'Copy code' }).className;
    expect(cls).toContain('rounded-row');
    expect(cls).toContain('cursor-pointer');
  });
});

describe('LogView lines', () => {
  const lines = [
    { id: 'a', level: 'info' as const, message: 'one' },
    { id: 'b', level: 'warn' as const, message: 'two', fields: { k: 1 } },
  ];

  it('names each Copy line button uniquely by its line number', () => {
    render(<LogView lines={lines} />);
    expect(screen.getByRole('button', { name: 'Copy line 1' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Copy line 2' })).not.toBeNull();
  });

  it('shows the pointer only on a line that opens its fields', () => {
    const { container } = render(<LogView lines={lines} />);
    const plain = container.querySelector('[data-line="a"] > div') as HTMLElement;
    const open = container.querySelector('[data-line="b"] > div') as HTMLElement;
    expect(plain.className).toContain('cursor-default');
    expect(open.className).toContain('cursor-pointer');
  });
});

describe('Markdown task list', () => {
  it('wraps each task box in a 24 px label target', () => {
    const { container } = render(<Markdown>{'- [x] done\n- [ ] todo'}</Markdown>);
    const boxes = container.querySelectorAll('input[type="checkbox"]');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].parentElement?.tagName).toBe('LABEL');
    expect(boxes[0].parentElement?.className).toContain('size-6');
    expect(boxes[0].className).not.toContain('size-');
  });
});
