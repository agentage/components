import { cva } from 'class-variance-authority';

/** The tree box: rows 1 px apart, 8 px from the pane edge. */
export const treeViewVariants = cva('flex flex-col gap-px px-2 outline-none');

/** One tree row: md 30 px, sm 26 px; muted at rest, accent fill when hovered, selected or current. */
export const treeRowVariants = cva(
  [
    'group/tree flex shrink-0 cursor-pointer items-center gap-2.5 rounded-row pr-2.5 text-row whitespace-nowrap select-none',
    'text-muted-foreground transition-colors duration-fast focus-ring',
    'hover:bg-accent hover:text-foreground hover:on-accent',
    'aria-selected:bg-accent aria-selected:text-foreground aria-selected:on-accent',
    'aria-[current]:bg-accent aria-[current]:text-foreground aria-[current]:on-accent',
  ],
  {
    variants: {
      size: { sm: 'h-[26px]', md: 'h-[30px]' },
    },
    defaultVariants: { size: 'md' },
  }
);

export const treeIconVariants = cva(
  'flex shrink-0 [&_svg]:size-4 [&_svg]:stroke-[1.75] group-aria-selected/tree:text-primary group-aria-[current]/tree:text-primary'
);

export const treeCountVariants = cva(
  'ml-auto shrink-0 text-xs text-muted-foreground group-hover/tree:text-foreground group-aria-selected/tree:text-foreground group-aria-[current]/tree:text-foreground'
);
