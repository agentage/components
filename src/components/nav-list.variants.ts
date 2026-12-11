import { cva } from 'class-variance-authority';

/** The list of app shell nav rows: 1 px between rows, 8 px from the pane edge, 3 px air. */
export const navListVariants = cva('m-0 flex list-none flex-col gap-px px-2 py-[3px]');

const FOCUS =
  'has-[[data-slot=nav-item-link]:focus-visible]:outline-2 has-[[data-slot=nav-item-link]:focus-visible]:-outline-offset-2 has-[[data-slot=nav-item-link]:focus-visible]:outline-ring';
const CURRENT =
  'has-[[aria-current=page]]:bg-accent has-[[aria-current=page]]:text-foreground has-[[aria-current=page]]:on-accent';

/** One 30 px row: muted at rest, accent fill and foreground on hover and when current. */
export const navItemVariants = cva([
  'group/nav relative flex h-[30px] items-center rounded-row pr-[3px] text-row',
  'text-muted-foreground transition-colors duration-fast',
  'hover:bg-accent hover:text-foreground hover:on-accent',
  CURRENT,
  FOCUS,
]);

export const navItemLinkVariants = cva([
  'flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 self-stretch text-left text-current no-underline outline-none',
  // The whole row is the hit area; the trailing controls sit above it.
  'after:absolute after:inset-0 after:rounded-row',
  '[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:stroke-[1.75] aria-[current=page]:[&>svg:first-child]:text-primary',
  'aria-[current=page]:[&>[data-slot=nav-item-icon]]:text-primary',
]);

export const navItemTrailingVariants = cva(
  'ml-auto flex shrink-0 items-center text-xs whitespace-nowrap text-muted-foreground group-hover/nav:text-foreground group-has-[[aria-current=page]]/nav:text-foreground'
);

/** The hover-only action slot: shown on hover, keyboard focus or while its menu is open. */
export const navItemActionVariants = cva(
  'flex min-w-6 shrink-0 items-center justify-center invisible group-hover/nav:visible group-focus-within/nav:visible has-[[aria-expanded=true]]:visible'
);

/** A 26 px section heading over a nav list: 12 px muted text, an optional collapse and action. */
export const navHeadingVariants = cva(
  'group/head mx-2 flex h-[26px] items-center pr-1 pl-2.5 text-xs text-muted-foreground'
);
