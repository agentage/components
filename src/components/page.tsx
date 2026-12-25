import * as React from 'react';
import { cn } from '../lib/utils';

export interface PageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Heading slot: a string renders as the 22 px page title, any node (a PageHeader) as is. */
  heading?: React.ReactNode;
  /**
   * Controls at the right of a string heading, or in a right-aligned row of their own when there
   * is no heading. Ignored with a node heading, which holds its own controls.
   */
  actions?: React.ReactNode;
  /** Caps the content width, for example 720 or '60rem'; the page stays left-aligned. */
  maxWidth?: number | string;
  /**
   * The page fills its height and does not scroll: a child with `flex-1 min-h-0` takes the rest
   * and owns the scroll, so the bottom padding is 18 px, not 48 px.
   */
  fill?: boolean;
}

type HeadingProps = Pick<PageProps, 'heading' | 'actions' | 'fill'>;

const Heading = ({ heading, actions, fill }: HeadingProps) => {
  if (heading == null || typeof heading === 'boolean') {
    if (actions == null || typeof actions === 'boolean') return null;
    return (
      <div className="mb-3 flex shrink-0 items-center justify-end gap-2" data-slot="page-actions">
        {actions}
      </div>
    );
  }
  if (typeof heading !== 'string') {
    return fill ? <div className="shrink-0">{heading}</div> : heading;
  }
  return (
    <div className="mb-3 flex min-w-0 shrink-0 items-center gap-2" data-slot="page-heading">
      <h1 className="m-0 min-w-0 flex-1 truncate text-[1.375rem] leading-tight font-semibold text-foreground">
        {heading}
      </h1>
      {actions != null && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
};

/**
 * The main area of an app: a scroll box with the shell body padding (18 px, 48 px at the bottom).
 * Give it tabIndex={0} when the content has no focusable element, so the keyboard can scroll it.
 * With `fill` the box does not scroll; a child does.
 */
export const Page = React.forwardRef<HTMLDivElement, PageProps>(
  ({ heading, actions, maxWidth, fill = false, className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'min-h-0 flex-1 px-[18px] pt-[18px] text-row text-foreground',
        fill ? 'flex flex-col overflow-hidden pb-[18px]' : 'overflow-auto pb-12',
        className
      )}
      data-slot="page"
      {...props}
    >
      <div
        className={cn('min-w-0', fill && 'flex min-h-0 flex-1 flex-col')}
        style={maxWidth === undefined ? undefined : { maxWidth }}
      >
        <Heading heading={heading} actions={actions} fill={fill} />
        {children}
      </div>
    </div>
  )
);
Page.displayName = 'Page';
