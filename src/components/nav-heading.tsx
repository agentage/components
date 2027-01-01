'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { INSET_SLOT } from './control.variants';
import { DisclosureChevron } from './disclosure';
import { navHeadingVariants } from './nav-list.variants';

export interface NavHeadingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A control shown on hover or focus at the right, for example an add button. */
  action?: React.ReactNode;
  /** Set it to make the title a collapse button (the chevron shows on hover). */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

/** A 26 px section heading over a `NavList`; give the list `aria-labelledby` its id. */
export const NavHeading = React.forwardRef<HTMLDivElement, NavHeadingProps>(
  ({ action, expanded, onExpandedChange, className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(navHeadingVariants(), className)}
      data-slot="nav-heading"
      {...props}
    >
      {expanded === undefined ? (
        <span className="min-w-0 truncate">{children}</span>
      ) : (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => onExpandedChange?.(!expanded)}
          className="flex min-h-6 cursor-pointer items-center gap-1 rounded-row focus-ring"
        >
          {children}
          <DisclosureChevron
            open={expanded}
            className="size-3.5 text-current opacity-0 group-hover/head:opacity-100 group-focus-within/head:opacity-100"
          />
        </button>
      )}
      {action != null && (
        <span
          className={cn(
            'invisible ml-auto flex group-hover/head:visible group-focus-within/head:visible has-[[aria-expanded=true]]:visible',
            INSET_SLOT
          )}
        >
          {action}
        </span>
      )}
    </div>
  )
);
NavHeading.displayName = 'NavHeading';
