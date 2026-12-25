'use client';
import { useState } from 'react';
import {
  Badge,
  Button,
  DataView,
  DropdownMenuItem,
  ToolbarToggle,
  type DataViewColumn,
} from '../../src';
import { Block } from '../components/demo';
import { UiIcon } from '../lib/ui-icons';

interface Doc {
  id: string;
  title: string;
  state: 'draft' | 'review' | 'done';
  priority: 'high' | 'medium' | 'low';
  owner: string;
  due: string;
  mine: boolean;
}

const STATE = { draft: 'Draft', review: 'In review', done: 'Done' };
const PRIORITY = { high: 'High', medium: 'Medium', low: 'Low' };
const TONE = {
  high: 'outline-destructive',
  medium: 'outline-primary',
  low: 'outline-muted',
} as const;

const DOCS: Doc[] = [
  {
    id: 'D-101',
    title: 'Quarterly report',
    state: 'review',
    priority: 'high',
    owner: 'Ada',
    due: '2026-11-24',
    mine: true,
  },
  {
    id: 'D-102',
    title: 'Budget draft',
    state: 'draft',
    priority: 'medium',
    owner: 'Grace',
    due: '2026-11-28',
    mine: false,
  },
  {
    id: 'D-103',
    title: 'Server inventory',
    state: 'review',
    priority: 'high',
    owner: 'Ada',
    due: '2026-11-23',
    mine: true,
  },
  {
    id: 'D-104',
    title: 'Team handbook',
    state: 'draft',
    priority: 'high',
    owner: 'Alan',
    due: '2026-11-26',
    mine: false,
  },
  {
    id: 'D-105',
    title: 'Vendor contract',
    state: 'done',
    priority: 'low',
    owner: 'Grace',
    due: '2026-11-20',
    mine: false,
  },
  {
    id: 'D-106',
    title: 'Office floor plan',
    state: 'done',
    priority: 'medium',
    owner: 'Ada',
    due: '2026-11-21',
    mine: true,
  },
  {
    id: 'D-107',
    title: 'Hiring plan',
    state: 'review',
    priority: 'medium',
    owner: 'Alan',
    due: '2026-11-25',
    mine: false,
  },
  {
    id: 'D-108',
    title: 'Safety checklist',
    state: 'draft',
    priority: 'low',
    owner: 'Grace',
    due: '2026-11-29',
    mine: false,
  },
];

const COLUMNS: DataViewColumn<Doc>[] = [
  {
    key: 'title',
    header: 'Title',
    sortable: true,
    grow: true,
    cell: (d) => <span className="truncate font-medium">{d.title}</span>,
  },
  {
    key: 'id',
    header: 'ID',
    nowrap: true,
    hideBelow: 640,
    cell: (d) => <span className="font-mono text-xs text-muted-foreground">{d.id}</span>,
  },
  {
    key: 'state',
    header: 'State',
    filter: 'multi',
    groupable: true,
    sortable: true,
    nowrap: true,
    groupOrder: ['draft', 'review', 'done'],
    formatValue: (v) => STATE[v as Doc['state']],
    cell: (d) => STATE[d.state],
  },
  {
    key: 'priority',
    header: 'Priority',
    filter: 'multi',
    groupable: true,
    nowrap: true,
    formatValue: (v) => PRIORITY[v as Doc['priority']],
    cell: (d) => <Badge variant={TONE[d.priority]}>{PRIORITY[d.priority]}</Badge>,
  },
  { key: 'owner', header: 'Owner', filter: 'multi', groupable: true, hideBelow: 560 },
  {
    key: 'due',
    header: 'Due',
    sortable: true,
    nowrap: true,
    align: 'right',
    visibility: 'optional',
    cell: (d) => <span className="text-xs text-muted-foreground">{d.due}</span>,
  },
];

/** A toggle that is never a table column: `filter: 'toggle'` with `visibility: 'none'`. */
const MINE: DataViewColumn<Doc> = {
  key: 'mine',
  header: 'Mine',
  filter: 'toggle',
  visibility: 'none',
};

interface Task {
  id: string;
  title: string;
  status: 'todo' | 'doing';
  tags: string[];
}

const TASKS: Task[] = [
  { id: 'T-1', title: 'Fix login redirect', status: 'doing', tags: ['bug', 'auth'] },
  { id: 'T-2', title: 'Dark theme tokens', status: 'todo', tags: ['design'] },
  { id: 'T-3', title: 'Cover token refresh', status: 'todo', tags: ['auth', 'test'] },
  { id: 'T-4', title: 'Rate limit hint', status: 'todo', tags: [] },
];

const TASK_COLUMNS: DataViewColumn<Task>[] = [
  { key: 'id', header: 'ID', cardSlot: 'id' },
  { key: 'title', header: 'Task', cardSlot: 'title', grow: true },
  {
    key: 'status',
    header: 'Status',
    groupable: true,
    groupOrder: ['todo', 'doing'],
    formatValue: (v) => (v === 'doing' ? 'Doing' : 'To do'),
  },
  {
    key: 'tags',
    header: 'Tags',
    value: (t) => t.tags,
    filter: 'multi',
    groupable: true,
    cardSlot: 'chip',
  },
];

const FRAME = 'overflow-hidden rounded-lg border border-border';

const menu = (d: Doc) => (
  <>
    <DropdownMenuItem>Open {d.id}</DropdownMenuItem>
    <DropdownMenuItem>Assign to me</DropdownMenuItem>
  </>
);

const empty = <p className="p-6 text-ui text-muted-foreground">No documents match.</p>;

