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

  it('renders on the server', () => {
    expect(renderToString(<Page heading="T">x</Page>)).toContain('<h1');
  });
});
