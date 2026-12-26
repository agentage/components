'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cn } from '../lib/utils';
import { OverlayLayerProvider } from '../lib/overlay-layer';
import { Button } from './button';
import {
  DialogBackdrop,
  DialogClose,
  DialogPortal,
  DialogTitleBar,
  useDialogShell,
} from './dialog-shell';
import { DIALOG_BODY, DIALOG_FOOTER, DIALOG_PANEL } from './dialog.styles';
import { DialogPhrase } from './dialog.phrase';
import type { DialogProps } from './dialog';

type ConfirmDialogProps = DialogProps & { onConfirm: NonNullable<DialogProps['onConfirm']> };

/** Role alertdialog with Cancel and Confirm; focus lands on Cancel. */
export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = 'Confirm',
  tone = 'default',
  confirmText,
  pending = false,
  dismissible = true,
  initialFocus,
  children,
  className,
  ...props
}: ConfirmDialogProps): React.JSX.Element | null => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const instanceId = useId();
  const titleId = `${instanceId}-title`;
  const descId = `${instanceId}-desc`;
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (!open) setTyped('');
  }
  const confirm = async (): Promise<void> => {
    const result = onConfirm();
    if (!result || typeof (result as Promise<unknown>).then !== 'function') {
      onOpenChange(false);
      return;
    }
    setBusy(true);
    try {
      await result;
      onOpenChange(false);
    } catch {
      // A rejected confirm keeps the dialog open; the caller shows its own error.
    } finally {
      setBusy(false);
    }
  };
  const { mounted, layer } = useDialogShell(dialogRef, open, dismissible ? close : undefined);

  // Fires after the trap's initial focus so the safe action stays the landing point.
  useEffect(() => {
    if (!open || !mounted) return;
    const cancel = dialogRef.current?.querySelector<HTMLButtonElement>('[data-cancel]');
    (initialFocus?.current ?? cancel)?.focus();
  }, [open, mounted, initialFocus]);

  if (!open || !mounted) return null;

  return (
    <DialogPortal>
      <OverlayLayerProvider layer={layer}>
        <div
          className="fixed inset-0 z-[var(--z-overlay,50)] flex items-center justify-center p-4"
          data-slot="dialog"
        >
          <DialogBackdrop layer={layer} onClick={dismissible ? close : undefined} />
          <div
            ref={dialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={title != null ? titleId : undefined}
            aria-describedby={description != null ? descId : undefined}
            className={cn(DIALOG_PANEL, 'max-w-[560px]', className)}
            data-slot="dialog-content"
            {...props}
          >
            <DialogTitleBar
              titleId={titleId}
              title={title}
              descriptionId={descId}
              description={description}
              close={
                dismissible && (
                  <DialogClose label="Close dialog" className="cursor-pointer" onClick={close} />
                )
              }
            />
            {(children != null || confirmText != null) && (
              <div className={cn(DIALOG_BODY, 'flex flex-col gap-4')}>
                {children}
                {confirmText != null && (
                  <DialogPhrase
                    phrase={confirmText}
                    value={typed}
                    onChange={setTyped}
                    confirmLabel={confirmLabel}
                  />
                )}
              </div>
            )}
            <div className={cn(DIALOG_FOOTER, 'rounded-b-card')} data-slot="dialog-footer">
              <Button type="button" variant="outline" data-cancel onClick={close}>
                Cancel
              </Button>
              <Button
                type="button"
                variant={tone === 'destructive' ? 'destructive' : 'default'}
                disabled={confirmText != null && typed !== confirmText}
                pending={pending || busy}
                data-slot="dialog-confirm"
                onClick={() => void confirm()}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      </OverlayLayerProvider>
    </DialogPortal>
  );
};
