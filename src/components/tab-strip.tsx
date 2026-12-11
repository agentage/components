'use client';

import * as React from 'react';
import { useControlled } from '../lib/use-controlled';
import { cn } from '../lib/utils';
import {
  tabStripCloseVariants,
  tabStripListVariants,
  tabStripTabVariants,
  tabStripTriggerVariants,
  tabStripVariants,
} from './tab-strip.variants';

export interface TabStripTab {
  id: string;
  title: string;
  /** Leading 16 px icon; primary while the tab is active. */
  icon?: React.ReactNode;
}

export interface TabStripProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  tabs: TabStripTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Shows a close button on each tab; Delete closes the focused tab. */
  onClose?: (id: string) => void;
  /** Controls before the tabs, for example an "All tabs" menu. */
  start?: React.ReactNode;
  /** Controls after the tabs, for example a "New tab" button. */
  end?: React.ReactNode;
}

const XIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const NAV: Record<string, (i: number, n: number) => number> = {
  ArrowRight: (i, n) => (i + 1) % n,
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  Home: () => 0,
  End: (_i, n) => n - 1,
};

const focusTab = (list: HTMLElement | null, id: string | undefined): void => {
  if (id === undefined) return;
  requestAnimationFrame(() =>
    list?.querySelector<HTMLElement>(`[data-tab-id="${CSS.escape(id)}"]`)?.focus()
  );
};

/** Closable tabs (WAI-ARIA tabs, automatic activation): arrows, Home, End, Delete closes. */
export const TabStrip = React.forwardRef<HTMLDivElement, TabStripProps>(
  (
    {
      tabs,
      value: valueProp,
      defaultValue,
      onValueChange,
      onClose,
      start,
      end,
      className,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useControlled(valueProp, defaultValue ?? tabs[0]?.id, onValueChange);
    const list = React.useRef<HTMLDivElement>(null);
    const active = tabs.some((t) => t.id === value) ? value : tabs[0]?.id;
    React.useEffect(() => {
      const el = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
      el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [active, tabs.length]);
    const close = (i: number): void => {
      onClose?.(tabs[i].id);
      focusTab(list.current, (tabs[i + 1] ?? tabs[i - 1])?.id);
    };
    const keys = (e: React.KeyboardEvent, i: number): void => {
      const nav = NAV[e.key];
      if (nav) {
        const next = tabs[nav(i, tabs.length)];
        setValue(next.id);
        focusTab(list.current, next.id);
      } else if (e.key === 'Delete' && onClose) close(i);
      else return;
      e.preventDefault();
    };
    return (
      <div ref={ref} className={cn(tabStripVariants(), className)} data-slot="tab-strip">
        {start}
        <div ref={list} role="tablist" className={tabStripListVariants()} {...props}>
          {tabs.map((t, i) => (
            <div key={t.id} role="presentation" className={tabStripTabVariants()} title={t.title}>
              <button
                type="button"
                role="tab"
                data-tab-id={t.id}
                aria-selected={t.id === active}
                aria-keyshortcuts={onClose ? 'Delete' : undefined}
                tabIndex={t.id === active ? 0 : -1}
                className={tabStripTriggerVariants()}
                onClick={() => setValue(t.id)}
                onKeyDown={(e) => keys(e, i)}
              >
                {t.icon}
                <span className="min-w-0 flex-1 truncate">{t.title}</span>
              </button>
              {onClose && (
                // A tablist may hold tabs only: the close mark is for the pointer, Delete is the key.
                <span
                  aria-hidden="true"
                  title={`Close ${t.title}`}
                  className={tabStripCloseVariants()}
                  onClick={() => close(i)}
                  data-slot="tab-strip-close"
                >
                  <XIcon />
                </span>
              )}
            </div>
          ))}
        </div>
        {end}
      </div>
    );
  }
);
TabStrip.displayName = 'TabStrip';
