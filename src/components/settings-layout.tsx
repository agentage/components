import * as React from 'react';
import { cn } from '../lib/utils';

export interface SettingsLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The section list, usually a `NavList`; it sits in a `nav` landmark. */
  nav: React.ReactNode;
  /** A filter field over the section list, usually a `SearchField`. */
  search?: React.ReactNode;
  /** Accessible name of the section list. Default `Settings sections`. */
  navLabel?: string;
}

/** The app settings frame: a 232 px section list at the left, the open section at the right. */
export const SettingsLayout = React.forwardRef<HTMLDivElement, SettingsLayoutProps>(
  ({ nav, search, navLabel = 'Settings sections', className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('grid h-full min-h-0 grid-cols-[232px_minmax(0,1fr)]', className)}
      data-slot="settings-layout"
      {...props}
    >
      <div className="flex min-h-0 flex-col overflow-auto border-r border-border py-2">
        {search != null && <div className="px-2 pb-[5px]">{search}</div>}
        <nav aria-label={navLabel}>{nav}</nav>
      </div>
      <div
        className="min-h-0 overflow-auto px-6 py-[18px] text-row leading-[1.45] text-foreground"
        data-slot="settings-main"
      >
        {children}
      </div>
    </div>
  )
);
SettingsLayout.displayName = 'SettingsLayout';

export interface SettingsSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  /** Muted text beside the title, for example a count or a plan. */
  meta?: React.ReactNode;
  /** One muted line under the title. */
  description?: React.ReactNode;
}

/** One settings section: a 14 px title with meta, a muted note, then rows 12 px apart. */
export const SettingsSection = ({
  title,
  meta,
  description,
  className,
  children,
  ...props
}: SettingsSectionProps) => (
  <section
    className={cn('flex flex-col gap-3 text-row', className)}
    data-slot="settings-section"
    {...props}
  >
    <div className="flex min-h-7 items-baseline gap-2.5">
      <h3 className="m-0 text-sm font-semibold text-foreground">{title}</h3>
      {meta != null && <span className="text-muted-foreground">{meta}</span>}
    </div>
    {description != null && <p className="m-0 text-muted-foreground">{description}</p>}
    {children}
  </section>
);

export type SettingsHeadingProps = React.HTMLAttributes<HTMLHeadingElement>;

/** A 14 px group title inside a section, for example over a choice list or a table. */
export const SettingsHeading = ({ className, children, ...props }: SettingsHeadingProps) => (
  <h4
    className={cn('m-0 mt-2 text-sm font-semibold text-foreground', className)}
    data-slot="settings-heading"
    {...props}
  >
    {children}
  </h4>
);

export interface SettingsRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  label: React.ReactNode;
  /** A 12 px muted line under the label. */
  description?: React.ReactNode;
  /** The controls at the right; give each an accessible name. */
  children?: React.ReactNode;
}

/** One setting: label and description at the left, the control at the right, a rule under it. */
export const SettingsRow = ({
  label,
  description,
  className,
  children,
  ...props
}: SettingsRowProps) => {
  const id = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className={cn(
        'flex min-h-[30px] items-center gap-4 border-b border-border py-1.5 text-row',
        className
      )}
      data-slot="settings-row"
      {...props}
    >
      <div className="min-w-0 flex-1">
        <div id={`${id}-label`} className="text-foreground">
          {label}
        </div>
        {description != null && <div className="text-xs text-muted-foreground">{description}</div>}
      </div>
      {children}
    </div>
  );
};
