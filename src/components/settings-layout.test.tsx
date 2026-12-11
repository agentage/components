import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SettingsHeading, SettingsLayout, SettingsRow, SettingsSection } from './settings-layout';

describe('SettingsLayout', () => {
  it('puts the search and the section list in a named nav beside the main pane', () => {
    render(
      <SettingsLayout
        nav={
          <ul>
            <li>Account</li>
          </ul>
        }
        search={<input aria-label="Search settings" />}
      >
        <SettingsSection title="Account" meta="Pro" description="Your name and id.">
          <SettingsHeading>Interface zoom</SettingsHeading>
        </SettingsSection>
      </SettingsLayout>
    );
    expect(screen.getByRole('navigation', { name: 'Settings sections' }).textContent).toBe(
      'Account'
    );
    expect(screen.getByRole('textbox', { name: 'Search settings' })).not.toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: 'Account' })).not.toBeNull();
    expect(screen.getByRole('heading', { level: 4, name: 'Interface zoom' })).not.toBeNull();
    expect(screen.getByText('Pro').className).toContain('text-muted-foreground');
    const root = document.querySelector('[data-slot="settings-layout"]') as HTMLElement;
    expect(root.className).toContain('grid-cols-[232px_minmax(0,1fr)]');
  });

  it('names a row group by its label and keeps the control at the right', () => {
    render(
      <SettingsRow label="Show a toast" description="For each notice">
        <button type="button" aria-label="Show a toast">
          on
        </button>
      </SettingsRow>
    );
    const row = screen.getByRole('group', { name: 'Show a toast' });
    expect(row.className).toContain('min-h-[30px]');
    expect(row.lastElementChild?.tagName).toBe('BUTTON');
    expect(screen.getByText('For each notice').className).toContain('text-xs');
  });

  it('renders on the server', () => {
    expect(renderToString(<SettingsLayout nav={null}>x</SettingsLayout>)).toContain('nav');
  });
});
