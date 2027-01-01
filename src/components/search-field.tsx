'use client';

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { useControlled } from '../lib/use-controlled';
import { cn } from '../lib/utils';
import { INSET_SLOT } from './control.variants';

export const searchFieldVariants = cva(
  [
    'flex min-w-0 cursor-text items-center gap-2.5 rounded-row border border-border bg-background pr-1 pl-[9px]',
    'text-muted-foreground transition-colors duration-fast focus-within-ring',
    '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-[1.75]',
  ],
  {
    variants: {
      /** md 32 px at 14 px (default), sm 28 px at 13 px. */
      size: { sm: 'h-7 text-ui', md: 'h-8 text-sm' },
    },
    defaultVariants: { size: 'md' },
  }
);

const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

export interface SearchFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'size' | 'value' | 'defaultValue' | 'onChange'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** md 32 px at 14 px (default), sm 28 px at 13 px. */
  size?: 'sm' | 'md';
  /** Leading 16 px icon; the search glyph by default, null for none. */
  icon?: React.ReactNode;
  /** Trailing slot: a Kbd hint or an IconButton, which is 24 px here. */
  end?: React.ReactNode;
}

/** A search or filter field: icon, input and a trailing slot in one bordered row. Escape clears it. */
export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      value: valueProp,
      defaultValue = '',
      onValueChange,
      size,
      icon = <SearchIcon />,
      end,
      className,
      onKeyDown,
      placeholder,
      ...props
    },
    ref
  ) => {
    const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
    const keys = (e: React.KeyboardEvent<HTMLInputElement>): void => {
      onKeyDown?.(e);
      if (e.defaultPrevented || e.key !== 'Escape' || !value) return;
      e.stopPropagation();
      setValue('');
    };
    return (
      <label className={cn(searchFieldVariants({ size }), className)} data-slot="search-field">
        {icon}
        <input
          ref={ref}
          type="search"
          autoComplete="off"
          aria-label={props['aria-label'] ?? placeholder}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={keys}
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          data-slot="search-field-input"
          {...props}
        />
        {end != null && (
          <span className={cn('ml-auto flex shrink-0 items-center gap-1', INSET_SLOT)}>{end}</span>
        )}
      </label>
    );
  }
);
SearchField.displayName = 'SearchField';
