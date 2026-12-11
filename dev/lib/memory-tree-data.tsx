import type { TreeViewItem } from '../../src';
import { ShellIcon } from './shell-icons';

const file = (id: string): TreeViewItem => ({
  id,
  label: id.split('/').at(-1) ?? id,
  icon: <ShellIcon name="file" />,
});

const folder = (id: string, children: TreeViewItem[], count: number): TreeViewItem => ({
  id,
  label: id.split('/').at(-1) ?? id,
  icon: <ShellIcon name="folder" />,
  count,
  children,
});

/** The memory demo of the app shell: folders first, then notes. */
export const MEMORY_TREE: TreeViewItem[] = [
  folder('journal', [file('journal/2026-12-09.md'), file('journal/2026-12-10.md')], 2),
  folder('people', [file('people/alex.md'), file('people/team.md')], 2),
  folder('projects', [file('projects/shell.md')], 1),
  folder(
    'work',
    [folder('work/tasks', [file('work/tasks/plan.md'), file('work/tasks/review.md')], 2)],
    2
  ),
  file('markdown-showcase.md'),
  file('preferences.md'),
  file('README.md'),
];

const leaves = (items: TreeViewItem[]): TreeViewItem[] =>
  items.flatMap((i) => (i.children ? leaves(i.children) : [i]));

/** A filter shows the matching notes as one flat list, as the shell does. */
export const filterTree = (items: TreeViewItem[], q: string): TreeViewItem[] =>
  q ? leaves(items).filter((i) => i.label.toLowerCase().includes(q.toLowerCase())) : items;
