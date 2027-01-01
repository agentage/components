'use client';

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../lib/utils';
import { Tooltip } from './tooltip';

export const iconButtonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-row',
    'text-muted-foreground transition-colors duration-fast focus-ring',
    'hover:bg-accent hover:text-foreground [&_svg]:shrink-0 [&_svg]:stroke-[1.75]',
    'aria-expanded:bg-accent aria-expanded:text-foreground',
    'aria-pressed:bg-accent aria-pressed:text-foreground aria-pressed:[&_svg]:text-primary',
    'disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent',
    'aria-disabled:cursor-default aria-disabled:opacity-50',
  ],
  {
    variants: {
      size: {
        sm: 'size-7 [&_svg]:size-4',
        md: 'size-8 [&_svg]:size-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'title'
> {
  /** The accessible name; it also shows as the tooltip. */
  label: string;
  icon: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** sm 28 px, md 32 px (default), both with a 16 px icon; 24 px inside a field or a nav row. */
  size?: 'sm' | 'md' | null;
  /** Toggle state: sets aria-pressed, keeps the accent surface and turns the icon primary. */
  pressed?: boolean;
  /** Show the label as a tooltip on hover and keyboard focus. Default true. */
  tooltip?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, icon, size, pressed, tooltip = true, className, ...props }, ref) => {
    const button = (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        data-slot="icon-button"
        className={cn(iconButtonVariants({ size }), className)}
        {...props}
      >
        {icon}
      </button>
    );
    if (!tooltip) return button;
    return (
      <Tooltip content={label} names>
        {button}
      </Tooltip>
    );
  }
);
IconButton.displayName = 'IconButton';
