'use client';
import { useState } from 'react';
import { IconButton, SearchField, TreeView } from '../../src';
import { Block } from '../components/demo';
import { filterTree, MEMORY_TREE } from '../lib/memory-tree-data';
import { ShellIcon } from '../lib/shell-icons';

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="w-[248px] rounded-[10px] border border-border bg-sidebar py-2">{children}</div>
);

export const Example = () => {
  const [value, setValue] = useState<string | null>('markdown-showcase.md');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(['work', 'work/tasks']);
  return (
    <Block caption="The memory files tree: 30 px rows, 14 px a level, folder counts. Tab in, then use the arrows, Home, End, Enter or a first letter.">
      <Frame>
        <SearchField
          className="mx-2 mb-2"
          placeholder="Filter files"
          value={q}
          onValueChange={setQ}
          end={
            <IconButton
              size="sm"
              label="Collapse folders"
              icon={<ShellIcon name="sort" />}
              onClick={() => setOpen([])}
            />
          }
        />
        <TreeView
          aria-label="Files"
          items={filterTree(MEMORY_TREE, q)}
          expanded={open}
          onExpandedChange={setOpen}
          value={value}
          current={value ?? undefined}
          onValueChange={setValue}
        />
      </Frame>
    </Block>
  );
};

export const Sizes = () => (
  <Block caption="size sm: dense 26 px rows for outlines and pickers.">
    <Frame>
      <TreeView
        aria-label="Dense files"
        size="sm"
        items={MEMORY_TREE}
        defaultExpanded={['people']}
      />
    </Frame>
  </Block>
);

export const Composition = () => (
  <Block caption="renderItem replaces the label, for example to mark a branch that is open.">
    <Frame>
      <TreeView
        aria-label="Files with custom labels"
        items={MEMORY_TREE.slice(0, 3)}
        renderItem={(item, s) =>
          s.expanded ? <b className="font-semibold">{item.label}</b> : item.label
        }
      />
    </Frame>
  </Block>
);
