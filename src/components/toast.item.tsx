'use client';

import type * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import { cn } from '../lib/utils';
import { toastVariants } from './toast.variants';

export interface ToastData {
  id: string;
  title: string;
  description?: string;
  variant?: VariantProps<typeof toastVariants>['variant'];
  duration?: number;
}

interface ToastItemProps {
  toast: ToastData;
  onHold: (id: string) => void;
  onRelease: (id: string) => void;
  onDismiss: (id: string) => void;
}

export const ToastItem = ({
  toast: t,
  onHold,
  onRelease,
  onDismiss,
}: ToastItemProps): React.JSX.Element => (
  <div
    role={t.variant === 'destructive' ? 'alert' : undefined}
    className={cn(toastVariants({ variant: t.variant }))}
    data-slot="toast"
    onPointerEnter={() => onHold(t.id)}
    onPointerLeave={() => onRelease(t.id)}
    onFocus={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) onHold(t.id);
    }}
    onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) onRelease(t.id);
    }}
  >
    <div className="flex-1">
      <p className="text-ui font-medium">{t.title}</p>
      {t.description && <p className="mt-0.5 text-xs">{t.description}</p>}
    </div>
    <button
      type="button"
      onClick={() => onDismiss(t.id)}
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-md opacity-60 hover:opacity-100 transition-opacity',
        'focus-ring focus-visible:opacity-100'
      )}
      aria-label={`Dismiss ${t.title}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  </div>
);
