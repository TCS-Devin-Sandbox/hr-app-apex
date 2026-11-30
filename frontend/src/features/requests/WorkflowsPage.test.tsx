import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { apiError, pageOf, renderWithProviders } from '../../test';
import type { Workflow, WorkflowDetail } from './api';
import WorkflowFormPage from './WorkflowFormPage';
import WorkflowsPage from './WorkflowsPage';

const active: Workflow = {
  workflowId: 31, title: 'Leave request 7', workflowDefName: 'Request Approval', initiator: 'NYANG', state: 'ACTIVE', requestId: 7,
  createdOn: '2024-03-01T10:00:00', lastUpdatedOn: '2024-03-02T10:00:00', allowedOperations: ['SUSPEND', 'TERMINATE', 'UPDATE_VARIABLE'],
};
const faulted: Workflow = { ...active, workflowId: 32, title: 'Leave request 8', state: 'FAULTED', requestId: 8, allowedOperations: ['RETRY', 'TERMINATE'] };
const detail = (workflow: Workflow): WorkflowDetail => ({
  workflow,
  activities: [
    { activityId: 1, name: 'Compute Days', state: 'COMPLETED', startTime: '2024-03-01T10:00:00', endTime: '2024-03-01T10:00:01', retryCount: 0 },
    { activityId: 2, name: 'Approve Request', state: 'WAITING', startTime: '2024-03-01T10:00:02', retryCount: 2, errorMessage: 'No approver found' },
  ],
  variables: [{ staticId: 'TASK_OUTCOME', label: 'Task Outcome', value: 'PENDING' }],
  parameters: [{ staticId: 'REQUEST_ID', label: 'Request Id', value: '7' }],
  history: [{ auditId: 1, createdBy: 'NYANG', createdOn: '2024-03-01T10:00:00', displayMsg: 'Workflow started' }],
});

const base = {
  'GET /workflows': () => pageOf([active, faulted]),
  'GET /lovs/:name': () => [{ value: 'ACTIVE', label: 'Active' }],
  'GET /workflows/:id': () => detail(active),
  'GET /workflows/:id/activities/:activityId/audit': () => [{ auditId: 5, createdBy: 'SKING', createdOn: '2024-03-01T10:00:00', displayMsg: 'Activity waiting for approval' }],
};

const renderTree = (route: string, handlers: Record<string, unknown> = {}) =>
  renderWithProviders(<div />, {
    role: 'ADMIN',
    route,
    path: '/',
    routes: [{ path: '/workflows', element: <WorkflowsPage />, children: [{ path: ':id', element: <WorkflowFormPage /> }] }],
    api: { ...base, ...handlers } as never,
  });

describe('WorkflowsPage', () => {
  it('lists the instances with state badges, sorted by last update, and re-sorts by create date', async () => {
    const { user, api } = renderTree('/workflows');
    expect(await screen.findByRole('link', { name: 'Leave request 7' })).toHaveAttribute('href', '/workflows/31');
    expect(screen.getByText('Active').closest('[data-status]')).toHaveAttribute('data-status', 'ACTIVE');
    expect(screen.getByText('Faulted').closest('[data-status]')).toHaveAttribute('data-status', 'FAULTED');
    expect(api.calls('GET /workflows')[0].query.getAll('sort')).toEqual(['lastUpdatedOn,desc']);
    await user.click(screen.getByRole('combobox', { name: 'Sort By' }));
    await user.click(screen.getByRole('option', { name: 'Create Date' }));
    await waitFor(() => expect(api.calls('GET /workflows').at(-1)!.query.getAll('sort')).toEqual(['createdOn,desc']));
    await user.click(screen.getByRole('combobox', { name: 'Initiated' }));
    await user.click(screen.getByRole('option', { name: 'Older than 30 days' }));
    await waitFor(() => expect(api.calls('GET /workflows').at(-1)!.query.get('createdTo')).toMatch(/^\d{4}-\d{2}-\d{2}T/));
  });
});