export const Example = () => (
  <Block
    caption="One DataView, no wiring: search, the Filter menu with counts, chips, group by and the Display menu all come from the column definitions."
    className={FRAME}
  >
    <DataView
      aria-label="Documents"
      className="h-[360px]"
      rows={DOCS}
      columns={COLUMNS}
      getRowId={(d) => d.id}
      defaultState={{ sort: { key: 'title', dir: 'asc' } }}
      actions={{ menu }}
      empty={empty}
    />
  </Block>
);

export const Variants = () => (
  <Block
    caption="Views add a switch between table, cards and board; the choice persists in this browser through the storageKey field of defaultState."
    className={FRAME}
  >
    <DataView
      aria-label="Documents in three views"
      className="h-[400px]"
      rows={DOCS}
      columns={COLUMNS}
      getRowId={(d) => d.id}
      views={['table', 'cards', 'board']}
      defaultState={{ groupBy: 'state', storageKey: 'ds-docs-data-view' }}
      actions={{ menu }}
      empty={empty}
    />
  </Block>
);

export const States = () => {
  const [ids, setIds] = useState<string[]>(['D-102']);
  return (
    <Block
      caption="Multi selection adds checkboxes, and a bulk bar replaces the result count."
      className={FRAME}
    >
      <DataView
        aria-label="Selectable documents"
        className="h-[340px]"
        rows={DOCS}
        columns={COLUMNS}
        getRowId={(d) => d.id}
        state={{ selection: ids }}
        onStateChange={(s) => setIds(s.selection)}
        actions={{
          bulk: (rows) => (
            <Button size="sm" variant="outline">
              Archive {rows.length}
            </Button>
          ),
        }}
        empty={empty}
      />
    </Block>
  );
};

const HOST_COLUMNS: DataViewColumn<Doc>[] = COLUMNS.map((c) => {
  if (c.key === 'title')
    return {
      ...c,
      groupCell: (rows: Doc[]) => {
        const late = rows.filter((d) => d.priority === 'high').length;
        return late > 0 ? <Badge variant="outline-destructive">{late} high</Badge> : null;
      },
    };
  if (c.key === 'due')
    return { ...c, visibility: 'shown', groupCell: (rows: Doc[]) => `${rows.length} due` };
  return c;
});

export const Composition = () => (
  <>
    <CustomView />
    <GroupedBlock />
    <TagLanes />
  </>
);

const byDue = (rows: Doc[]) => [...rows].sort((a, b) => a.due.localeCompare(b.due));

const Timeline = ({ rows, ids }: { rows: Doc[]; ids: boolean }) => (
  <ol className="m-4 border-l border-border">
    {byDue(rows).map((d) => (
      <li key={d.id} className="flex items-center gap-3 px-4 py-1.5 text-ui">
        <time className="text-muted-foreground tabular-nums">{d.due}</time>
        {ids && <span className="font-mono text-xs text-muted-foreground">{d.id}</span>}
        {d.title}
      </li>
    ))}
  </ol>
);

const CustomView = () => {
  const [ids, setIds] = useState(false);
  return (
    <Block
      caption="An object in views adds a view of your own. Its icon joins the view switch, render gets the rows after search, filters and sort, and its toolbar shows only while the view is active."
      className={FRAME}
    >
      <DataView
        aria-label="Documents on a timeline"
        className="h-[360px]"
        rows={DOCS}
        columns={COLUMNS}
        getRowId={(d) => d.id}
        views={[
          'table',
          'cards',
          {
            value: 'timeline',
            label: 'Timeline view',
            icon: <UiIcon name="clock" />,
            toolbar: (
              <ToolbarToggle pressed={ids} onPressedChange={setIds}>
                IDs
              </ToolbarToggle>
            ),
            render: ({ rows }) => <Timeline rows={rows} ids={ids} />,
          },
        ]}
        defaultState={{ view: 'timeline' }}
        empty={empty}
      />
    </Block>
  );
};

const GroupedBlock = () => (
  <Block
    caption="A grouped list with the Mine toggle. A click anywhere on a group row collapses or expands it. A column groupCell puts a summary on the group header row: the first column's beside the group name, the others under their own column."
    className={FRAME}
  >
    <DataView
      aria-label="Grouped documents"
      className="h-[400px]"
      rows={DOCS}
      columns={[...HOST_COLUMNS, MINE]}
      getRowId={(d) => d.id}
      defaultState={{ groupBy: 'priority' }}
      actions={{ menu }}
      empty={empty}
    />
  </Block>
);

const TagLanes = () => (
  <Block
    caption="A column value may be a list: a task with two tags sits in both tag lanes, and the Filter menu counts it once in each tag. itemNoun names the rows in the count."
    className={FRAME}
  >
    <DataView
      aria-label="Tasks by tag"
      className="h-[460px]"
      rows={TASKS}
      columns={TASK_COLUMNS}
      getRowId={(t) => t.id}
      itemNoun={{ one: 'task', other: 'tasks' }}
      views={['board']}
      defaultState={{ groupBy: 'status', rowsBy: 'tags' }}
      empty={empty}
    />
  </Block>
);

export const Sizes = () => (
  <Block
    caption="groupSize md makes the group rows 44 px for two short lines on a tinted band. A click anywhere on a group row folds it, and the whole row highlights on hover. showToolbar false hides the toolbar and the count when the page has its own header and filters."
    className={FRAME}
  >
    <DataView
      aria-label="Documents without a toolbar"
      className="h-[400px]"
      rows={DOCS}
      columns={HOST_COLUMNS}
      getRowId={(d) => d.id}
      defaultState={{ groupBy: 'priority' }}
      groupSize="md"
      showToolbar={false}
      empty={empty}
    />
  </Block>
);
