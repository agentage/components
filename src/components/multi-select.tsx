'use client';

import * as React from 'react';
import { useControlled } from '../lib/use-controlled';
import { cn } from '../lib/utils';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuSeparator } from './dropdown-menu';
import { chevronProps } from './select.parts';
import { selectTriggerVariants } from './select.variants';
import type { SelectOption } from './select';

export interface MultiSelectLabels {
  /** The trigger text for more than `names` picks; default `3 selected`. */
  many?: (count: number) => string;
}

export interface MultiSelectProps {
  options: SelectOption[];
  /** The picked values; empty means all, shown as the placeholder. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The trigger text and the first item when nothing is picked, for example "All hosts". */
  placeholder: string;
  /** Trigger height: `md` 30 px (default), `sm` 28 px. */
  size?: 'sm' | 'md';
  disabled?: boolean;
  labels?: MultiSelectLabels;
  'aria-label'?: string;
  /** Classes of the trigger, for example a width; the list is never narrower than it. */
  className?: string;
}

// Up to this many picks the trigger lists their names, more show a count.
const NAMES = 2;

const summary = (picked: SelectOption[], placeholder: string, labels?: MultiSelectLabels) => {
  if (picked.length === 0) return placeholder;
  if (picked.length <= NAMES) return picked.map((o) => o.label).join(', ');
  return labels?.many?.(picked.length) ?? `${String(picked.length)} selected`;
};

/** A field that picks several values from a list; nothing picked means all. */
export const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue = [],
      onValueChange,
      placeholder,
      size = 'md',
      disabled = false,
      labels,
      'aria-label': ariaLabel,
      className,
    },
    ref
  ) => {
    const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
    const [width, setWidth] = React.useState<number>();
    const inner = React.useRef<HTMLButtonElement>(null);
    React.useImperativeHandle(ref, () => inner.current as HTMLButtonElement);
    const picked = options.filter((o) => value.includes(o.value));
    const text = summary(picked, placeholder, labels);
    const toggle = (v: string, on: boolean) =>
      setValue(on ? [...value, v] : value.filter((x) => x !== v));
    return (
      <DropdownMenu
        align="start"
        aria-label={ariaLabel ?? placeholder}
        className="max-h-[min(360px,60vh)] overflow-auto"
        onOpenChange={(open) => open && setWidth(inner.current?.offsetWidth)}
        trigger={
          <button
            ref={inner}
            type="button"
            disabled={disabled}
            aria-label={ariaLabel ? `${ariaLabel}: ${text}` : undefined}
            title={text}
            className={cn(selectTriggerVariants({ size }), className)}
            data-slot="multi-select"
          >
            <span className="min-w-0 flex-1 truncate text-left">{text}</span>
            <svg {...chevronProps} className="shrink-0 text-muted-foreground">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        }
      >
        <div style={{ minWidth: width }} data-slot="multi-select-list">
          <DropdownMenuCheckboxItem
            checked={picked.length === 0}
            onCheckedChange={() => setValue([])}
          >
            {placeholder}
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          {options.map((o) => (
            <DropdownMenuCheckboxItem
              key={o.value}
              checked={value.includes(o.value)}
              disabled={o.disabled}
              onCheckedChange={(on) => toggle(o.value, on)}
              className="whitespace-nowrap"
            >
              {o.label}
            </DropdownMenuCheckboxItem>
          ))}
        </div>
      </DropdownMenu>
    );
  }
);
MultiSelect.displayName = 'MultiSelect';
