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
  useInitialFocus,
} from './dialog-shell';
import { DialogHandles } from './dialog.handles';
import { useDialogRect } from './dialog.rect';
import { DIALOG_BODY, DIALOG_PANEL, DIALOG_SIZE, type DialogSize } from './dialog.styles';

export interface DialogWindowProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'draggable'
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Width: sm 440 px, md 560 px (default), lg 800 px; xl is the 1020 x 800 px app settings box. */
  size?: DialogSize;
  /** The body has no padding and does not scroll, for a full-bleed layout that scrolls its own panes. */
  flush?: boolean;
  /** Move it by the title bar; Alt+arrows move it from the keyboard. */
  draggable?: boolean;
  /** Resize it by the edges and corners; Alt+Shift+arrows from the keyboard. */
  resizable?: boolean;
  /** `false` turns off Escape, the backdrop and the close button. Default `true`. */
  dismissible?: boolean;
  /** Element that takes the focus on open, in place of the default. */
  initialFocus?: React.RefObject<HTMLElement | null>;
  children?: ReactNode;
}

/** A modal window: the plain dialog, optionally draggable, resizable and with a flush body. */
export const DialogWindow = ({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  draggable,
  resizable,
  flush,
  dismissible = true,
  initialFocus,
  children,
  className,
  style,
  ...props
}: DialogWindowProps): React.JSX.Element | null => {
  const onClose = useCallback((): void => onOpenChange(false), [onOpenChange]);
  const panelRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  const titleId = `${instanceId}-title`;
  const descId = `${instanceId}-desc`;
  const { mounted, layer } = useDialogShell(panelRef, open, dismissible ? onClose : undefined);
  useInitialFocus(initialFocus, open && mounted);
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
          <DialogBackdrop layer={layer} onClick={dismissible ? onClose : undefined} />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title != null ? titleId : undefined}
            aria-describedby={description != null ? descId : undefined}
            tabIndex={-1}
            className={cn(DIALOG_PANEL, DIALOG_SIZE[size], className)}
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
                  dismissible && (
                    <DialogClose
                      label="Close dialog"
                      className="cursor-pointer"
                      onClick={onClose}
                    />
                  )
                }
              />
            </div>
            <div className={flush ? 'min-h-0 flex-1 overflow-hidden' : DIALOG_BODY}>{children}</div>
            {resizable && <DialogHandles begin={begin} />}
          </div>
        </div>
      </OverlayLayerProvider>
    </DialogPortal>
  );
};
