import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table, TableBody, TableGroupRow } from './table';

describe('TableGroupRow', () => {
  it('is a column group header with label, count and note across the columns', () => {
    render(
      <Table>
        <TableBody>
          <TableGroupRow colSpan={4} label="Own MCPs" count={2} summary="run by agentage" />
        </TableBody>
      </Table>
    );
    const head = screen.getByRole('columnheader');
    expect(head.getAttribute('colspan')).toBe('4');
    expect(head.getAttribute('scope')).toBe('colgroup');
    expect(head.textContent).toBe('Own MCPs2run by agentage');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
