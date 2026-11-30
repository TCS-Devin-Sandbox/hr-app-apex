/**
 * Permission keys of `GET /api/me` (backend `NavigationService`, DISCOVERY 5.3).
 * The server sends key -> granted for the caller; the UI only hides what the API would refuse.
 */
export type PermissionKey =
  | 'dashboard.view'
  | 'employees.view'
  | 'employees.edit'
  | 'departments.view'
  | 'departments.edit'
  | 'locations.view'
  | 'locations.edit'
  | 'jobs.view'
  | 'requests.view'
  | 'requests.edit'
  | 'calendar.view'
  | 'tasks.page'
  | 'tasks.menu'
  | 'tasks.view'
  | 'tasks.act'
  | 'tasks.delegateOwn'
  | 'tasks.delegateAny'
  | 'tasks.administer'
  | 'workflows.menu'
  | 'workflows.view'
  | 'workflows.administer';
