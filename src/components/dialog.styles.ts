// The app shell dialog frame: 10 px radius, sidebar fill, 18 px body inset at 14 px text.
export const DIALOG_PANEL =
  'relative z-10 flex max-h-full w-full flex-col rounded-card border border-border bg-sidebar shadow-[var(--shadow-popover)] outline-none';

export const DIALOG_BODY = 'min-h-0 flex-1 overflow-auto p-[18px] text-sm';

export const DIALOG_FOOTER =
  'flex shrink-0 items-center justify-end gap-2 border-t border-border bg-muted/30 px-4 py-3';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl';

export const DIALOG_SIZE: Record<DialogSize, string> = {
  sm: 'max-w-[440px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[800px]',
  xl: 'h-[800px] max-w-[1020px]',
};