describe('WorkflowFormPage', () => {
  it('shows subject, activities, variables, parameters and history with the allowed actions', async () => {
    renderTree('/workflows/31');
    const drawer = await screen.findByRole('dialog', { name: 'Workflow Details' });
    expect(await within(drawer).findByRole('heading', { name: 'Leave request 7' })).toBeInTheDocument();
    expect(within(drawer).getByText('No approver found')).toBeInTheDocument();
    expect(within(drawer).getByText(/2 retries/)).toBeInTheDocument();
    expect(within(drawer).getByText('PENDING')).toBeInTheDocument();
    expect(within(drawer).getByText('Workflow started')).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Suspend' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Terminate' })).toBeInTheDocument();
    expect(within(drawer).queryByRole('button', { name: 'Resume' })).not.toBeInTheDocument();
    expect(within(drawer).queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('opens the audit of an activity', async () => {
    const { user, api } = renderTree('/workflows/31');
    await user.click(await screen.findByRole('button', { name: 'Approve Request' }));
    const popup = await screen.findByRole('dialog', { name: 'Activity Audit' });
    expect(await within(popup).findByText('Activity waiting for approval')).toBeInTheDocument();
    expect(api.calls('GET /workflows/:id/activities/:activityId/audit')[0].path).toBe('/workflows/31/activities/2/audit');
  });

  it('suspends, shows the message and closes the drawer', async () => {
    const { user, api, router } = renderTree('/workflows/31', { 'POST /workflows/:id/suspend': () => ({ message: 'Workflow suspended', workflow: active }) });
    await user.click(await screen.findByRole('button', { name: 'Suspend' }));
    expect(await screen.findByText('Workflow suspended')).toBeInTheDocument();
    expect(api.calls('POST /workflows/:id/suspend')[0].path).toBe('/workflows/31/suspend');
    await waitFor(() => expect(router.state.location.pathname).toBe('/workflows'));
  });

  it('offers Retry for a faulted instance and shows the error of the backend', async () => {
    const { user } = renderTree('/workflows/32', {
      'GET /workflows/:id': () => detail(faulted),
      'POST /workflows/:id/retry': () => apiError(409, 'The workflow cannot be retried.'),
    });
    await user.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('The workflow cannot be retried.')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Workflow Details' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Task Outcome' })).not.toBeInTheDocument();
  });

  it('updates a variable only when the value changed and keeps the drawer open', async () => {
    const { user, api } = renderTree('/workflows/31', { 'PUT /workflows/:id/variables/:staticId': () => ({ staticId: 'TASK_OUTCOME', value: 'APPROVED' }) });
    await user.click(await screen.findByRole('button', { name: 'Edit Task Outcome' }));
    const popup = await screen.findByRole('dialog', { name: 'Edit Variable' });
    const apply = within(popup).getByRole('button', { name: 'Apply Changes' });
    expect(apply).toBeDisabled();
    const field = within(popup).getByLabelText('New Value');
    expect(field).toHaveValue('PENDING');
    await user.clear(field);
    await user.type(field, ' APPROVED ');
    expect(apply).toBeEnabled();
    await user.click(apply);
    await waitFor(() => expect(api.calls('PUT /workflows/:id/variables/:staticId')).toHaveLength(1));
    const call = api.calls('PUT /workflows/:id/variables/:staticId')[0];
    expect(call.path).toBe('/workflows/31/variables/TASK_OUTCOME');
    expect(call.body).toEqual({ value: 'APPROVED' });
    expect(await screen.findByText('Variable updated')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Workflow Details' })).toBeInTheDocument();
  });

  it('reports a workflow that does not exist', async () => {
    renderTree('/workflows/99', { 'GET /workflows/:id': () => apiError(404, 'Not found') });
    expect(await screen.findByText('The workflow does not exist.')).toBeInTheDocument();
  });
});
