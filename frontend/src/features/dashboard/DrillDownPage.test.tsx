import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { pageOf, renderWithProviders } from '../../test';
import DrillDownPage from './DrillDownPage';

const rows = [
  { employeeId: 103, firstName: 'Alexander', lastName: 'Hunold', departmentId: 60, departmentName: 'IT', jobId: 'IT_PROG', jobTitle: 'Programmer', email: 'AHUNOLD', hireDate: '2016-01-03' },
  { employeeId: 104, firstName: 'Bruce', lastName: 'Ernst', departmentId: 60, departmentName: 'IT', jobId: 'IT_PROG', jobTitle: 'Programmer', email: 'BERNST', hireDate: '2017-05-21' },
];

const options = (route: string) => ({
  route,
  path: '/drill-down',
  routes: [{ path: '/', element: <div>home page</div> }],
  api: { 'GET /dashboard/drill-down': () => pageOf(rows) },
});

describe('DrillDownPage', () => {
  it('lists the employees of the department, 10 rows per page', async () => {
    const { api } = renderWithProviders(<DrillDownPage />, options('/drill-down?departmentId=60'));
    const dialog = await screen.findByRole('dialog', { name: 'Employee Drill Down' });
    expect(await within(dialog).findByRole('cell', { name: 'Hunold' })).toBeInTheDocument();
    expect(within(dialog).getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['First Name', 'Last Name', 'Department', 'Job', 'Hire Date', 'Email']);
    expect(within(dialog).getByRole('cell', { name: '2016-01-03' })).toBeInTheDocument();
    const { query } = api.calls('GET /dashboard/drill-down')[0];
    expect(query.get('departmentId')).toBe('60');
    expect(query.has('jobId')).toBe(false);
    expect(query.get('size')).toBe('10');
    expect(query.get('page')).toBe('0');
    // Actions menu off: no download
    expect(within(dialog).queryByRole('button', { name: /download/i })).not.toBeInTheDocument();
  });

  it('filters by job, and searches and sorts on the server', async () => {
    const { user, api } = renderWithProviders(<DrillDownPage />, options('/drill-down?jobId=IT_PROG'));
    await screen.findByRole('cell', { name: 'Hunold' });
    expect(api.calls('GET /dashboard/drill-down')[0].query.get('jobId')).toBe('IT_PROG');
    expect(api.calls('GET /dashboard/drill-down')[0].query.has('departmentId')).toBe(false);

    await user.click(screen.getByRole('button', { name: /Last Name/ }));
    await screen.findByRole('cell', { name: 'Hunold' });
    const sorted = api.calls('GET /dashboard/drill-down').at(-1)!;
    expect(sorted.query.getAll('sort')).toEqual(['lastName,asc']);
    expect(sorted.query.get('jobId')).toBe('IT_PROG');

    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'ern{Enter}');
    await screen.findByRole('cell', { name: 'Hunold' });
    expect(api.calls('GET /dashboard/drill-down').at(-1)!.query.get('search')).toBe('ern');
  });

  it('closes back to Home', async () => {
    const { user } = renderWithProviders(<DrillDownPage />, options('/drill-down?departmentId=60'));
    await user.click(await screen.findByRole('button', { name: 'Close' }));
    expect(await screen.findByText('home page')).toBeInTheDocument();
  });
});
