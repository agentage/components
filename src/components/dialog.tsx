'use client';

import { useCallback, useId, useRef, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { OverlayLayerProvider } from '../lib/overlay-layer';
import {
  DialogBackdrop,
  DialogClose,
  DialogPortal,
  DialogTitleBar,
  useDialogShell,
} from './dialog-shell';
import { ConfirmDialog } from './dialog.confirm';
import { DialogHandles } from './dialog.handles';
import { useDialogRect } from './dialog.rect';

const SIZE = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'h-[800px] max-w-[1020px]',
} as const;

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
  /** Width: sm 384 px, md 448 px (default), lg 672 px; xl is the 1020 x 800 px app settings box. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** The body has no padding and does not scroll, for a full-bleed layout that scrolls its own panes. */
  flush?: boolean;
  /** Move it by the title bar; Alt+arrows move it from the keyboard. Plain dialogs only. */
  draggable?: boolean;
  /** Resize it by the edges and corners; Alt+Shift+arrows from the keyboard. Plain dialogs only. */
  resizable?: boolean;
  children?: ReactNode;
}

/** A centred modal dialog; with `onConfirm` it is a confirm dialog with a safe default. */
export const Dialog = ({
  size = 'md',
  draggable: _d,
  resizable: _r,
  flush: _f,
  ...props
}: DialogProps): React.JSX.Element | null =>
  props.onConfirm ? (
    <ConfirmDialog
      {...props}
      className={cn(SIZE[size], props.className)}
      onConfirm={props.onConfirm}
    />
  ) : (
    <PlainDialog size={size} draggable={_d} resizable={_r} flush={_f} {...props} />
  );

const PlainDialog = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm: _onConfirm,
  confirmLabel: _confirmLabel,
  tone: _tone,
  confirmText: _confirmText,
  pending: _pending,
  size = 'md',
  draggable,
  resizable,
  flush,
  children,
  className,
  style,
  ...props
}: DialogProps): React.JSX.Element | null => {
  const onClose = useCallback((): void => onOpenChange(false), [onOpenChange]);
  const panelRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  const titleId = `${instanceId}-title`;
  const descId = `${instanceId}-desc`;
  const { mounted, layer } = useDialogShell(panelRef, open, onClose);
  const { rect, begin } = useDialogRect(panelRef, open && mounted, { draggable, resizable });
  const free = rect && {
    position: 'fixed' as const,
    left: rect.x,
    top: rect.y,
    width: rect.w,
    height: rect.h,
    maxWidth: 'none',
  };

  if (!open || !mounted) return null;

  return (
    <DialogPortal>
      <OverlayLayerProvider layer={layer}>
        <div
          className="fixed inset-0 z-[var(--z-overlay,50)] flex items-center justify-center p-4"
          data-slot="dialog"
        >
          <DialogBackdrop layer={layer} onClick={onClose} />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title != null ? titleId : undefined}
            aria-describedby={description != null ? descId : undefined}
            tabIndex={-1}
            className={cn(
              'relative z-10 flex max-h-full w-full flex-col rounded-card border border-border bg-background shadow-[var(--shadow-popover)] outline-none',
              SIZE[size],
              className
            )}
            style={{ ...style, ...free }}
            data-slot="dialog-content"
            {...props}
          >
            <div
              className={draggable ? 'cursor-move touch-none select-none' : undefined}
              onPointerDown={draggable ? begin('move') : undefined}
              data-slot={draggable ? 'dialog-drag' : undefined}
            >
              <DialogTitleBar
                titleId={titleId}
                title={title}
                descriptionId={descId}
                description={description}
                close={
                  <DialogClose label="Close dialog" className="cursor-pointer" onClick={onClose} />
                }
              />
            </div>
            <div className={cn('min-h-0 flex-1', flush ? 'overflow-hidden' : 'overflow-auto p-4')}>
              {children}
            </div>
            {resizable && <DialogHandles begin={begin} />}
          </div>
        </div>
      </OverlayLayerProvider>
    </DialogPortal>
  );
};

export type DialogFooterProps = React.HTMLAttributes<HTMLDivElement>;

/** Action row at the bottom of a plain dialog body, bleeding to the panel edges. */
export const DialogFooter = ({ className, ...props }: DialogFooterProps): React.JSX.Element => (
  <div
    data-slot="dialog-footer"
    className={cn(
      'flex items-center justify-end gap-2 border-t border-border -mx-4 -mb-4 mt-4 px-4 py-3 bg-muted/30 rounded-b-card',
      className
    )}
    {...props}
  />
);
