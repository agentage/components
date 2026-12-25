import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DataView, type DataViewColumn, type DataViewCustomView } from './data-view';
import { SHOW_EMPTY } from './data-view.config';

interface Entry {
  id: string;
  title: string;
}
const ROWS: Entry[] = [
  { id: '1', title: 'Beta' },
  { id: '2', title: 'Alpha' },
  { id: '3', title: 'Gamma' },
];
const COLUMNS: DataViewColumn<Entry>[] = [{ key: 'title', header: 'Title', sortable: true }];

const draw = vi.fn<DataViewCustomView<Entry>['render']>(({ rows }) => (
  <p data-testid="map">{rows.map((r) => r.title).join(' ')}</p>
));
const MAP: DataViewCustomView<Entry> = {
  value: 'map',
  label: 'Map view',
  icon: <svg data-testid="map-icon" />,
  render: draw,
  toolbar: <button type="button">Fit map</button>,
};
const ui = (props: Partial<React.ComponentProps<typeof DataView<Entry>>> = {}) => (
  <DataView
    rows={ROWS}
    columns={COLUMNS}
    getRowId={(r) => r.id}
    views={['table', MAP]}
    {...props}
  />
);
const pick = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));

afterEach(() => {
  localStorage.clear();
  draw.mockClear();
});

describe('DataView custom view', () => {
  it('joins the view switch and shows its toolbar only while active', () => {
    const onStateChange = vi.fn();
    render(ui({ onStateChange }));
    expect(
      screen.getByRole('radio', { name: 'Map view' }).contains(screen.getByTestId('map-icon'))
    ).toBe(true);
    expect(screen.queryByText('Fit map')).toBeNull();
    pick('Map view');
    expect(onStateChange.mock.lastCall?.[0]).toMatchObject({ view: 'map' });
    expect(screen.getByText('Fit map')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    pick('List view');
    expect(screen.queryByTestId('map')).toBeNull();
    expect(screen.queryByText('Fit map')).toBeNull();
  });

  it('gives the rows after search and sort, and the state', () => {
    render(ui({ defaultState: { view: 'map', sort: { key: 'title', dir: 'asc' } } }));
    expect(screen.getByTestId('map').textContent).toBe('Alpha Beta Gamma');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'gam' } });
    expect(screen.getByTestId('map').textContent).toBe('Gamma');
    expect(draw.mock.lastCall?.[0].state).toMatchObject({ view: 'map', query: 'gam' });
  });

  it('shows empty when no row matches, else its own empty drawing', () => {
    const { rerender } = render(ui({ rows: [], views: [MAP], empty: 'Nothing here' }));
    expect(screen.getByText('Nothing here')).toBeTruthy();
    const grouped = { groupBy: 'title', flags: { [SHOW_EMPTY]: true } };
    rerender(ui({ rows: [], views: [MAP], empty: 'Nothing here', state: grouped }));
    expect(screen.getByText('Nothing here')).toBeTruthy();
    rerender(ui({ rows: [], views: [MAP] }));
    expect(screen.getByTestId('map').textContent).toBe('');
  });

  it('keeps the choice with a storageKey, and falls back when the view is gone', () => {
    const defaultState = { storageKey: 'dv' };
    const first = render(ui({ defaultState }));
    pick('Map view');
    first.unmount();
    const second = render(ui({ defaultState }));
    expect(screen.getByTestId('map')).toBeTruthy();
    second.unmount();
    render(ui({ defaultState, views: ['table', 'cards'] }));
    expect(screen.getByRole('table')).toBeTruthy();
  });
});
