import { cva } from 'class-variance-authority';

/** Buttons and toolbar controls: md 32 px at 14 px, sm 28 px at 13 px, 16 px icons. */
export const controlVariants = cva(
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg [&_svg]:shrink-0',
  {
    variants: {
      size: {
        md: 'h-8 gap-1.5 px-3 text-sm [&_svg:not([class*=size-])]:size-4',
        sm: 'h-7 gap-1.5 px-2.5 text-ui [&_svg:not([class*=size-])]:size-4',
      },
    },
    defaultVariants: { size: 'md' },
  }
);

/** Form fields (Input, Select, DatePicker triggers, SearchField): md 32 px at 14 px, sm 28 px at 13 px. */
export const fieldVariants = cva(
  'w-full rounded-row border border-border bg-muted/30 transition-colors duration-fast focus-ring placeholder:text-muted-foreground/60 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        md: 'h-8 px-2.5 text-sm',
        sm: 'h-7 px-2 text-ui',
      },
      error: { true: 'border-destructive', false: '' },
    },
    defaultVariants: { size: 'md', error: false },
  }
);

/** An icon button inside a field, a nav row, a header row or a text row: 24 px with a 14 px icon at any size. */
export const INSET_ICON_BUTTON = 'size-6 [&_svg]:size-3.5';

/** A text button inside a field or a one-line card row. */
export const INSET_TEXT_BUTTON = 'h-6 px-2 text-xs';

/** `INSET_ICON_BUTTON` for the IconButton a caller puts in a slot of such a row. */
export const INSET_SLOT =
  '[&_[data-slot=icon-button]]:size-6 [&_[data-slot=icon-button]_svg]:size-3.5';
