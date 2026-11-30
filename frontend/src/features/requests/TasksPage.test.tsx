import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Role } from '../../api';
import { apiError, pageOf, renderWithProviders } from '../../test';
import type { Task, TaskDetail } from './api';
import TaskDetailsPage from './TaskDetailsPage';
import TasksPage from './TasksPage';

const open: Task = {
  taskId: 11, subject: 'Leave request of Neena Yang', taskDefName: 'Leave Approval', taskType: 'APPROVAL', initiator: 'NYANG', actualOwner: null as never,
  priority: 1, priorityLabel: 'Urgent', state: 'UNASSIGNED', completed: false, createdOn: '2024-03-01T10:00:00', requestId: 7,
  allowedOperations: ['CLAIM', 'APPROVE', 'REJECT', 'COMMENT'],
};
const done: Task = { ...open, taskId: 12, subject: 'Leave request of Lex Garcia', state: 'COMPLETED', outcome: 'APPROVED', completed: true, actualOwner: 'SKING', priority: 3, priorityLabel: 'Medium', allowedOperations: [] };
const assigned: Task = { ...open, state: 'ASSIGNED', actualOwner: 'SKING', allowedOperations: ['RELEASE', 'APPROVE', 'REJECT', 'DELEGATE', 'SET_PRIORITY', 'SET_DUE_DATE', 'CANCEL', 'COMMENT'] };
const detail = (task: Task): TaskDetail => ({ task, parameters: [{ staticId: 'REQUEST_ID', label: 'Request Id', value: '7' }] });

const base = {
  'GET /tasks': () => pageOf([open, done]),
  'GET /lovs/:name': () => [{ value: 1, label: 'Urgent' }, { value: 3, label: 'Medium' }],
  'GET /tasks/:id': () => detail(assigned),
  'GET /tasks/:id/comments': () => [{ commentId: 1, text: 'Please check the dates', createdBy: 'SKING', createdOn: '2024-03-02T09:00:00' }],
  'GET /tasks/:id/history': () => [{ historyId: 1, eventType: 'CREATE', eventCreator: 'NYANG', displayMsg: 'Task created', eventTimestamp: '2024-03-01T10:00:00' }],
  'GET /tasks/:id/delegates': () => [{ value: 'NKOCHHAR', display: 'Neena Kochhar' }],
};

const renderTree = (route: string, role: Role, handlers: Record<string, unknown> = {}) =>
  renderWithProviders(<div />, {
    role,
    route,
    path: '/',
    routes: [{ path: '/tasks', element: <TasksPage />, children: [{ path: ':id', element: <TaskDetailsPage /> }] }],
    api: { ...base, ...handlers } as never,
  });

