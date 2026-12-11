'use client';
import { useState } from 'react';
import { DropdownMenu, DropdownMenuItem, IconButton, TabStrip, type TabStripTab } from '../../src';
import { Block } from '../components/demo';
import { ShellIcon } from '../lib/shell-icons';

const START: TabStripTab[] = [
  { id: 'details', title: 'Details', icon: <ShellIcon name="info" /> },
  { id: 'logs', title: 'Logs', icon: <ShellIcon name="list" /> },
  { id: 'history', title: 'History of markdown-showcase.md', icon: <ShellIcon name="history" /> },
  { id: 'inbox', title: 'Inbox', icon: <ShellIcon name="bell" /> },
];

export const Example = () => {
  const [tabs, setTabs] = useState(START);
  const [value, setValue] = useState('details');
  const [n, setN] = useState(1);
  const add = () => {
    const id = `note-${n}`;
    setTabs((t) => [...t, { id, title: `Note ${n}`, icon: <ShellIcon name="file" /> }]);
    setValue(id);
    setN(n + 1);
  };
  const close = (id: string) => {
    const i = tabs.findIndex((t) => t.id === id);
    const rest = tabs.filter((t) => t.id !== id);
    if (id === value) setValue((rest[i] ?? rest[i - 1])?.id ?? '');
    setTabs(rest);
  };
  return (
    <Block caption="Closable tabs: Tab in, Left and Right move and select, Delete closes. The strip scrolls sideways and keeps the active tab in view.">
      <div className="w-[440px] rounded-[10px] border border-border bg-sidebar p-1.5">
        <TabStrip
          aria-label="Right panel tabs"
          tabs={tabs}
          value={value}
          onValueChange={setValue}
          onClose={close}
          start={
            <DropdownMenu
              align="start"
              trigger={
                <IconButton
                  label="All tabs"
                  icon={<ShellIcon name="allTabs" />}
                  onClick={() => {}}
                />
              }
            >
              {tabs.map((t) => (
                <DropdownMenuItem key={t.id} icon={t.icon} onClick={() => setValue(t.id)}>
                  {t.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenu>
          }
          end={<IconButton label="New tab" icon={<ShellIcon name="plus" />} onClick={add} />}
        />
      </div>
    </Block>
  );
};
