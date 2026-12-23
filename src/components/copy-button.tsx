'use client';
import * as React from 'react';
import { useState } from 'react';
import { type VariantProps } from 'class-variance-authority';
import { copyText } from '../lib/copy-text';
import { cn } from '../lib/utils';
import { buttonVariants } from './button.variants';
import { iconButtonVariants } from './icon-button';

const CopyIcon = ({ className }: { className?: string }): React.JSX.Element => (
  <svg
    className={className}
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const CheckIcon = ({ className }: { className?: string }): React.JSX.Element => (
  <svg
    className={className}
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ErrorIcon = ({ className }: { className?: string }): React.JSX.Element => (
  <svg
    className={className}
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);

export interface CopyButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof buttonVariants> {
  text: string;
  label?: string;
  successLabel?: string;
  /** Shown briefly when both the async and legacy copy paths fail. */
  errorLabel?: string;
  duration?: number;
  /** The 24 px IconButton look (muted, hover fill) with a 14 px glyph; `size` and `variant` are ignored. */
  iconOnly?: boolean;
}

export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      text,
      label = 'Copy',
      successLabel = 'Copied',
      errorLabel = 'Failed',
      duration = 1500,
      iconOnly = false,
      variant = 'outline',
      size,
      className,
      onClick,
      ...props
    },
    ref
  ) => {
    const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
    const copied = state === 'copied';
    const failed = state === 'error';
    const mounted = React.useRef(true);
    const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

    React.useEffect(() => {
      mounted.current = true;
      return () => {
        mounted.current = false;
        clearTimeout(timer.current);
      };
    }, []);

    const handle = async (e: React.MouseEvent<HTMLButtonElement>): Promise<void> => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      const ok = await copyText(text);
      if (!mounted.current) return;
      setState(ok ? 'copied' : 'error');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState('idle'), duration);
    };

    const currentLabel = copied ? successLabel : failed ? errorLabel : label;
    const glyph = iconOnly ? 'size-3.5' : undefined;

    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          iconOnly
            ? iconButtonVariants({ size: 'sm' })
            : buttonVariants({ variant, size: size ?? 'sm' }),
          className
        )}
        onClick={handle}
        aria-label={iconOnly ? currentLabel : undefined}
        data-slot="copy-button"
        data-copied={copied || undefined}
        data-error={failed || undefined}
        {...props}
      >
        {copied ? (
          <CheckIcon className={glyph} />
        ) : failed ? (
          <ErrorIcon className={glyph} />
        ) : (
          <CopyIcon className={glyph} />
        )}
        {!iconOnly && (
          // All labels share one grid cell so the button width never shifts on state change.
          <span className="inline-grid" aria-live="polite">
            <span
              className={cn('col-start-1 row-start-1', state !== 'idle' && 'invisible')}
              aria-hidden={state !== 'idle' || undefined}
            >
              {label}
            </span>
            <span
              className={cn('col-start-1 row-start-1', !copied && 'invisible')}
              aria-hidden={!copied || undefined}
            >
              {successLabel}
            </span>
            <span
              className={cn('col-start-1 row-start-1', !failed && 'invisible')}
              aria-hidden={!failed || undefined}
            >
              {errorLabel}
            </span>
          </span>
        )}
      </button>
    );
  }
);
CopyButton.displayName = 'CopyButton';
