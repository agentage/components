import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataView, type DataViewColumn } from './data-view';
import { applyListControls, EMPTY_LIST_CONTROLS } from '../lib/list-controls';
import { buildConfig, boardAxes, domainOf, filterGroups, keysOf } from './data-view.config';

interface Task {
  id: string;
  title: string;
  status: string;
  tags: string[];
}

const TASKS: Task[] = [
  { id: 'a', title: 'Alpha', status: 'todo', tags: ['bug', 'auth'] },
  { id: 'b', title: 'Bravo', status: 'todo', tags: ['auth'] },
  { id: 'c', title: 'Charlie', status: 'doing', tags: [] },
];

const COLUMNS: DataViewColumn<Task>[] = [
  { key: 'title', header: 'Title' },
  { key: 'status', header: 'Status', groupable: true },
  { key: 'tags', header: 'Tags', value: (t) => t.tags, filter: 'multi', groupable: true },
];

const cards = (id: string) =>
  [...document.querySelectorAll<HTMLElement>('[data-slot="board-card"]')].filter(
    (el) => el.dataset.dragId === id || el.dataset.dragId?.startsWith(`${id}\u001f`)
  );

describe('multi-value columns', () => {
  it('keysOf keeps a scalar as one key and an empty list as None', () => {
    expect(keysOf('x')).toEqual(['x']);
    expect(keysOf(null)).toEqual(['']);
    expect(keysOf(['a', 'a', 'b'])).toEqual(['a', 'b']);
    expect(keysOf([])).toEqual(['']);
  });

  it('puts a row in each group and counts it once in each filter value', () => {
    const config = buildConfig(COLUMNS);
    const { groups } = applyListControls(
      TASKS,
      { ...EMPTY_LIST_CONTROLS, groupBy: 'tags' },
      config
    );
    expect(groups?.map((g) => [g.key, g.rows.map((r) => r.id)])).toEqual([
      ['bug', ['a']],
      ['auth', ['a', 'b']],
      ['', ['c']],
    ]);
    expect(domainOf(COLUMNS[2] as DataViewColumn<Task>, TASKS)).toEqual(['bug', 'auth', '']);
    const filtered = applyListControls(
      TASKS,
      { ...EMPTY_LIST_CONTROLS, filters: { tags: ['bug', 'auth'] } },
      config
    );
    expect(filtered.rows.map((r) => r.id)).toEqual(['a', 'b']);
  });

  it('keeps a scalar column working as before', () => {
    const axes = boardAxes(COLUMNS[1], undefined, TASKS, TASKS);
    expect(axes.columnOf(TASKS[0] as Task)).toEqual(['todo']);
  });

  it('shows the card in two tag lanes with unique ids and gets distinct names', () => {
    render(
      <DataView
        rows={TASKS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        views={['board']}
        defaultState={{ groupBy: 'status', rowsBy: 'tags' }}
        renderCard={(r) => <div>{r.title}</div>}
      />
    );
    expect(cards('a')).toHaveLength(2);
    expect(cards('b')).toHaveLength(1);
    expect(cards('c')).toHaveLength(1);
    const ids = [...document.querySelectorAll('[data-drag-id]')].map((e) =>
      e.getAttribute('data-drag-id')
    );
    expect(new Set(ids).size).toBe(ids.length);
    expect(screen.getAllByText('Alpha')).toHaveLength(2);
    expect(screen.getAllByRole('group').length).toBe(4);
    const second = cards('a').find((el) => el.dataset.dragId !== 'a') as HTMLElement;
    expect(second.getAttribute('aria-label')).toContain('auth');
  });

  it('counts the row once in each tag of the Filter menu', () => {
    const config = buildConfig(COLUMNS);
    const [group] = filterGroups(COLUMNS, TASKS, EMPTY_LIST_CONTROLS, config);
    expect(group?.options.map((o) => [o.value, o.count])).toEqual([
      ['bug', 1],
      ['auth', 2],
      ['', 1],
    ]);
  });

  it('reports the moved copy of a row that sits in two lanes', () => {
    vi.useFakeTimers();
    const onMove = vi.fn();
    render(
      <DataView
        rows={TASKS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        views={['board']}
        defaultState={{ groupBy: 'status', rowsBy: 'tags' }}
        renderCard={(r) => <div>{r.title}</div>}
        actions={{ move: onMove }}
      />
    );
    fireEvent.keyDown(screen.getAllByText('Alpha')[1] as HTMLElement, {
      key: 'ArrowRight',
      altKey: true,
    });
    act(() => vi.advanceTimersByTime(100));
    vi.useRealTimers();
    const [move] = onMove.mock.calls[0] as [{ id: string; fromGroup?: string; fromRow?: string }];
    expect(move.id).toBe('a');
    expect(move.fromGroup).toBe('todo');
    expect(move.fromRow).toBe('auth');
  });
});
