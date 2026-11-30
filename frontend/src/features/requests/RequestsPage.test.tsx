import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { apiError, pageOf, renderWithProviders } from '../../test';
import type { RequestRow } from './api';
import RequestFormPage from './RequestFormPage';
import RequestsPage from './RequestsPage';

const draft: RequestRow = {
  requestId: 7, status: 'Draft', employeeId: 101, employeeName: 'Neena Yang', reason: 'Vacation', days: 3,
  startDate: '2024-03-04', endDate: '2024-03-06', created: '2024-03-01T10:00:00', updated: '2024-03-01T10:00:00', rowVersion: 'v1', editable: true,
};
const approved: RequestRow = { ...draft, requestId: 8, status: 'Approved', employeeName: 'Lex Garcia', reason: 'Sick Leave', editable: false, rowVersion: 'v2' };

const lovs = {
  'GET /lovs/:name': ({ path }: { path: string }) =>
    path.endsWith('employees')
      ? [{ value: 101, label: 'Neena Yang' }, { value: 102, label: 'Lex Garcia' }]
      : [{ value: 'Vacation', label: 'Vacation' }, { value: 'Sick Leave', label: 'Sick Leave' }],
};
const routes = [
  { path: 'new', element: <RequestFormPage /> },
  { path: ':id', element: <RequestFormPage /> },
];
const renderPage = (route: string, handlers: Record<string, (request: never) => unknown> = {}) =>
  renderWithProviders(<RequestsPage />, {
    route,
    path: '/requests',
    api: { 'GET /requests': () => pageOf([draft, approved]), ...lovs, ...handlers } as never,
  });

// the list with its overlay children, as in app/routes.tsx
const renderTree = (route: string, handlers: Record<string, unknown> = {}, role: 'EMPLOYEE' | 'MANAGER' | 'ADMIN' = 'EMPLOYEE') =>
  renderWithProviders(<div />, {
    role,
    route,
    path: '/',
    routes: [{ path: '/requests', element: <RequestsPage />, children: routes }],
    api: { 'GET /requests': () => pageOf([draft, approved]), 'GET /requests/:id': () => draft, ...lovs, ...handlers } as never,
  });

const choose = async (user: ReturnType<typeof renderTree>['user'], name: string, option: string) => {
  const dialog = screen.getByRole('dialog');
  await waitFor(() => expect(within(dialog).getByRole('combobox', { name })).not.toHaveAttribute('aria-disabled'));
  await user.click(within(dialog).getByRole('combobox', { name }));
  await user.click(await screen.findByRole('option', { name: option }));
};

describe('RequestsPage', () => {
  it('lists the requests with status badges, sorted by request id descending on the server', async () => {
    const { api } = renderPage('/requests');
    expect(await screen.findByRole('cell', { name: 'Neena Yang' })).toBeInTheDocument();
    expect(screen.getByText('Draft').closest('[data-status]')).toHaveAttribute('data-status', 'Draft');
    expect(screen.getByText('Approved').closest('[data-status]')).toHaveAttribute('data-status', 'Approved');
    const query = api.calls('GET /requests')[0].query;
    expect(query.getAll('sort')).toEqual(['requestId,desc']);
    expect(query.get('page')).toBe('0');
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
  });

  it('opens the request form from a row', async () => {
    const { user } = renderTree('/requests');
    await user.click(await screen.findByRole('cell', { name: 'Neena Yang' }));
    expect(await screen.findByRole('dialog', { name: 'Request Form' })).toBeInTheDocument();
  });
});

describe('RequestFormPage', () => {
  it('validates the required fields and does not call the backend', async () => {
    const { user, api } = renderTree('/requests/new');
    await user.click(await screen.findByRole('button', { name: 'Submit Request' }));
    expect(await screen.findByText('Employee must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Reason must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Start Date must have some value.')).toBeInTheDocument();
    expect(screen.getByText('End Date must have some value.')).toBeInTheDocument();
    expect(api.calls('POST /requests')).toHaveLength(0);
  });

  it('creates a draft with Save Only and submits with Submit Request; an end date before the start date is accepted', async () => {
    const { user, api } = renderTree('/requests/new', { 'POST /requests': () => draft });
    await screen.findByRole('dialog', { name: 'Request Form' });
    await choose(user, 'Employee', 'Lex Garcia');
    await choose(user, 'Reason', 'Vacation');
    await user.type(within(screen.getByRole('dialog')).getByLabelText(/Start Date/), '2024-03-06');
    await user.type(within(screen.getByRole('dialog')).getByLabelText(/End Date/), '2024-03-04');
    await user.click(screen.getByRole('button', { name: 'Save Only' }));
    await waitFor(() => expect(api.calls('POST /requests')).toHaveLength(1));
    const call = api.calls('POST /requests')[0];
    expect(call.query.get('submit')).toBe('false');
    expect(call.body).toEqual({ employeeId: 102, reason: 'Vacation', startDate: '2024-03-06', endDate: '2024-03-04' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('submits an existing draft with its row version', async () => {
    const { user, api } = renderTree('/requests/7', { 'PUT /requests/:id': () => ({ ...draft, status: 'Submitted' }) });
    await screen.findByRole('dialog', { name: 'Request Form' });
    await waitFor(() => expect(within(screen.getByRole('dialog')).getByLabelText(/Start Date/)).toHaveValue('2024-03-04'));
    await user.click(screen.getByRole('button', { name: 'Submit Request' }));
    await waitFor(() => expect(api.calls('PUT /requests/:id')).toHaveLength(1));
    const call = api.calls('PUT /requests/:id')[0];
    expect(call.path).toBe('/requests/7');
    expect(call.query.get('submit')).toBe('true');
    expect(call.body).toMatchObject({ employeeId: 101, reason: 'Vacation', rowVersion: 'v1' });
  });

  it('offers only Delete once the request left Draft and deletes with the row version', async () => {
    const { user, api } = renderTree('/requests/8', { 'GET /requests/:id': () => approved, 'DELETE /requests/:id': () => undefined });
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save Only' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit Request' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const confirm = await screen.findByRole('dialog', { name: /delete|confirm/i });
    await user.click(within(confirm).getByRole('button', { name: /delete|ok|yes/i }));
    await waitFor(() => expect(api.calls('DELETE /requests/:id')).toHaveLength(1));
    expect(api.calls('DELETE /requests/:id')[0].query.get('rowVersion')).toBe('v2');
  });

  it('shows server errors', async () => {
    const { user } = renderTree('/requests/7', {
      'PUT /requests/:id': () => apiError(409, 'The request was changed by another user.'),
    });
    await screen.findByRole('dialog', { name: 'Request Form' });
    await waitFor(() => expect(within(screen.getByRole('dialog')).getByLabelText(/Start Date/)).toHaveValue('2024-03-04'));
    await user.click(screen.getByRole('button', { name: 'Save Only' }));
    expect(await screen.findByText('The request was changed by another user.')).toBeInTheDocument();
  });

  it('reports a request that does not exist', async () => {
    renderTree('/requests/99', { 'GET /requests/:id': () => apiError(404, 'Not found') });
    expect(await screen.findByText('The request does not exist.')).toBeInTheDocument();
  });
});
