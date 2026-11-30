import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { api } from '../api/client';
import { tokenStorage } from '../api/tokenStorage';
import { appRoutes } from '../app/routes';
import { apiError, renderRoutes, renderWithProviders } from '../test';
import { Can } from './guards';

describe('route guards', () => {
  it('redirects an anonymous user to the login page', async () => {
    const { router } = renderRoutes(appRoutes, { role: null, route: '/employees' });
    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
  });

  it('renders a protected page for a signed-in user and sends the token', async () => {
    const { api: backend } = renderRoutes(appRoutes, { role: 'EMPLOYEE', route: '/employees' });
    expect(await screen.findByRole('heading', { name: 'Employees' })).toBeInTheDocument();
    expect(backend.calls('GET /me')[0].headers.Authorization).toBe('Bearer test-token');
  });

  it('signs in, stores the token and returns to the page first requested', async () => {
    const { user, router, api: backend } = renderRoutes(appRoutes, {
      role: null,
      route: '/jobs',
      api: {
        'POST /auth/login': () => ({ token: 'jwt-1', tokenType: 'Bearer', expiresIn: 28800, user: {} }),
      },
    });
    await screen.findByRole('button', { name: 'Sign In' });
    backend.on('GET /me', () => ({ userId: 4, username: 'EMPLOYEE', role: 'EMPLOYEE', roles: ['EMPLOYEE'], navigation: [], permissions: {} }));
    await user.type(screen.getByLabelText('Username'), 'employee');
    await user.type(screen.getByLabelText('Password'), 'employee123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('heading', { name: 'Job Titles' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/jobs');
    expect(tokenStorage.get()).toBe('jwt-1');
    expect(backend.calls('POST /auth/login')[0].body).toEqual({ username: 'employee', password: 'employee123' });
    expect(backend.calls('POST /auth/login')[0].headers.Authorization).toBeUndefined();
  });

  it('validates the login form and shows the error of the server', async () => {
    const { user, api: backend } = renderRoutes(appRoutes, {
      role: null,
      route: '/login',
      api: { 'POST /auth/login': () => apiError(401, 'Invalid Login Credentials') },
    });
    await user.click(await screen.findByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('Username must have some value.')).toBeInTheDocument();
    expect(screen.getByText('Password must have some value.')).toBeInTheDocument();
    expect(backend.calls('POST /auth/login')).toHaveLength(0);

    await user.type(screen.getByLabelText('Username'), 'alice');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid Login Credentials');
    expect(tokenStorage.get()).toBeNull();
  });

  it('goes to the login page when the API answers 401', async () => {
    const { router } = renderRoutes(appRoutes, { role: 'MANAGER', route: '/employees', api: { 'GET /employees': () => apiError(401, 'Authentication required') } });
    await screen.findByRole('heading', { name: 'Employees' });
    await expect(api.get('/employees')).rejects.toMatchObject({ status: 401 });
    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
    expect(tokenStorage.get()).toBeNull();
    expect(screen.getByText('Your session has ended. Please sign in again.')).toBeInTheDocument();
  });

  it('signs out from the user menu', async () => {
    const { user, router } = renderRoutes(appRoutes, { role: 'ADMIN', route: '/' });
    await user.click(await screen.findByRole('button', { name: 'HR_ADMIN' }));
    await user.click(screen.getByRole('menuitem', { name: 'Sign Out' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(tokenStorage.get()).toBeNull();
  });

  it.each([
    ['EMPLOYEE', '/workflows', false],
    ['MANAGER', '/workflows', false],
    ['ADMIN', '/workflows', true],
    ['EMPLOYEE', '/tasks', true],
    ['EMPLOYEE', '/tasks/5', false],
    ['MANAGER', '/tasks/5', true],
  ] as const)('%s on %s: allowed = %s', async (role, route, allowed) => {
    renderRoutes(appRoutes, { role, route });
    if (allowed) {
      // the page of the route is rendered (its h1; a drawer hides it from the accessibility tree)
      expect(await screen.findByRole('heading', { level: 1, name: /^(Tasks|Workflows)$/, hidden: true })).toBeInTheDocument();
      expect(screen.queryByText('You are not authorized to view this page.')).not.toBeInTheDocument();
    } else {
      expect(await screen.findByText('You are not authorized to view this page.')).toBeInTheDocument();
    }
  });

  it('Can hides UI by permission', async () => {
    const ui = (
      <>
        <Can permission="tasks.act">
          <button>Approve</button>
        </Can>
        <Can permission="tasks.administer" fallback={<span>no admin</span>}>
          <button>Cancel Task</button>
        </Can>
      </>
    );
    renderWithProviders(ui, { role: 'MANAGER' });
    expect(await screen.findByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel Task' })).not.toBeInTheDocument();
    expect(screen.getByText('no admin')).toBeInTheDocument();
  });
});
