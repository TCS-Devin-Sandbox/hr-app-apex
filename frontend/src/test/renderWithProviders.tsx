import type { ReactElement } from 'react';
import { RouterProvider, createMemoryRouter, type RouteObject } from 'react-router-dom';
import { render, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { tokenStorage } from '../api/tokenStorage';
import type { Role } from '../api/types';
import { AppProviders } from '../app/AppProviders';
import { createQueryClient } from '../app/queryClient';
import { meFor } from './fixtures';
import { mockApi, type MockApi, type MockHandler } from './mockApi';

export interface RenderOptions {
  /** signed-in role; `null` = anonymous. Default EMPLOYEE */
  role?: Role | null;
  /** initial URL; default '/' */
  route?: string;
  /** route pattern the element is mounted at (for `useParams`); default: any path */
  path?: string;
  /** extra routes, e.g. the overlay children of a list page or a navigation target */
  routes?: RouteObject[];
  /** handlers of `mockApi`; `GET /me` is answered for the role automatically */
  api?: Record<string, MockHandler>;
}

export interface RenderWithProvidersResult extends RenderResult {
  user: UserEvent;
  api: MockApi;
  router: ReturnType<typeof createMemoryRouter>;
}

function renderRouter(routes: RouteObject[], options: RenderOptions): RenderWithProvidersResult {
  const { role = 'EMPLOYEE', route = '/', api: handlers = {} } = options;
  const api = mockApi({
    'GET /me': () => (role ? meFor(role) : undefined),
    ...handlers,
  });
  if (role) tokenStorage.set('test-token');
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: false } });
  const router = createMemoryRouter(routes, { initialEntries: [route] });
  const result = render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { ...result, user: userEvent.setup(), api, router };
}

/**
 * Renders a page or component with every provider of the application (theme, react-query,
 * notifications, auth, router) and a mocked backend. The session is restored asynchronously,
 * so query with `await screen.findBy...` first.
 */
export function renderWithProviders(ui: ReactElement, options: RenderOptions = {}): RenderWithProvidersResult {
  const { path = '*', routes = [] } = options;
  return renderRouter([{ path, element: ui }, ...routes], options);
}

/** Renders a route table (e.g. `appRoutes`) instead of a single element. */
export function renderRoutes(routes: RouteObject[], options: RenderOptions = {}): RenderWithProvidersResult {
  return renderRouter(routes, options);
}
