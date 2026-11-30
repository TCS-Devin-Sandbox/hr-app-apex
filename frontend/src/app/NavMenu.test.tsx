import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Role } from '../api/types';
import { renderRoutes } from '../test';
import { appRoutes } from './routes';

const COMMON = ['Home', 'Employees', 'Hierarchy', 'Quick Edit', 'Departments', 'Locations', 'Job Titles', 'Charts', 'Requests', 'Calendar'];

async function menuLabels(role: Role, route = '/') {
  renderRoutes(appRoutes, { role, route });
  const nav = await screen.findByRole('navigation', { name: 'Navigation Menu' });
  await within(nav).findByRole('link', { name: 'Home' });
  return within(nav)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('navigation menu by role (lists.yaml, DISCOVERY 5.3)', () => {
  it('EMPLOYEE: no Tasks, no Workflows', async () => {
    expect(await menuLabels('EMPLOYEE')).toEqual(COMMON);
  });

  it('MANAGER: Tasks, no Workflows', async () => {
    expect(await menuLabels('MANAGER')).toEqual([...COMMON, 'Tasks']);
  });

  it('ADMIN: Tasks and Workflows', async () => {
    expect(await menuLabels('ADMIN')).toEqual([...COMMON, 'Tasks', 'Workflows']);
  });

  it('marks the entry of the current page, also for its overlay routes', async () => {
    renderRoutes(appRoutes, { role: 'EMPLOYEE', route: '/employees/100/edit' });
    // the open Employee Form drawer is modal: the menu behind it is hidden from the accessibility tree
    const nav = await screen.findByRole('navigation', { name: 'Navigation Menu', hidden: true });
    expect(await within(nav).findByRole('link', { name: 'Employees', hidden: true })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Hierarchy', hidden: true })).not.toHaveAttribute('aria-current');
  });

  it('does not mark Requests on /requests/calendar', async () => {
    renderRoutes(appRoutes, { role: 'EMPLOYEE', route: '/requests/calendar' });
    const nav = await screen.findByRole('navigation', { name: 'Navigation Menu' });
    expect(await within(nav).findByRole('link', { name: 'Calendar' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Requests' })).not.toHaveAttribute('aria-current');
  });
});

describe('breadcrumbs (breadcrumbs.yaml)', () => {
  it.each([
    ['/', ['Home']],
    ['/employees', ['Employees']],
    ['/employees/hierarchy', ['Employees', 'Hierarchy']],
    ['/employees/quick-edit', ['Employees', 'Quick Edit']],
    ['/departments', ['Departments']],
    ['/locations', ['Departments', 'Locations']],
    ['/jobs', ['Job Titles']],
    ['/jobs/charts', ['Job Titles', 'Charts']],
    ['/requests', ['Requests']],
    ['/requests/new', ['Requests']],
    ['/requests/calendar', ['Requests', 'Calendar']],
    ['/tasks', ['Requests', 'Tasks']],
    ['/workflows', ['Requests', 'Workflows']],
  ])('%s -> %j', async (route, trail) => {
    renderRoutes(appRoutes, { role: 'ADMIN', route });
    // hidden: an overlay route (e.g. /requests/new) opens a modal that hides the page from the accessibility tree
    const breadcrumb = await screen.findByRole('navigation', { name: 'Breadcrumb', hidden: true });
    const entries = within(breadcrumb)
      .getAllByRole('listitem', { hidden: true })
      .filter((entry) => entry.getAttribute('aria-hidden') !== 'true')
      .map((entry) => entry.textContent);
    expect(entries).toEqual(trail);
  });
});
