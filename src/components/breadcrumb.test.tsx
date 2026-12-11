import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb';

const setup = () =>
  render(
    <Breadcrumb className="mb-2">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem>
          <BreadcrumbPage>Settings</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );

describe('Breadcrumb', () => {
  it('routes the root className through cn()', () => {
    setup();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).className).toContain('mb-2');
  });

  it('renders the current page as a plain span, not a fake link', () => {
    setup();
    const page = screen.getByText('Settings');
    expect(page.tagName).toBe('SPAN');
    expect(page.getAttribute('aria-current')).toBe('page');
    expect(page.getAttribute('role')).toBe(null);
    expect(page.getAttribute('aria-disabled')).toBe(null);
    expect(screen.queryAllByRole('link')).toHaveLength(1);
  });

  it('gives breadcrumb links a focus-visible ring', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Home' }).className).toContain('focus-ring');
  });

  it('renders the path variant with slash separators on the nav', () => {
    render(
      <Breadcrumb variant="path">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">services</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>notes.md</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav.dataset.variant).toBe('path');
    expect(nav.textContent).toContain('/');
  });

  it('truncates single items and keeps the hover fill inside the link padding', () => {
    setup();
    const link = screen.getByRole('link', { name: 'Home' });
    for (const c of ['truncate', 'px-1', 'hover:bg-accent', 'rounded-row']) {
      expect(link.className).toContain(c);
    }
    expect(link.className).not.toMatch(/(^|\s)-m/);
    expect(link.closest('ol')?.className).toContain('overflow-hidden');
    expect(screen.getByText('Settings').className).toContain('truncate');
  });

  it('collapses middle crumbs into a named ellipsis', () => {
    render(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">demo</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbEllipsis />
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>alex.md</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
    expect(screen.getByText('More pages').className).toContain('sr-only');
    expect(screen.getByText('…').getAttribute('aria-hidden')).toBe('true');
  });
});
