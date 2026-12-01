import { Route, Routes } from '@angular/router';
import { requireRole } from './core/session-policy';
import { Role } from './core/services/api.service';

type Crumb = { label: string; path?: string };
const page = (path: string, breadcrumb: string, loadComponent: Route['loadComponent'], parent?: Crumb, role?: Role): Route =>
  ({ path, loadComponent, data: { breadcrumb: parent ? [parent, { label: breadcrumb }] : [{ label: breadcrumb }], role },
     canActivate: role ? [requireRole] : [] });

const employees = { label: 'Employees', path: '/employees' };
const requests = { label: 'Requests', path: '/requests' };
const departments = { label: 'Departments', path: '/departments' };
const locations = { label: 'Locations', path: '/locations' };
const jobs = { label: 'Job Titles', path: '/jobs' };

// APEX: f101 Global Page, Breadcrumb and Navigation Menu,
// export/f101/readable/application/pages/p00000.yaml:3,
// export/f101/readable/application/shared_components/breadcrumbs.yaml:2 and lists.yaml:2.
// ASSUMPTION: A1, A2, A7. f101 public reads and contract-protected writes.
export const routes: Routes = [
  page('', 'Home', () => import('./pages/home').then(m => m.Home)),
  page('login', 'Login Page', () => import('./pages/login').then(m => m.LoginPage)),
  page('employees', 'Employees', () => import('./pages/employees').then(m => m.Employees)),
  page('employees/new', 'Employee Form', () => import('./pages/employee-form').then(m => m.EmployeeForm), employees, 'EMPLOYEE'),
  page('employees/hierarchy', 'Hierarchy', () => import('./pages/hierarchy').then(m => m.Hierarchy), employees),
  page('employees/quick-edit', 'Quick Edit', () => import('./pages/quick-edit').then(m => m.QuickEdit), employees),
  page('employees/:id/edit', 'Employee Form', () => import('./pages/employee-form').then(m => m.EmployeeForm), employees, 'EMPLOYEE'),
  page('employees/:id', 'Employee Details', () => import('./pages/employee-details').then(m => m.EmployeeDetails)),
  page('drill-down', 'Employee Drill Down', () => import('./pages/drill-down').then(m => m.DrillDown), { label: 'Home', path: '/' }),
  page('departments', 'Departments', () => import('./pages/departments').then(m => m.Departments)),
  page('departments/new', 'Department Form', () => import('./pages/department-form').then(m => m.DepartmentForm), departments, 'EMPLOYEE'),
  page('departments/:id/edit', 'Department Form', () => import('./pages/department-form').then(m => m.DepartmentForm), departments, 'EMPLOYEE'),
  page('locations', 'Locations', () => import('./pages/locations').then(m => m.Locations), departments),
  page('locations/new', 'Location Form', () => import('./pages/location-form').then(m => m.LocationForm), locations, 'EMPLOYEE'),
  page('locations/:id/edit', 'Location Form', () => import('./pages/location-form').then(m => m.LocationForm), locations, 'EMPLOYEE'),
  page('jobs', 'Job Titles', () => import('./pages/jobs').then(m => m.Jobs)),
  page('jobs/charts', 'Charts', () => import('./pages/charts').then(m => m.Charts), jobs),
  page('requests', 'Requests', () => import('./pages/requests').then(m => m.Requests)),
  page('requests/new', 'Request Form', () => import('./pages/request-form').then(m => m.RequestForm), requests, 'EMPLOYEE'),
  page('requests/calendar', 'Calendar', () => import('./pages/calendar').then(m => m.Calendar), requests),
  page('requests/:id', 'Request Form', () => import('./pages/request-form').then(m => m.RequestForm), requests),
  page('tasks', 'Tasks', () => import('./pages/tasks').then(m => m.Tasks), requests, 'EMPLOYEE'),
  page('tasks/:id', 'Task Details', () => import('./pages/task-details').then(m => m.TaskDetails), { label: 'Tasks', path: '/tasks' }, 'EMPLOYEE'),
  page('workflows', 'Workflows', () => import('./pages/workflows').then(m => m.Workflows), requests, 'ADMIN'),
  page('workflows/:id', 'Workflow Form', () => import('./pages/workflow-form').then(m => m.WorkflowForm), { label: 'Workflows', path: '/workflows' }, 'ADMIN'),
  { path: '**', redirectTo: '' },
];
