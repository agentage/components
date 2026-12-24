import type { BoardGroup, BoardViewProps, Placed } from './data-view.board.types';

const SEP = '\u001f';
const NO_LANE: BoardGroup = { key: '', label: '' };

/** Every card in its cells: one entry per column and lane that the row is in. */
export const placeCards = <T>(p: BoardViewProps<T>) => {
  const lanes = p.lanes && p.laneOf ? p.lanes : [NO_LANE];
  const laneOf = p.lanes && p.laneOf ? p.laneOf : () => '';
  const cells = new Map<string, Placed<T>[]>();
  const byPid = new Map<string, Placed<T>>();
  const copies = new Map<string, number>();
  for (const row of p.rows) {
    const id = p.getRowId(row);
    let first = true;
    for (const col of [p.columnOf(row)].flat())
      for (const lane of [laneOf(row)].flat()) {
        const pid = first ? id : [id, col, lane].join(SEP);
        const entry: Placed<T> = { pid, row, col, lane };
        first = false;
        copies.set(id, (copies.get(id) ?? 0) + 1);
        byPid.set(pid, entry);
        const k = `${col}${SEP}${lane}`;
        cells.set(k, [...(cells.get(k) ?? []), entry]);
      }
  }
  const at = (c: string, l: string) => cells.get(`${c}${SEP}${l}`) ?? [];
  return { lanes, byPid, copies, at };
};

/** Row 1 holds the headers; each lane takes an optional head row and one card row. */
export const laneRows = (lanes: BoardGroup[]) =>
  lanes.reduce<{ lane: BoardGroup; head: number | null; start: number }[]>((out, l) => {
    const prev = out[out.length - 1];
    const next = prev ? prev.start + 1 : 2;
    const head = l === NO_LANE ? null : next;
    return [...out, { lane: l, head, start: head === null ? next : next + 1 }];
  }, []);
