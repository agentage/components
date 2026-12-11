'use client';
import { useState } from 'react';
import { IconButton, NavHeading, NavItem, NavList, NavSeparator } from '../../src';
import { Block } from '../components/demo';
import { ShellIcon } from '../lib/shell-icons';

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="w-[300px] rounded-[10px] border border-border bg-sidebar py-1">{children}</div>
);

const Dot = ({ tone, label }: { tone: 'ok' | 'bad' | 'off'; label: string }) => (
  <span
    role="img"
    aria-label={label}
    className={
      tone === 'ok'
        ? 'size-[7px] rounded-full bg-success'
        : tone === 'bad'
          ? 'size-[7px] rounded-full bg-destructive'
          : 'size-[7px] rounded-full bg-muted-foreground'
    }
  />
);

const Pill = ({ n }: { n: number }) => (
  <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-[5px] text-xs text-primary-foreground">
    {n}
  </span>
);

const More = ({ name }: { name: string }) => (
  <IconButton
    size="sm"
    label={`${name} actions`}
    icon={<ShellIcon name="more" />}
    onClick={() => {}}
  />
);

export const Example = () => {
  const [current, setCurrent] = useState('memory');
  const [open, setOpen] = useState(true);
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrent(id);
  };
  const row = (id: string) => ({ href: `#${id}`, current: current === id, onClick: go(id) });
  return (
    <Block caption="30 px rows: links or buttons, aria-current, trailing meta, a hover-only action and an expand chevron; Up and Down move between rows, NavSeparator splits groups. Hover a row to see its action.">
      <Frame>
        <nav aria-label="Main">
          <NavList>
            <NavItem icon={<ShellIcon name="inbox" />} trailing={<Pill n={3} />} {...row('inbox')}>
              Inbox
            </NavItem>
            <NavItem icon={<ShellIcon name="zap" />} {...row('automations')}>
              Automations
            </NavItem>
            <NavSeparator />
            <NavItem icon={<ShellIcon name="history" />} {...row('history')}>
              History
            </NavItem>
          </NavList>
          <NavHeading
            id="apps-head"
            expanded={open}
            onExpandedChange={setOpen}
            action={
              <IconButton
                size="sm"
                label="Add app"
                icon={<ShellIcon name="plus" />}
                onClick={() => {}}
              />
            }
          >
            Apps
          </NavHeading>
          {open && (
            <NavList aria-labelledby="apps-head">
              <NavItem
                icon={<ShellIcon name="folder" />}
                trailing={<Dot tone="ok" label="Running" />}
                action={<More name="Memory" />}
                expanded={false}
                onExpandedChange={() => {}}
                {...row('memory')}
              >
                Memory
              </NavItem>
              <NavItem
                icon={<ShellIcon name="list" />}
                trailing={<Dot tone="ok" label="Running" />}
                action={<More name="Logs" />}
                {...row('logs')}
              >
                Logs
              </NavItem>
              <NavItem
                icon={<ShellIcon name="zap" />}
                trailing={<Dot tone="bad" label="Failed" />}
                action={<More name="Factory" />}
                {...row('factory')}
              >
                Factory
              </NavItem>
            </NavList>
          )}
          <NavHeading id="recent-head">Recent</NavHeading>
          <NavList aria-labelledby="recent-head">
            <NavItem icon={<ShellIcon name="file" />} trailing="4m" {...row('showcase')}>
              markdown-showcase.md
            </NavItem>
            <NavItem icon={<ShellIcon name="file" />} trailing="1h" {...row('prefs')}>
              preferences.md
            </NavItem>
            <NavItem icon={<ShellIcon name="file" />} trailing="10m" depth={1} {...row('plan')}>
              plan.md
            </NavItem>
          </NavList>
        </nav>
      </Frame>
    </Block>
  );
};
