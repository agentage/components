import type * as React from 'react';
import type { BoardMove } from './data-view.board';
import type { ListControlsState } from '../lib/list-controls';
import type { DataViewColumn } from './data-view.config';

export type DataViewKind = 'table' | 'cards' | 'board';

/** A view of your own beside the built-in ones, for example a map or a graph. */
export interface DataViewCustomView<T> {
  /** The value of `state.view`; not `table`, `cards` or `board`. */
  value: string;
  /** The name and the hover title of the icon in the view switch. */
  label: string;
  icon: React.ReactNode;
  /** Gets the rows after search, filters and sort. It fills the body, which scrolls. */
  render: (ctx: { rows: T[]; state: DataViewState }) => React.ReactNode;
  /** Controls in the toolbar while this view is active. */
  toolbar?: React.ReactNode;
}

/** Everything a user can change in a DataView, as one object. */
export interface DataViewState extends ListControlsState {
  /** Selected row ids (`multi`), or the current row (`single`). */
  selection: string[];
  /** Collapsed group keys of the current Group by column. */
  collapsed: string[];
  /** Board: swimlanes by this column key. */
  rowsBy: string | null;
}

/** The start state, plus an optional `storageKey` that keeps the controls and collapsed groups in localStorage; a stored value wins. */
export type DataViewDefault = Partial<DataViewState> & { storageKey?: string };

/** What the user can do with rows. Each one is optional. */
export interface DataViewActions<T> {
  /** Click or Enter on a row or card. The opened row stays current unless `bulk` is set. */
  open?: (row: T) => void;
  /** DropdownMenu items of the 24 px row menu (also on cards). */
  menu?: (row: T) => React.ReactNode;
  /** Buttons of the bulk bar; setting it adds checkboxes, select all and Shift ranges. */
  bulk?: (rows: T[]) => React.ReactNode;
  /** Shows a "+" in each group header. */
  add?: (groupKey: string) => void;
  /** Board: drag and Alt + arrow moves report here (`fromGroup` and `fromRow` name the copy of a row in several cells); the view never changes `rows` itself. */
  move?: (move: BoardMove) => void;
}

export interface DataViewProps<T> {
  rows: T[];
  /** Columns carry the filter, sort, group, search and visibility options. */
  columns: DataViewColumn<T>[];
  getRowId: (row: T) => string;
  /** Default `['table']`; more than one adds a view switch. An object adds a view of your own. */
  views?: (DataViewKind | DataViewCustomView<T>)[];
  /** Controlled keys of the state; keys left out stay internal. */
  state?: Partial<DataViewState>;
  /** Reports the whole state after every change. */
  onStateChange?: (state: DataViewState) => void;
  /** Start state of the uncontrolled keys, for example `{ groupBy: 'status' }`; see `DataViewDefault`. */
  defaultState?: DataViewDefault;
  actions?: DataViewActions<T>;
  /** Card of the cards and board views; an item card built from the columns by default. */
  renderCard?: (row: T) => React.ReactNode;
  /** Group rows of the table: `sm` 32 px on the card (default), `md` 44 px for two short lines on a tinted band. */
  groupSize?: 'sm' | 'md';
  /** `false` hides the toolbar and its count, for a page with its own header and filters; default `true`. */
  showToolbar?: boolean;
  /** The noun of the result count, for example `{ one: 'run', other: 'runs' }`; default item, items. */
  itemNoun?: { one: string; other: string };
  /** Shown when no row matches. */
  empty?: React.ReactNode;
  'aria-label'?: string;
  className?: string;
}
