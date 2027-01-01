import { cva } from 'class-variance-authority';

/** The strip row: start slot, the scrolling tabs, end slot; 4 px apart, 28 px high or the height of a taller slot. */
export const tabStripVariants = cva('flex min-h-7 min-w-0 items-center gap-1');

/** The tablist: scrolls sideways without a scrollbar. */
export const tabStripListVariants = cva(
  'flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
);

/** One tab box: icon, title (96 to 180 px, ellipsis) and the close button share its fill. */
export const tabStripTabVariants = cva([
  'group/tab flex h-7 max-w-[180px] min-w-24 flex-[0_1_auto] items-center rounded-row pr-0.5 text-row',
  'text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground hover:on-accent',
  'has-[[aria-selected=true]]:bg-accent has-[[aria-selected=true]]:text-foreground has-[[aria-selected=true]]:on-accent',
  'has-[[role=tab]:focus-visible]:outline-2 has-[[role=tab]:focus-visible]:-outline-offset-2 has-[[role=tab]:focus-visible]:outline-ring',
]);

export const tabStripTriggerVariants = cva([
  'flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1.5 self-stretch pl-2 text-left outline-none',
  '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-[1.75] aria-selected:[&>svg]:text-primary',
]);

export const tabStripCloseVariants = cva([
  'grid size-6 shrink-0 cursor-pointer place-items-center rounded-row text-muted-foreground',
  'transition-colors duration-fast hover:bg-sidebar hover:text-foreground',
  '[&>svg]:size-3.5 [&>svg]:stroke-[1.75]',
]);
