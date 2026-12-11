import * as React from 'react';
import { cn } from '../lib/utils';

export interface PageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Heading slot: a string renders as the 22 px page title, any node (a PageHeader) as is. */
  heading?: React.ReactNode;
  /** Controls at the right of a string heading. */
  actions?: React.ReactNode;
  /** Caps the content width, for example 720 or '60rem'; the page stays left-aligned. */
  maxWidth?: number | string;
}

const Heading = ({ heading, actions }: Pick<PageProps, 'heading' | 'actions'>) =>
  typeof heading === 'string' ? (
    <div className="mb-3 flex min-w-0 items-center gap-2" data-slot="page-heading">
      <h1 className="m-0 min-w-0 flex-1 truncate text-[1.375rem] leading-tight font-semibold text-foreground">
        {heading}
      </h1>
      {actions != null && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  ) : (
    heading
  );

/**
 * The main area of an app: a scroll box with the shell body padding (18 px, 48 px at the bottom).
 * Give it tabIndex={0} when the content has no focusable element, so the keyboard can scroll it.
 */
export const Page = React.forwardRef<HTMLDivElement, PageProps>(
  ({ heading, actions, maxWidth, className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'min-h-0 flex-1 overflow-auto px-[18px] pt-[18px] pb-12 text-row text-foreground',
        className
      )}
      data-slot="page"
      {...props}
    >
      <div className="min-w-0" style={maxWidth === undefined ? undefined : { maxWidth }}>
        {heading != null && <Heading heading={heading} actions={actions} />}
        {children}
      </div>
    </div>
  )
);
Page.displayName = 'Page';
