import { cva } from 'class-variance-authority';

export const toastVariants = cva(
  'pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-lg border px-3.5 py-3 shadow-[var(--shadow-popover)] transition-all',
  {
    variants: {
      variant: {
        default: 'border-border bg-card text-card-foreground',
        // Status hue on border and an opaque tint (page text must not show through); text stays foreground.
        success:
          'border-success/50 bg-[color-mix(in_oklab,var(--color-success)_10%,var(--color-card))] text-card-foreground',
        destructive:
          'border-destructive/50 bg-[color-mix(in_oklab,var(--color-destructive)_10%,var(--color-card))] text-card-foreground',
        warning:
          'border-warning/50 bg-[color-mix(in_oklab,var(--color-warning)_10%,var(--color-card))] text-card-foreground',
        info: 'border-info/50 bg-[color-mix(in_oklab,var(--color-info)_10%,var(--color-card))] text-card-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);
