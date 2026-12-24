import type * as React from 'react';
import type { DragMove } from '../lib/use-drag-reorder';

export interface BoardGroup {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface BoardViewProps<T> {
  rows: T[];
  getRowId: (row: T) => string;
  renderCard: (row: T) => React.ReactNode;
  /** Columns in order, empty ones included. */
  columns: BoardGroup[];
  /** The column key of a row; a list shows the card in each of those columns. */
  columnOf: (row: T) => string | string[];
  /** Swimlanes in order; one lane without a header when absent. */
  lanes?: BoardGroup[];
  /** The lane key of a row; a list shows the card in each of those lanes. */
  laneOf?: (row: T) => string | string[];
  collapsed: string[];
  onCollapsedChange: (keys: string[]) => void;
  /** Empty columns stay open; otherwise they collapse to a strip. */
  showEmpty?: boolean;
  /** `fromGroup` and `fromRow` tell which copy moved when a row sits in several cells. */
  onMove?: (move: BoardMove) => void;
  onAdd?: (columnKey: string) => void;
}

export interface BoardMove extends DragMove {
  /** Set only when the row is in several cells: the column and lane of the moved copy. */
  fromGroup?: string;
  fromRow?: string;
}

export interface Placed<T> {
  /** The row id for the first cell of a row; id, column and lane for each further cell. */
  pid: string;
  row: T;
  col: string;
  lane: string;
}
