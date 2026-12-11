'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { OverlayLayerProvider, useOverlayLayer } from '../lib/overlay-layer';
import { useAnchorPosition } from '../lib/use-anchor-position';
import { cn } from '../lib/utils';
import { focusMenuItem, handleMenuKeyDown, MenuCloseContext } from './menu.parts';
import { menuContentVariants, menuItemVariants } from './menu.variants';

export interface DropdownMenuSubProps {
  /** The text of the item that opens the submenu. */
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  /** The submenu items. */
  children: React.ReactNode;
}

const ChevronRight = () => (
  <svg
    viewBox="0 0 24 24"
    className="ml-auto size-3.5 shrink-0 fill-none stroke-current stroke-[1.75] text-muted-foreground"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const useSubMenu = () => {
  const [open, setOpen] = React.useState(false);
  const item = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const close = React.useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) item.current?.focus();
  }, []);
  const hover = (on: boolean): void => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(on), on ? 120 : 200);
  };
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return { open, setOpen, item, menu, close, hover };
};

/** An item that opens a nested menu: hover, Right, Enter or Space open it; Left or Escape close it. */
export const DropdownMenuSub = ({ label, icon, disabled, children }: DropdownMenuSubProps) => {
  const parent = React.useContext(MenuCloseContext);
  const { open, setOpen, item, menu, close, hover } = useSubMenu();
  const { top, left } = useAnchorPosition(item, menu, open, {
    side: 'right',
    align: 'start',
    offset: 2,
  });
  const layer = useOverlayLayer(open, {
    refs: [item, menu],
    onEscape: () => close(),
  });
  React.useEffect(() => {
    if (open && menu.current?.contains(document.activeElement) === false)
      focusMenuItem(menu.current, 0);
  }, [open, menu]);
  const openKeys = (e: React.KeyboardEvent): void => {
    if (e.key !== 'ArrowRight' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
    requestAnimationFrame(() => focusMenuItem(menu.current, 0));
  };
  const menuKeys = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    // A portal still bubbles React events to the parent menu: keep the keys in this menu.
    e.stopPropagation();
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      close();
    } else handleMenuKeyDown(e, e.key === 'Tab' ? parent.close : () => close(), layer);
  };
  return (
    <div
      className="contents"
      onPointerEnter={() => hover(true)}
      onPointerLeave={() => hover(false)}
    >
      <button
        ref={item}
        type="button"
        role="menuitem"
        tabIndex={-1}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(menuItemVariants({ size: parent.size }), 'aria-expanded:bg-accent')}
        onClick={() => setOpen(true)}
        onKeyDown={openKeys}
        data-slot="dropdown-menu-sub-trigger"
      >
        {icon && (
          <span
            className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
            aria-hidden="true"
            data-slot="menu-icon"
          >
            {icon}
          </span>
        )}
        {label}
        <ChevronRight />
      </button>
      {open &&
        createPortal(
          <OverlayLayerProvider layer={layer}>
            <div
              ref={menu}
              role="menu"
              tabIndex={-1}
              style={{ position: 'fixed', top, left }}
              className={cn(menuContentVariants({ size: parent.size }))}
              onKeyDown={menuKeys}
              onPointerEnter={() => hover(true)}
              onPointerLeave={() => hover(false)}
              data-slot="dropdown-menu-sub-content"
            >
              {children}
            </div>
          </OverlayLayerProvider>,
          document.body
        )}
    </div>
  );
};
