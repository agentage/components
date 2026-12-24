'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMounted } from '../lib/use-mounted';
import { useToastTimers } from '../lib/use-toast-timers';
import { ToastItem, type ToastData } from './toast.item';

export { toastVariants } from './toast.variants';

interface ToastContextValue {
  toast: (data: Omit<ToastData, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
});

export const useToast = (): ToastContextValue => useContext(ToastContext);

let toastCounter = 0;

const DEFAULT_DURATION_MS = 4000;

export const ToastProvider = ({ children }: { children: ReactNode }): React.JSX.Element => {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const mounted = useMounted();
  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const { start, hold, release, removeToast } = useToastTimers(remove);

  const toast = useCallback(
    (data: Omit<ToastData, 'id'>) => {
      const id = `toast-${String(++toastCounter)}`;
      setToasts((prev) => [...prev, { ...data, id }]);
      start(id, data.duration ?? DEFAULT_DURATION_MS);
    },
    [start]
  );

  const item = (t: ToastData): React.JSX.Element => (
    <ToastItem key={t.id} toast={t} onHold={hold} onRelease={release} onDismiss={removeToast} />
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {mounted &&
        createPortal(
          <div
            className="fixed bottom-4 right-4 z-[var(--z-toast,100)] flex flex-col gap-2 pointer-events-none"
            data-slot="toast-container"
          >
            {/* Errors sit beside the polite region, not in it, so they are read once. */}
            <div className="flex flex-col gap-2" data-slot="toast-alerts">
              {toasts.filter((t) => t.variant === 'destructive').map(item)}
            </div>
            <div
              role="status"
              aria-live="polite"
              aria-relevant="additions"
              className="flex flex-col gap-2"
              data-slot="toast-status"
            >
              {toasts.filter((t) => t.variant !== 'destructive').map(item)}
            </div>
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};
