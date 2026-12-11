import { cva } from 'class-variance-authority';
import { MUTED_ON_HOVER } from '../lib/utils';

/** Menu surface: sm (default) 210 px, radius 8; md (the app shell menu) 200 px, radius 7. */
export const menuContentVariants = cva(
  [
    'z-[var(--z-dropdown,100)] border border-border bg-popover p-1 shadow-[var(--shadow-popover)] motion-safe:animate-menu-in',
    // Icon-less items line up with icon items.
    '[&:has([data-slot=menu-icon])_[data-slot$=item]:not(:has([data-slot=menu-icon]))]:pl-9',
  ],
  {
    variants: { size: { sm: 'min-w-52.5 rounded-lg', md: 'min-w-50 rounded-row' } },
    defaultVariants: { size: 'sm' },
  }
);

/** sm (default): 28 px item, 13 px text, radius 6; md (the app shell rows): 30 px, 13.5 px, radius 7. */
export const menuItemVariants = cva(
  [
    'flex w-full items-center gap-2.5 px-2.5 cursor-pointer transition-colors duration-fast',
    'disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent',
    'focus-ring focus:bg-accent focus:text-accent-foreground',
    // Meta text (counts, dates, keys) stays AA on the accent of a hovered or focused item.
    MUTED_ON_HOVER,
    'focus:on-accent',
  ],
  {
    variants: {
      variant: {
        default: 'text-popover-foreground hover:bg-accent hover:text-accent-foreground',
        destructive: 'text-destructive hover:bg-accent',
      },
      size: { sm: 'h-7 rounded-md text-ui', md: 'h-[30px] rounded-row text-row' },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
    },
  }
);

/** Small uppercase group label inside a menu. */
export const menuLabelVariants = cva(
  'flex h-6.5 items-center px-2.5 text-2xs font-normal uppercase tracking-[0.08em] text-muted-foreground'
);
