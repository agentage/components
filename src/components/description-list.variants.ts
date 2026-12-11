import { cva } from 'class-variance-authority';

export const descriptionListVariants = cva('m-0 grid gap-x-3 gap-y-2.5 text-ui', {
  variants: {
    /** `editable`: rows of Property editors, centred on their 24 px value buttons. */
    variant: {
      default: '',
      editable: 'items-center gap-y-1.5',
      inline: '',
    },
    labelWidth: {
      sm: '',
      md: '',
      auto: '',
    },
    /** md: the app shell details panel, 12 px terms beside 13.5 px values. */
    size: {
      sm: '',
      md: 'text-row leading-5 [&_dt]:self-baseline [&_dt]:text-xs [&_dd]:self-baseline',
    },
    /** `responsive`: one pair per row, two pairs once the container is 520 px or wider. */
    columns: {
      1: '',
      2: 'gap-x-4',
      responsive: '@min-[520px]:gap-x-4',
    },
  },
  compoundVariants: [
    { columns: [1, 'responsive'], labelWidth: 'sm', class: 'grid-cols-[90px_minmax(0,1fr)]' },
    { columns: [1, 'responsive'], labelWidth: 'md', class: 'grid-cols-[110px_minmax(0,1fr)]' },
    { columns: [1, 'responsive'], labelWidth: 'auto', class: 'grid-cols-[auto_minmax(0,1fr)]' },
    {
      columns: 2,
      labelWidth: 'sm',
      class: 'grid-cols-[90px_minmax(0,1fr)_90px_minmax(0,1fr)]',
    },
    {
      columns: 2,
      labelWidth: 'md',
      class: 'grid-cols-[110px_minmax(0,1fr)_110px_minmax(0,1fr)]',
    },
    {
      columns: 2,
      labelWidth: 'auto',
      class: 'grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)]',
    },
    {
      columns: 'responsive',
      labelWidth: 'sm',
      class: '@min-[520px]:grid-cols-[90px_minmax(0,1fr)_90px_minmax(0,1fr)]',
    },
    {
      columns: 'responsive',
      labelWidth: 'md',
      class: '@min-[520px]:grid-cols-[110px_minmax(0,1fr)_110px_minmax(0,1fr)]',
    },
    {
      columns: 'responsive',
      labelWidth: 'auto',
      class: '@min-[520px]:grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)]',
    },
  ],
  defaultVariants: { variant: 'default', labelWidth: 'sm', columns: 1, size: 'sm' },
});

/** `inline`: pairs side by side, label over value; one row once the container is 15rem wide. */
export const DESCRIPTION_LIST_INLINE = [
  'm-0 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs',
  '@min-[15rem]:auto-cols-fr @min-[15rem]:grid-flow-col @min-[15rem]:grid-cols-none',
  '[&>div]:min-w-0 [&_dt]:truncate [&_dd]:truncate [&_dd]:font-medium [&_dd]:tabular-nums',
].join(' ');
