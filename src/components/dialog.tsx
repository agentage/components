'use client';

import type { ReactNode } from 'react';
import { cn } from '../lib/utils';
import { ConfirmDialog } from './dialog.confirm';
import { DIALOG_FOOTER, DIALOG_SIZE, type DialogSize } from './dialog.styles';
import { DialogWindow } from './dialog.window';

export { DialogWindow } from './dialog.window';
export type { DialogWindowProps } from './dialog.window';

export interface DialogProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'draggable'
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /**
   * Makes it a confirm dialog with Cancel and Confirm. A returned promise keeps it open with a
   * pending confirm; it closes on resolve only.
   */
  onConfirm?: () => void | Promise<unknown>;
  /** Confirm button text. Default `Confirm`. */
  confirmLabel?: string;
  /** Colour of the confirm button. */
  tone?: 'default' | 'destructive';
  /** A phrase the user must retype before Confirm is enabled, usually the resource name. */
  confirmText?: string;
  /** Confirm in flight from the caller's own state. */
  pending?: boolean;
  /** Width: sm 440 px, md 560 px (default), lg 800 px; xl is the 1020 x 800 px app settings box. */
  size?: DialogSize;
  /** `false` turns off Escape, the backdrop and the close button. Default `true`. */
  dismissible?: boolean;
  /** Element that takes the focus on open, in place of the default. */
  initialFocus?: React.RefObject<HTMLElement | null>;
  children?: ReactNode;
}

/** A centred modal dialog; with `onConfirm` it is a confirm dialog with a safe default. */
export const Dialog = ({
  size = 'md',
  onConfirm,
  confirmLabel,
  tone,
  confirmText,
  pending,
  className,
  ...props
}: DialogProps): React.JSX.Element | null =>
  onConfirm ? (
    <ConfirmDialog
      {...props}
      className={cn(DIALOG_SIZE[size], className)}
      onConfirm={onConfirm}
      confirmLabel={confirmLabel}
      tone={tone}
      confirmText={confirmText}
      pending={pending}
    />
  ) : (
    <DialogWindow {...props} className={className} size={size} />
  );

export type DialogFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** Action row at the bottom of a plain dialog body, bleeding to the panel edges. */
export const DialogFooter = ({ className, ...props }: DialogFooterProps): React.JSX.Element => (
  <div
    data-slot="dialog-footer"
    className={cn(DIALOG_FOOTER, '-mx-[18px] -mb-[18px] mt-[18px] rounded-b-card', className)}
    {...props}
  />
);
