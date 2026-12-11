'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import { DisclosureChevron } from './disclosure';
import { IconButton } from './icon-button';
import {
  navHeadingVariants,
  navItemActionVariants,
  navItemLinkVariants,
  navItemTrailingVariants,
  navItemVariants,
  navListVariants,
} from './nav-list.variants';

export type NavListProps = React.HTMLAttributes<HTMLUListElement>;

/** A list of app shell nav rows (links or buttons); put it in a `nav` landmark. */
export const NavList = React.forwardRef<HTMLUListElement, NavListProps>(
  ({ className, ...props }, ref) => (
    <ul ref={ref} className={cn(navListVariants(), className)} data-slot="nav-list" {...props} />
  )
);
NavList.displayName = 'NavList';

export interface NavItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** A link when set, otherwise a button. */
  href?: string;
  /** The page this row opens is shown: aria-current="page", accent fill, primary icon. */
  current?: boolean;
  icon?: React.ReactNode;
  /** Right-aligned meta text, count, state dot or pill. */
  trailing?: React.ReactNode;
  /** A control shown only on hover or focus, for example a small IconButton or a menu. */
  action?: React.ReactNode;
  /** Nesting depth, 0 for top-level rows; 14 px a level. */
  depth?: number;
  /** Leave undefined for a plain row; true or false shows the expand chevron. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

const nameOf = (children: React.ReactNode): string =>
  typeof children === 'string' || typeof children === 'number' ? String(children) : 'the';

const ExpandButton = ({ expanded, name, onToggle }: ExpandButtonProps) => (
  <IconButton
    size="sm"
    tabIndex={-1}
    tooltip={false}
    label={`${expanded ? 'Hide' : 'Show'} ${name} items`}
    aria-expanded={expanded}
    icon={<DisclosureChevron open={expanded} className="size-3.5 text-current" />}
    className="relative z-10 aria-expanded:bg-transparent hover:aria-expanded:bg-accent"
    onClick={onToggle}
  />
);
interface ExpandButtonProps {
  expanded: boolean;
  name: string;
  onToggle: () => void;
}

// With an action, the trailing mark and the action share one cell; hover swaps them.
const ActionSlot = ({ trailing, action }: Pick<NavItemProps, 'trailing' | 'action'>) => (
  <span className="relative z-10 grid shrink-0 place-items-center">
    {trailing != null && (
      <span
        className={cn(
          navItemTrailingVariants(),
          'pointer-events-none col-start-1 row-start-1 ml-0',
          SWAP_OUT
        )}
      >
        {trailing}
      </span>
    )}
    <span className={cn(navItemActionVariants(), 'col-start-1 row-start-1')}>{action}</span>
  </span>
);
const SWAP_OUT =
  'group-hover/nav:invisible group-focus-within/nav:invisible group-has-[[aria-expanded=true]]/nav:invisible';

const expandKeys =
  (
    expanded: boolean | undefined,
    onExpandedChange: ((expanded: boolean) => void) | undefined,
    onKeyDown: React.KeyboardEventHandler<HTMLAnchorElement> | undefined
  ) =>
  (e: React.KeyboardEvent<HTMLAnchorElement>): void => {
    onKeyDown?.(e);
    if (expanded === undefined || e.defaultPrevented) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    onExpandedChange?.(e.key === 'ArrowRight');
  };

/** One 30 px nav row: icon, label with ellipsis, trailing meta, hover action, expand chevron. */
export const NavItem = React.forwardRef<HTMLAnchorElement, NavItemProps>(
  (
    {
      current,
      icon,
      trailing,
      action,
      depth = 0,
      expanded,
      onExpandedChange,
      children,
      className,
      style,
      onKeyDown,
      ...rest
    },
    ref
  ) => {
    const Tag = (rest.href === undefined ? 'button' : 'a') as 'a';
    const pr = expanded !== undefined || action != null ? '6px' : '10px';
    return (
      <li className={cn(navItemVariants(), className)} data-slot="nav-item">
        <Tag
          ref={ref}
          {...(rest.href === undefined ? { type: 'button' } : {})}
          {...rest}
          aria-current={current ? 'page' : undefined}
          aria-expanded={expanded}
          className={navItemLinkVariants()}
          style={{
            paddingLeft: `calc(10px + ${depth} * var(--spacing-indent))`,
            paddingRight: pr,
            ...style,
          }}
          onKeyDown={expandKeys(expanded, onExpandedChange, onKeyDown)}
          data-slot="nav-item-link"
        >
          {icon}
          <span className="min-w-0 flex-1 truncate">{children}</span>
          {trailing != null && action == null && (
            <span className={navItemTrailingVariants()}>{trailing}</span>
          )}
        </Tag>
        {expanded !== undefined && (
          <ExpandButton
            expanded={expanded}
            name={nameOf(children)}
            onToggle={() => onExpandedChange?.(!expanded)}
          />
        )}
        {action != null && <ActionSlot trailing={trailing} action={action} />}
      </li>
    );
  }
);
NavItem.displayName = 'NavItem';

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
        <span className="invisible ml-auto flex group-hover/head:visible group-focus-within/head:visible has-[[aria-expanded=true]]:visible">
          {action}
        </span>
      )}
    </div>
  )
);
NavHeading.displayName = 'NavHeading';
