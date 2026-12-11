'use client';
import { useEffect, useRef, useState } from 'react';
import {
  EmptyState,
  IconButton,
  Markdown,
  Page,
  ResizableSplit,
  SearchField,
  TabStrip,
  TreeView,
} from '../../../src';
import { Block } from '../../components/demo';
import { filterTree, MEMORY_TREE } from '../../lib/memory-tree-data';
import { FOLDERS, NOTES } from '../../lib/memory-notes-data';
import { ShellIcon } from '../../lib/shell-icons';
import { Crumbs, FolderPage, NoteActions, NoteDetails } from './file-browser.parts';

/** The heading at the top of the scroll box is the current one of the outline. */
const useActiveHeading = (box: React.RefObject<HTMLDivElement | null>, path: string) => {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onScroll = () => {
      const top = el.getBoundingClientRect().top + 24;
      const i = [...el.querySelectorAll('h2, h3')].findLastIndex(
        (h) => h.getBoundingClientRect().top <= top
      );
      setActive(Math.max(0, i));
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, [box, path]);
  const jump = (i: number) => {
    box.current?.querySelectorAll('h2, h3')[i]?.scrollIntoView({ block: 'start' });
    setActive(i);
  };
  return { active, jump };
};

const parentsOf = (path: string): string[] =>
  path
    .split('/')
    .slice(0, -1)
    .map((_, i, a) => a.slice(0, i + 1).join('/'));

const Side = ({ path, onOpen }: { path: string; onOpen: (p: string) => void }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(['work', 'work/tasks']);
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setOpen((o) => [...new Set([...o, ...parentsOf(path)])]);
  }
  const items = filterTree(MEMORY_TREE, q);
  const note = NOTES[path] ? path : null;
  return (
    <div className="flex h-full min-h-0 flex-col py-2">
      <SearchField
        className="mx-2 mb-2"
        placeholder="Filter files"
        aria-label="Filter files"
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
      {items.length ? (
        <TreeView
          aria-label="Files"
          className="min-h-0 flex-1 overflow-auto"
          items={items}
          expanded={open}
          onExpandedChange={setOpen}
          value={note}
          current={note ?? undefined}
          onValueChange={(id) => onOpen(id)}
        />
      ) : (
        <EmptyState
          align="start"
          title="No files match"
          description="Try a shorter name."
          className="px-[18px]"
        />
      )}
    </div>
  );
};

export const Example = () => {
  const [path, setPath] = useState('markdown-showcase.md');
  const [details, setDetails] = useState(true);
  const [starred, setStarred] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const { active, jump } = useActiveHeading(box, path);
  const note = NOTES[path];
  return (
    <Block caption="The memory files view: filter and tree at the left, crumbs and pinned actions over the note, the Details tab with facts and the outline at the right. Pick a note, open a folder from the crumbs, filter the tree.">
      <div className="flex h-[680px] overflow-hidden rounded-card border border-border bg-sidebar">
        <section aria-label="Memory" className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border pr-2 pl-2.5">
            <Crumbs path={path} onOpen={setPath} />
            <NoteActions
              details={details}
              onDetails={() => setDetails(!details)}
              starred={starred}
              onStar={() => setStarred(!starred)}
              path={path}
            />
          </header>
          <ResizableSplit
            storageKey="ds-docs-memory-files"
            init={256}
            min={200}
            max={360}
            label="Resize the files pane"
            className="min-h-0 flex-1"
          >
            <Side path={path} onOpen={setPath} />
            <Page ref={box} key={path} tabIndex={0} aria-label={path || 'demo'} className="h-full">
              {note ? (
                <Markdown size="md">{note.body}</Markdown>
              ) : (
                <FolderPage folder={FOLDERS.includes(path) ? path : ''} onOpen={setPath} />
              )}
            </Page>
          </ResizableSplit>
        </section>
        {details && (
          <aside
            aria-label="Details panel"
            className="flex w-[340px] shrink-0 flex-col border-l border-border"
          >
            <div className="flex h-11 shrink-0 items-center border-b border-border px-2">
              <TabStrip
                tabs={[{ id: 'details', title: 'Details', icon: <ShellIcon name="info" /> }]}
                value="details"
                onClose={() => setDetails(false)}
                aria-label="Panel tabs"
              />
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              <NoteDetails path={path} note={note} active={active} onHeading={jump} />
            </div>
          </aside>
        )}
      </div>
    </Block>
  );
};
