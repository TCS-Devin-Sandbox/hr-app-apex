import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { apiError, pageOf, renderWithProviders } from '../../test';
import EmployeeDetailsPage from './EmployeeDetailsPage';
import EmployeeFormPage from './EmployeeFormPage';
import EmployeeHierarchyPage from './EmployeeHierarchyPage';
import EmployeesPage from './EmployeesPage';
import QuickEditPage from './QuickEditPage';
import { KING, KOCHHAR, lovHandlers } from './testData';

const list = { ...lovHandlers, 'GET /employees': () => pageOf([KING, KOCHHAR]) };

const employeeRoutes = [
  {
    path: '/employees',
    element: <EmployeesPage />,
    children: [
      { path: 'new', element: <EmployeeFormPage /> },
      { path: ':id/edit', element: <EmployeeFormPage /> },
    ],
  },
];

function renderEmployees(route: string, handlers: Record<string, (request: never) => unknown> = {}) {
  return renderWithProviders(<div />, { path: '/none', route, routes: employeeRoutes, api: { ...list, ...handlers } });
}

describe('EmployeesPage', () => {
  it('lists employees from the backend and sorts on the server', async () => {
    const { user, api } = renderEmployees('/employees');
    expect(await screen.findByText('Kochhar')).toBeInTheDocument();
    expect(screen.getByText('$24,000.00')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create' })).toHaveAttribute('href', '/employees/new');
    expect(screen.getAllByRole('link', { name: 'Details' })[0]).toHaveAttribute('href', '/employees/100');

    await user.click(screen.getByText('Last Name'));
    await waitFor(() => expect(api.calls('GET /employees').at(-1)?.query.getAll('sort')).toEqual(['lastName,asc']));
  });
});

describe('EmployeeFormPage', () => {
  it('validates the required items of page 3 before calling the backend', async () => {
    const { user, api } = renderEmployees('/employees/new');
    await user.click(await screen.findByRole('button', { name: 'Create' }));
    for (const label of ['First Name', 'Last Name', 'Department', 'Job', 'Hire Date', 'Salary', 'Email']) {
      expect(await screen.findByText(`${label} must have some value.`)).toBeInTheDocument();
    }
    expect(screen.queryByText('Phone Number must have some value.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(api.calls('POST /employees')).toHaveLength(0);
  });

  it('updates with the loaded rowVersion and returns to the list', async () => {
    const { user, api, router } = renderEmployees('/employees/100/edit', {
      'GET /employees/:id': () => KING,
      'PUT /employees/:id': () => KING,
    });
    const lastName = await screen.findByLabelText(/^Last Name/);
    await waitFor(() => expect(lastName).toHaveValue('King'));
    await user.clear(lastName);
    await user.type(lastName, 'Kong');
    await user.click(screen.getByRole('button', { name: 'Apply Changes' }));
    await waitFor(() => expect(api.calls('PUT /employees/:id')).toHaveLength(1));
    expect(api.calls('PUT /employees/:id')[0].body).toMatchObject({ lastName: 'Kong', firstName: 'Steven', rowVersion: 'v1', phoneNumber: '515.123.4567', managerId: null });
    await waitFor(() => expect(router.state.location.pathname).toBe('/employees'));
    expect(await screen.findByText('Action Processed.')).toBeInTheDocument();
  });

  it('shows server field errors and the conflict message', async () => {
    const { user, api } = renderEmployees('/employees/100/edit', {
      'GET /employees/:id': () => KING,
      'PUT /employees/:id': () => apiError(400, 'Validation failed', [{ field: 'email', message: 'Email must be unique.' }]),
    });
    await waitFor(async () => expect(await screen.findByLabelText(/^Last Name/)).toHaveValue('King'));
    await user.click(screen.getByRole('button', { name: 'Apply Changes' }));
    expect(await screen.findByText('Email must be unique.')).toBeInTheDocument();

    api.on('PUT /employees/:id', () => apiError(409, 'Current version of data in database has changed since user initiated update process.'));
    await user.click(screen.getByRole('button', { name: 'Apply Changes' }));
    expect(await screen.findByText(/Current version of data in database has changed/)).toBeInTheDocument();
  });

  it('deletes after the confirmation with the rowVersion', async () => {
    const { user, api, router } = renderEmployees('/employees/100/edit', {
      'GET /employees/:id': () => KING,
      'DELETE /employees/:id': () => undefined,
    });
    await waitFor(async () => expect(await screen.findByLabelText(/^Last Name/)).toHaveValue('King'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const confirm = await screen.findByRole('dialog', { name: /delete|confirm/i });
    expect(api.calls('DELETE /employees/:id')).toHaveLength(0);
    await user.click(within(confirm).getByRole('button', { name: /delete|ok/i }));
    await waitFor(() => expect(api.calls('DELETE /employees/:id')).toHaveLength(1));
    expect(api.calls('DELETE /employees/:id')[0].query.get('rowVersion')).toBe('v1');
    await waitFor(() => expect(router.state.location.pathname).toBe('/employees'));
  });
});

describe('EmployeeDetailsPage', () => {
  const details = {
    'GET /employees/:id': () => KOCHHAR,
    'GET /employees/:id/department': () => ({ departmentId: 90, departmentName: 'Executive', city: 'Seattle', countryName: 'United States of America' }),
    'GET /employees/:id/hierarchy': () => [
      { employeeId: 100, employeeName: 'Steven King (President)', jobTitle: 'President', hierarchyLevel: 1 },
      { employeeId: 101, employeeName: 'Neena Kochhar (Administration Vice President)', managerId: 100, hierarchyLevel: 2 },
    ],
    'GET /employees/:id/job-history': () => [{ startDate: '2011-09-21', endDate: '2015-10-27', years: 4.1, jobTitle: 'Public Accountant', departmentName: 'Accounting' }],
  };

  it('shows the details, department, management chain and job history', async () => {
    const { user } = renderWithProviders(<EmployeeDetailsPage />, { path: '/employees/:id', route: '/employees/101', api: details });
    expect(await screen.findByRole('heading', { name: 'Neena Kochhar' })).toBeInTheDocument();
    expect(within(screen.getByLabelText('Details')).getByText('NKOCHHAR')).toBeInTheDocument();
    expect(await screen.findByText('Seattle')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Hierarchy' }));
    expect(await screen.findByRole('link', { name: 'Steven King (President)' })).toHaveAttribute('href', '/employees/100');

    await user.click(screen.getByRole('tab', { name: 'Job History' }));
    expect(await screen.findByText('Public Accountant')).toBeInTheDocument();
  });

  it('shows "No data found." when the department report has no row (204)', async () => {
    renderWithProviders(<EmployeeDetailsPage />, { path: '/employees/:id', route: '/employees/101', api: { ...details, 'GET /employees/:id/department': () => undefined } });
    expect(await screen.findByText('No data found.')).toBeInTheDocument();
  });

  it('shows the not-found page for an unknown employee', async () => {
    renderWithProviders(<EmployeeDetailsPage />, { path: '/employees/:id', route: '/employees/999', api: { 'GET /employees/:id': () => apiError(404, 'Employee 999 not found') } });
    expect(await screen.findByText('The employee you requested does not exist.')).toBeInTheDocument();
  });
});

describe('EmployeeHierarchyPage', () => {
  const tree = [
    {
      employeeId: 100,
      employeeName: 'Steven King',
      jobTitle: 'President',
      status: 1,
      children: [
        { employeeId: 101, employeeName: 'Neena Kochhar', managerId: 100, status: -1, children: [{ employeeId: 108, employeeName: 'Nancy Gruenberg', managerId: 101, status: 0, children: [] }] },
      ],
    },
  ];

  it('opens the roots, expands and collapses all, and links to the details', async () => {
    const { user, router } = renderWithProviders(<EmployeeHierarchyPage />, {
      path: '/employees/hierarchy',
      route: '/employees/hierarchy',
      api: { 'GET /employees/hierarchy': () => tree },
      routes: [{ path: '/employees/:id', element: <div>details</div> }],
    });
    expect(await screen.findByText('Neena Kochhar')).toBeInTheDocument();
    expect(screen.queryByText('Nancy Gruenberg')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Expand All' }));
    expect(await screen.findByText('Nancy Gruenberg')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Collapse All' }));
    await waitFor(() => expect(screen.queryByText('Neena Kochhar')).not.toBeInTheDocument());

    await user.click(screen.getByText('Steven King'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/employees/100'));
  });
});

describe('QuickEditPage', () => {
  it('saves edited, new and deleted rows in one batch with the grid rules', async () => {
    const { user, api } = renderWithProviders(<QuickEditPage />, {
      route: '/employees/quick-edit',
      api: { ...list, 'POST /employees/batch': () => ({ created: [], updated: [], deleted: [] }) },
    });
    const firstName = await screen.findByLabelText('First Name of row 100');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await user.clear(firstName);
    await user.type(firstName, '  Stephen ');
    await user.click(screen.getByRole('button', { name: 'Delete row 101' }));
    await user.click(screen.getByRole('button', { name: 'Add Row' }));
    await user.type(screen.getByLabelText('Last Name of new row 1'), 'Doe');

    // page 22: Last Name, Job, Hire Date and Email are required; First Name is not
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Email must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Job must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Hire Date must have some value.')).toBeInTheDocument();
    expect(screen.queryByText('First Name must have some value.')).not.toBeInTheDocument();
    expect(api.calls('POST /employees/batch')).toHaveLength(0);

    await user.type(screen.getByLabelText('Email of new row 1'), 'JDOE');
    await user.type(screen.getByLabelText('Hire Date of new row 1'), '2024-03-01');
    await user.click(screen.getByRole('combobox', { name: 'Job of new row 1' }));
    await user.click(await screen.findByRole('option', { name: 'Programmer' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(api.calls('POST /employees/batch')).toHaveLength(1));
    const body = api.calls('POST /employees/batch')[0].body as { created: unknown[]; updated: unknown[]; deleted: unknown[] };
    expect(body.created).toEqual([expect.objectContaining({ lastName: 'Doe', email: 'JDOE', hireDate: '2024-03-01', jobId: 'IT_PROG', firstName: null })]);
    expect(body.updated).toEqual([expect.objectContaining({ employeeId: 100, firstName: 'Stephen', lastName: 'King', rowVersion: 'v1' })]);
    expect(body.deleted).toEqual([{ employeeId: 101, rowVersion: 'v2' }]);
    expect(await screen.findByText('Action Processed.')).toBeInTheDocument();
  });
});