describe('TasksPage', () => {
  it('lists the tasks with state / outcome badges and uses the default sort of the endpoint', async () => {
    const { api } = renderTree('/tasks', 'MANAGER');
    expect(await screen.findByRole('link', { name: 'Leave request of Neena Yang' })).toHaveAttribute('href', '/tasks/11');
    expect(screen.getByText('Unassigned').closest('[data-status]')).toHaveAttribute('data-status', 'UNASSIGNED');
    expect(screen.getAllByText('Approved')[0].closest('[data-status]')).toHaveAttribute('data-status', 'APPROVED');
    expect(api.calls('GET /tasks')[0].query.getAll('sort')).toEqual([]);
    // Claim only while unassigned; Approve / Reject for every approval task
    expect(screen.getAllByRole('button', { name: /^Claim task/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /^Approve task/ })).toHaveLength(2);
  });

  it('sorts by create date and sends the Due range to the server', async () => {
    const { user, api } = renderTree('/tasks', 'MANAGER');
    await screen.findByRole('link', { name: 'Leave request of Neena Yang' });
    await user.click(screen.getByRole('combobox', { name: 'Sort by' }));
    await user.click(screen.getByRole('option', { name: 'Create Date' }));
    await waitFor(() => expect(api.calls('GET /tasks').at(-1)!.query.getAll('sort')).toEqual(['createdOn,desc']));
    await user.click(screen.getByRole('combobox', { name: 'Due' }));
    await user.click(screen.getByRole('option', { name: 'Overdue' }));
    await waitFor(() => expect(api.calls('GET /tasks').at(-1)!.query.get('dueTo')).toMatch(/^\d{4}-\d{2}-\d{2}T/));
    expect(api.calls('GET /tasks').at(-1)!.query.get('dueFrom')).toBeNull();
  });

  it('approves from the list and reloads it', async () => {
    const { user, api } = renderTree('/tasks', 'MANAGER', { 'POST /tasks/:id/approve': () => ({ message: 'Task approved', task: done }) });
    await user.click(await screen.findByRole('button', { name: 'Approve task 11' }));
    expect(await screen.findByText('Task approved')).toBeInTheDocument();
    expect(api.calls('POST /tasks/:id/approve')[0].path).toBe('/tasks/11/approve');
    await waitFor(() => expect(api.calls('GET /tasks').length).toBeGreaterThan(1));
  });

  it('shows the error of an action the task state does not allow', async () => {
    const { user } = renderTree('/tasks', 'MANAGER', { 'POST /tasks/:id/reject': () => apiError(409, 'The task is already completed.') });
    await user.click(await screen.findByRole('button', { name: 'Reject task 12' }));
    expect(await screen.findByText('The task is already completed.')).toBeInTheDocument();
  });

  it('hides the actions and the detail links from an employee', async () => {
    renderTree('/tasks', 'EMPLOYEE');
    expect(await screen.findByText('Leave request of Neena Yang')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Leave request of Neena Yang' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Approve task/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument();
  });
});

describe('TaskDetailsPage', () => {
  it('shows overview, details, comments and history and only the allowed buttons', async () => {
    renderTree('/tasks/11', 'MANAGER', { 'GET /tasks/:id': () => detail(open) });
    const drawer = await screen.findByRole('dialog', { name: 'Task Details' });
    expect(await within(drawer).findByRole('heading', { name: 'Leave request of Neena Yang' })).toBeInTheDocument();
    expect(within(drawer).getByText('Request Id')).toBeInTheDocument();
    expect(await within(drawer).findByText('Please check the dates')).toBeInTheDocument();
    expect(await within(drawer).findByText('Task created')).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Claim Task' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Reject' })).toBeInTheDocument();
    expect(within(drawer).queryByRole('button', { name: 'Release' })).not.toBeInTheDocument();
    expect(within(drawer).queryByRole('button', { name: 'Delegate' })).not.toBeInTheDocument();
  });

  it('claims without closing the drawer', async () => {
    let claimed = false;
    const { user, api } = renderTree('/tasks/11', 'MANAGER', {
      'GET /tasks/:id': () => detail(claimed ? assigned : open),
      'POST /tasks/:id/claim': () => {
        claimed = true;
        return { message: null, task: assigned };
      },
    });
    await user.click(await screen.findByRole('button', { name: 'Claim Task' }));
    expect(await screen.findByRole('button', { name: 'Release' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Claim Task' })).not.toBeInTheDocument();
    expect(api.calls('POST /tasks/:id/claim')).toHaveLength(1);
    expect(screen.getByRole('dialog', { name: 'Task Details' })).toBeInTheDocument();
  });

  it('rejects, shows the message of the backend and closes the drawer', async () => {
    const { user, api, router } = renderTree('/tasks/11?page=1', 'MANAGER', { 'POST /tasks/:id/reject': () => ({ message: 'Task rejected', task: done }) });
    await user.click(await screen.findByRole('button', { name: 'Reject' }));
    expect(await screen.findByText('Task rejected')).toBeInTheDocument();
    expect(api.calls('POST /tasks/:id/reject')[0].path).toBe('/tasks/11/reject');
    await waitFor(() => expect(router.state.location.pathname).toBe('/tasks'));
    expect(router.state.location.search).toBe('?page=1');
  });

  it('adds a comment; an empty comment is ignored and 2000 characters are the maximum', async () => {
    const { user, api } = renderTree('/tasks/11', 'MANAGER', { 'POST /tasks/:id/comments': () => ({ commentId: 2, text: 'ok' }) });
    const add = await screen.findByRole('button', { name: 'Add Comment' });
    await user.click(add);
    expect(api.calls('POST /tasks/:id/comments')).toHaveLength(0);
    const field = screen.getByLabelText('Comment');
    await user.click(field);
    await user.paste('x'.repeat(2001));
    await user.click(add);
    expect(await screen.findByText('Comment must be at most 2000 characters.')).toBeInTheDocument();
    await user.clear(field);
    await user.type(field, 'Looks fine');
    await user.click(add);
    await waitFor(() => expect(api.calls('POST /tasks/:id/comments')).toHaveLength(1));
    expect(api.calls('POST /tasks/:id/comments')[0].body).toEqual({ text: 'Looks fine' });
    await waitFor(() => expect(field).toHaveValue(''));
  });

  it('delegates to a potential owner', async () => {
    const { user, api } = renderTree('/tasks/11', 'MANAGER', { 'POST /tasks/:id/delegate': () => ({ message: 'Task delegated to NKOCHHAR', task: assigned }) });
    await user.click(await screen.findByRole('button', { name: 'Delegate' }));
    const popup = await screen.findByRole('dialog', { name: 'Delegate' });
    await user.click(within(popup).getByRole('button', { name: 'Delegate' }));
    expect(await within(popup).findByText('New Owner must have some value.')).toBeInTheDocument();
    await waitFor(() => expect(within(popup).getByRole('combobox', { name: 'New Owner' })).not.toHaveAttribute('aria-disabled'));
    await user.click(within(popup).getByRole('combobox', { name: 'New Owner' }));
    await user.click(await screen.findByRole('option', { name: 'Neena Kochhar' }));
    await user.click(within(popup).getByRole('button', { name: 'Delegate' }));
    await waitFor(() => expect(api.calls('POST /tasks/:id/delegate')).toHaveLength(1));
    expect(api.calls('POST /tasks/:id/delegate')[0].body).toEqual({ newOwner: 'NKOCHHAR' });
    expect(await screen.findByText('Task delegated to NKOCHHAR')).toBeInTheDocument();
  });

  it('cancels the task after a confirmation', async () => {
    const { user, api } = renderTree('/tasks/11', 'ADMIN', { 'POST /tasks/:id/cancel': () => ({ message: 'Task canceled', task: done }) });
    await user.click(await screen.findByRole('button', { name: 'Cancel Task' }));
    const confirm = await screen.findByRole('dialog', { name: 'Cancel Task' });
    expect(within(confirm).getByText(/Do you really want to cancel this task/)).toBeInTheDocument();
    await user.click(within(confirm).getByRole('button', { name: 'Cancel Task' }));
    await waitFor(() => expect(api.calls('POST /tasks/:id/cancel')).toHaveLength(1));
    expect(await screen.findByText('Task canceled')).toBeInTheDocument();
  });

  it('reports a task that does not exist', async () => {
    renderTree('/tasks/99', 'MANAGER', { 'GET /tasks/:id': () => apiError(404, 'Not found') });
    expect(await screen.findByText('The task does not exist.')).toBeInTheDocument();
  });
});
