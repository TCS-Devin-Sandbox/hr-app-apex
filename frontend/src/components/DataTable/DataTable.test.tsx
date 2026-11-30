import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { api } from '../../api/client';
import { apiError, pageOf, renderWithProviders, type MockRequest } from '../../test';
import { DataTable } from './DataTable';
import type { DataTableColumn, DataTableFilter } from './types';

interface Row {
  employeeId: number;
  lastName: string;
  salary: number;
}

const columns: DataTableColumn<Row>[] = [
  { field: 'employeeId', header: 'Id', sortable: true },
  { field: 'lastName', header: 'Last Name', sortable: true },
  { field: 'salary', header: 'Salary', align: 'right', render: (row) => `$${row.salary}` },
];

const filterDefs: DataTableFilter[] = [
  { name: 'lastName', label: 'Last name contains', type: 'text' },
  { name: 'departmentId', label: 'Department', type: 'select', options: [{ value: 10, label: 'Administration' }] },
];

const rows: Row[] = [
  { employeeId: 100, lastName: 'King', salary: 24000 },
  { employeeId: 101, lastName: 'Yang', salary: 17000 },
];

function renderTable(handler: (request: MockRequest) => unknown = () => pageOf(rows, { totalElements: 45 }), props: Partial<Parameters<typeof DataTable<Row>>[0]> = {}) {
  const result = renderWithProviders(
    <DataTable<Row>
      label="Employees"
      queryKey={['employees']}
      fetchPage={(query, signal) => api.getPage<Row>('/employees', query, { signal })}
      columns={columns}
      getRowId={(row) => row.employeeId}
      filterDefs={filterDefs}
      {...props}
    />,
    { api: { 'GET /employees': handler } },
  );
  const last = () => result.api.calls('GET /employees').at(-1)!.query;
  return { ...result, last };
}

describe('DataTable', () => {
  it('loads the first page from the backend and renders the rows', async () => {
    const { last } = renderTable();
    expect(await screen.findByRole('cell', { name: 'King' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '$17000' })).toBeInTheDocument();
    expect(last().get('page')).toBe('0');
    expect(last().get('size')).toBe('20');
    expect(last().has('sort')).toBe(false);
    expect(screen.getByText('1–20 of 45')).toBeInTheDocument();
  });

  it('sends the default sort and toggles asc -> desc -> default on header clicks', async () => {
    const { user, last } = renderTable(undefined, { defaultSort: [{ field: 'employeeId', direction: 'asc' }] });
    await screen.findByRole('cell', { name: 'King' });
    expect(last().getAll('sort')).toEqual(['employeeId,asc']);

    await user.click(screen.getByRole('button', { name: 'Last Name' }));
    await waitFor(() => expect(last().getAll('sort')).toEqual(['lastName,asc']));
    expect(screen.getByRole('columnheader', { name: 'Last Name' })).toHaveAttribute('aria-sort', 'ascending');

    await user.click(screen.getByRole('button', { name: 'Last Name' }));
    await waitFor(() => expect(last().getAll('sort')).toEqual(['lastName,desc']));

    await user.click(screen.getByRole('button', { name: 'Last Name' }));
    await waitFor(() => expect(last().getAll('sort')).toEqual(['employeeId,asc']));
  });

  it('pages on the server and goes back to the first page when the page size changes', async () => {
    const { user, last } = renderTable();
    await screen.findByRole('cell', { name: 'King' });

    await user.click(screen.getByRole('button', { name: 'Go to next page' }));
    await waitFor(() => expect(last().get('page')).toBe('1'));

    await user.click(screen.getByRole('combobox', { name: /rows per page/i }));
    await user.click(screen.getByRole('option', { name: '50' }));
    await waitFor(() => expect(last().get('size')).toBe('50'));
    expect(last().get('page')).toBe('0');
  });

  it('sends the search text and the filters as query parameters', async () => {
    const { user, last } = renderTable(undefined, { filters: { drillDown: true } });
    await screen.findByRole('cell', { name: 'King' });
    expect(last().get('drillDown')).toBe('true');

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'kin{Enter}');
    await waitFor(() => expect(last().get('search')).toBe('kin'));

    await user.type(screen.getByLabelText('Last name contains'), 'ng{Enter}');
    await waitFor(() => expect(last().get('lastName')).toBe('ng'));

    await user.click(screen.getByRole('combobox', { name: 'Department' }));
    await user.click(screen.getByRole('option', { name: 'Administration' }));
    await waitFor(() => expect(last().get('departmentId')).toBe('10'));
    expect(last().get('search')).toBe('kin');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(last().has('search')).toBe(false));
    expect(last().has('lastName')).toBe(false);
    expect(last().has('departmentId')).toBe(false);
    expect(last().get('drillDown')).toBe('true');
  });

  it('keeps the table state in the URL when syncUrl is set', async () => {
    const { user, last, router } = renderTable(undefined, { syncUrl: true });
    await screen.findByRole('cell', { name: 'King' });
    await user.click(screen.getByRole('button', { name: 'Id' }));
    await waitFor(() => expect(last().getAll('sort')).toEqual(['employeeId,asc']));
    expect(router.state.location.search).toBe('?sort=employeeId%2Casc');
  });

  it('shows the empty message and calls onRowClick', async () => {
    const clicked: Row[] = [];
    const empty = renderTable(() => pageOf<Row>([]), { emptyMessage: 'No employees found.' });
    expect(await screen.findByText('No employees found.')).toBeInTheDocument();
    empty.unmount();

    const { user } = renderTable(undefined, { onRowClick: (row) => clicked.push(row) });
    await user.click(await screen.findByRole('cell', { name: 'Yang' }));
    expect(clicked).toEqual([rows[1]]);
  });

  it('shows the error of the backend with a retry', async () => {
    let fail = true;
    const { user } = renderTable(() => (fail ? apiError(400, 'Unknown sort property: foo') : pageOf(rows)));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Unknown sort property: foo');
    fail = false;
    await user.click(within(alert).getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('cell', { name: 'King' })).toBeInTheDocument();
  });
});
