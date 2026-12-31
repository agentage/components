import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Page } from './page';

describe('Page', () => {
  it('is a padded scroll box with a string heading as h1 and its actions', () => {
    const { container } = render(
      <Page heading="Alex" actions={<button type="button">Edit</button>}>
        body
      </Page>
    );
    const root = container.querySelector('[data-slot="page"]') as HTMLElement;
    for (const c of ['overflow-auto', 'px-[18px]', 'pt-[18px]', 'pb-12', 'min-h-0']) {
      expect(root.className).toContain(c);
    }
    expect(screen.getByRole('heading', { level: 1, name: 'Alex' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Edit' })).not.toBeNull();
  });

  it('renders a node heading as is and caps the width', () => {
    const { container } = render(
      <Page heading={<header>Custom</header>} maxWidth={720} className="bg-card" tabIndex={0}>
        body
      </Page>
    );
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('Custom').tagName).toBe('HEADER');
    const root = container.firstElementChild as HTMLElement;
    expect((root.firstElementChild as HTMLElement).style.maxWidth).toBe('720px');
    expect(root.className.endsWith('bg-card')).toBe(true);
    expect(root.tabIndex).toBe(0);
  });

  it('puts actions without a heading in a row above the children', () => {
    const { container } = render(
      <Page actions={<button type="button">Add</button>}>
        <p>body</p>
      </Page>
    );
    const row = container.querySelector('[data-slot="page-actions"]') as HTMLElement;
    for (const c of ['justify-end', 'gap-2', 'mb-3']) expect(row.className).toContain(c);
    expect(row.contains(screen.getByRole('button', { name: 'Add' }))).toBe(true);
    expect(row.nextElementSibling?.textContent).toBe('body');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('ignores actions with a node heading', () => {
    render(<Page heading={<header>Custom</header>} actions={<button type="button">Add</button>} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('fills the height without its own scroll', () => {
    const { container } = render(
      <Page fill heading={<header>Custom</header>}>
        body
      </Page>
    );
    const root = container.firstElementChild as HTMLElement;
    for (const c of ['flex', 'flex-col', 'overflow-hidden', 'pb-[18px]']) {
      expect(root.classList.contains(c)).toBe(true);
    }
    expect(root.className).not.toContain('overflow-auto');
    expect(root.className).not.toContain('pb-12');
    const inner = root.firstElementChild as HTMLElement;
    for (const c of ['flex', 'min-h-0', 'flex-1', 'flex-col']) {
      expect(inner.classList.contains(c)).toBe(true);
    }
    expect(screen.getByText('Custom').parentElement?.className).toBe('shrink-0');
  });

  it('renders on the server', () => {
    expect(renderToString(<Page heading="T">x</Page>)).toContain('<h1');
  });
});
