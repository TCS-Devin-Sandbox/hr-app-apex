import type { Page, Role } from '../api/types';
import type { Me, NavItem } from '../auth/AuthContext';
import type { PermissionKey } from '../auth/permissions';
import { roleIncludes } from '../auth/roles';

const item = (id: string, label: string, icon: string, path: string, apexPage: number, requiredRole: Role, children: NavItem[] = [], activePaths: string[] = [path]): NavItem => ({
  id,
  label,
  icon,
  path,
  apexPage,
  activePaths,
  requiredRole,
  children,
});

/** The menu of the backend's NavigationService (lists.yaml of f101). */
const MENU: NavItem[] = [
  item('home', 'Home', 'fa-home', '/', 1, 'EMPLOYEE'),
  item('employees', 'Employees', 'fa-users', '/employees', 2, 'EMPLOYEE', [
    item('hierarchy', 'Hierarchy', 'fa-tree-org', '/employees/hierarchy', 4, 'EMPLOYEE'),
    item('quick-edit', 'Quick Edit', 'fa-user-wrench', '/employees/quick-edit', 22, 'EMPLOYEE'),
  ], ['/employees', '/employees/new', '/employees/:id/edit']),
  item('departments', 'Departments', 'fa-building-o', '/departments', 6, 'EMPLOYEE', [
    item('locations', 'Locations', 'fa-map-marker-o', '/locations', 11, 'EMPLOYEE'),
  ]),
  item('jobs', 'Job Titles', 'fa-suitcase', '/jobs', 8, 'EMPLOYEE', [item('charts', 'Charts', 'fa-combo-chart', '/jobs/charts', 9, 'EMPLOYEE')]),
  item('requests', 'Requests', 'fa-clipboard-list', '/requests', 15, 'EMPLOYEE', [
    item('calendar', 'Calendar', 'fa-calendar-user', '/requests/calendar', 17, 'EMPLOYEE'),
    item('tasks', 'Tasks', 'fa-tasks', '/tasks', 21, 'MANAGER'),
    item('workflows', 'Workflows', 'fa-workflow', '/workflows', 18, 'ADMIN'),
  ], ['/requests', '/requests/new', '/requests/:id']),
];

/** Permission key -> lowest role (backend NavigationService, DISCOVERY 5.3). */
const PERMISSIONS: Record<PermissionKey, Role> = {
  'dashboard.view': 'EMPLOYEE',
  'employees.view': 'EMPLOYEE',
  'employees.edit': 'EMPLOYEE',
  'departments.view': 'EMPLOYEE',
  'departments.edit': 'EMPLOYEE',
  'locations.view': 'EMPLOYEE',
  'locations.edit': 'EMPLOYEE',
  'jobs.view': 'EMPLOYEE',
  'requests.view': 'EMPLOYEE',
  'requests.edit': 'EMPLOYEE',
  'calendar.view': 'EMPLOYEE',
  'tasks.page': 'EMPLOYEE',
  'tasks.menu': 'MANAGER',
  'tasks.view': 'MANAGER',
  'tasks.act': 'MANAGER',
  'tasks.delegateOwn': 'MANAGER',
  'tasks.delegateAny': 'ADMIN',
  'tasks.administer': 'ADMIN',
  'workflows.menu': 'ADMIN',
  'workflows.view': 'ADMIN',
  'workflows.administer': 'ADMIN',
};

const USERS: Record<Role, { userId: number; username: string }> = {
  ADMIN: { userId: 1, username: 'HR_ADMIN' },
  MANAGER: { userId: 2, username: 'ALICE' },
  EMPLOYEE: { userId: 4, username: 'EMPLOYEE' },
};

function filterMenu(items: NavItem[], role: Role): NavItem[] {
  return items.filter((i) => roleIncludes(role, i.requiredRole)).map((i) => ({ ...i, children: filterMenu(i.children, role) }));
}

/** The `GET /api/me` answer of the backend for a seed user of the role. */
export function meFor(role: Role): Me {
  const roles = (['ADMIN', 'MANAGER', 'EMPLOYEE'] as Role[]).filter((r) => roleIncludes(role, r));
  const permissions = Object.fromEntries(Object.entries(PERMISSIONS).map(([key, required]) => [key, roleIncludes(role, required)]));
  return { ...USERS[role], role, roles, navigation: filterMenu(MENU, role), permissions };
}

/** Page envelope of a list endpoint. */
export function pageOf<T>(content: T[], overrides: Partial<Page<T>> = {}): Page<T> {
  const size = overrides.size ?? 20;
  const totalElements = overrides.totalElements ?? content.length;
  return { content, page: 0, size, totalElements, totalPages: Math.ceil(totalElements / size), sort: [], ...overrides };
}
