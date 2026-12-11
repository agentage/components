'use client';
import { useState } from 'react';
import { IconButton, Kbd, SearchField } from '../../src';
import { Block } from '../components/demo';
import { ShellIcon } from '../lib/shell-icons';

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="flex w-[300px] flex-col gap-3 rounded-[10px] border border-border bg-sidebar p-2">
    {children}
  </div>
);

export const Example = () => {
  const [q, setQ] = useState('');
  return (
    <Block caption="A leading icon, the input and a trailing slot in one 30 px bordered row; the ring wraps the whole field. Escape clears it.">
      <Frame>
        <SearchField
          placeholder="Filter files"
          value={q}
          onValueChange={setQ}
          end={
            <IconButton
              size="sm"
              label="Collapse folders"
              icon={<ShellIcon name="sort" />}
              onClick={() => {}}
            />
          }
        />
        <SearchField placeholder="Search" end={<Kbd className="mr-1">Ctrl K</Kbd>} />
      </Frame>
    </Block>
  );
};

export const Sizes = () => (
  <Block caption="md 30 px (default) for panes; sm 28 px for headers and toolbars, the same height as a button.">
    <Frame>
      <SearchField size="md" placeholder="Medium search" />
      <SearchField size="sm" placeholder="Small search" />
    </Frame>
  </Block>
);
