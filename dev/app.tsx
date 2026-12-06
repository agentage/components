'use client';
import { useState } from 'react';
import { ToastProvider, ToggleGroup } from '../src';
import { DocsNav } from './components/docs-nav';
import { HeaderLinks } from './components/header-links';
import { Search } from './components/search';
import { BrandedLogo } from './lib/icons';
import { Link, RouterProvider, useRoute } from './lib/router';
import { Routed } from './routed';

const TOP_NAV = [
  { to: '/components', label: 'Components' },
  { to: '/components/patterns', label: 'Patterns' },
  { to: '/install', label: 'Getting started' },
  { to: '/theming', label: 'Theming' },
];

const isActive = (path: string, to: string): boolean =>
  to === '/components'
    ? path.startsWith(to) && !path.startsWith('/components/patterns')
    : path.startsWith(to);

const Shell = () => {
  const { path } = useRoute();
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>('dark');
  const handleTheme = (v: string): void => {
    const next = v as typeof theme;
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex min-h-14 max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <Link
              to="/"
              aria-label="Agentage home"
              className="rounded-md transition-opacity hover:opacity-80"
            >
              <BrandedLogo />
            </Link>
            <nav className="flex flex-wrap items-center gap-1">
              {TOP_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive(path, item.to)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <HeaderLinks install />
            <Search />
            <ToggleGroup
              value={theme}
              onValueChange={handleTheme}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
                { value: 'system', label: 'System' },
              ]}
              columns={3}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6">
        <DocsNav />
        <main className="min-w-0 flex-1 py-8">
          <Routed />
        </main>
      </div>
    </div>
  );
};

export const App = () => (
  <RouterProvider>
    <ToastProvider>
      <Shell />
    </ToastProvider>
  </RouterProvider>
);
