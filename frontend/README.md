# HR App — frontend

React + TypeScript (Vite) client of the Spring Boot backend in `../backend`, replacing the pages of
APEX application 101 (see `../DISCOVERY.md`, section 12.5 for the page → route list).

Stack: Vite 6, React 18, TypeScript (strict), MUI 6, React Router 6 (data router), TanStack Query 5,
react-hook-form + zod, Vitest + React Testing Library. Recharts and Leaflet / react-leaflet are
installed for the dashboard pages.

## Run

Requires Node 20+ and the backend on `http://localhost:8080` (see `../backend/README.md`).

```bash
cd frontend
npm ci
npm run dev        # http://localhost:5173, /api is proxied to the backend
```

Sign in with a development user of the backend, e.g. `HR_ADMIN / admin123` (ADMIN),
`ALICE / manager123` (MANAGER), `EMPLOYEE / employee123` (EMPLOYEE).

| Script | Does |
| --- | --- |
| `npm run dev` | dev server with the `/api` proxy |
| `npm run lint` | ESLint, no warnings allowed |
| `npm run typecheck` | `tsc -b --noEmit` |
| `npm test` | Vitest, one run (`npm run test:watch` to watch; `npx vitest run src/features/hr` for one folder) |
| `npm run build` | type check + production build into `dist/` |
| `npm run gen:api` | regenerate `src/api/schema.d.ts` from `openapi/openapi.json` |

Environment (`.env.local`, see `.env.example`; nothing secret):

| Variable | Default | Meaning |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | base URL the browser calls |
| `VITE_BACKEND_URL` | `http://localhost:8080` | target of the `/api` proxy of `npm run dev` / `npm run preview` |

To refresh the API types after a backend change: start the backend,
`curl -s http://localhost:8080/v3/api-docs | python3 -m json.tool > openapi/openapi.json`, `npm run gen:api`.

## Layout

```
src/
  api/          client.ts (api, ApiError), types.ts (Schemas, Page, ListQuery ...), schema.d.ts (generated),
                lovs.ts (useLov), tokenStorage.ts
  auth/         AuthContext (useAuth), guards (RequireAuth, RequireRole, Can), LoginPage, permissions
  app/          routes.tsx (route table), AppShell, NavMenu, breadcrumbs, providers, theme
  components/   DataTable/, form/, PageHeader, StatusBadge, ConfirmDialog, Notifications (useNotify),
                LoadingState, ErrorState
  lib/          format.ts (dates, currency, numbers)
  test/         renderWithProviders, renderRoutes, mockApi, apiError, meFor, pageOf
  features/
    dashboard/  HomePage, DrillDownPage, ChartsPage, CalendarPage
    hr/         EmployeesPage, EmployeeFormPage, EmployeeDetailsPage, EmployeeHierarchyPage, QuickEditPage,
                DepartmentsPage, DepartmentFormPage, JobsPage, LocationsPage, LocationFormPage
    requests/   RequestsPage, RequestFormPage, TasksPage, TaskDetailsPage, WorkflowsPage, WorkflowFormPage
```

## Contributing (conventions for the feature slices)

**Ownership.** A slice changes only its own folder `src/features/<slice>/`. Everything else is shared;
do not edit it for a feature (if something shared is really missing, add a new file rather than change
an existing one, and say so in the PR). Do not add dependencies without need: `package.json` and
`package-lock.json` are shared.

**Pages.** Every route is registered in `src/app/routes.tsx` and points to
`src/features/<slice>/<Name>Page.tsx` (`export default`). The rest of a feature lives next to its page:

- `api.ts` — the endpoint functions and query keys of the slice,
- `<Name>Page.tsx`, further components, `schemas.ts` (zod),
- `<Name>Page.test.tsx` next to the file it tests.

**Overlay routes.** Form / detail pages that APEX opens as a modal dialog or drawer are child routes of
their list page (`/employees/:id/edit` under `/employees`, `/requests/:id` under `/requests`,
`/tasks/:id`, `/workflows/:id`, `/drill-down` under `/`, ...). The list page must render `<Outlet />`;
the child page renders a `FormDialog` or `FormDrawer` and closes with `navigate('..')` or back to the
list. The same component serves `new` and `:id` (`useParams().id` is undefined for `new`).

**Endpoints.** Call the backend only through `api` of `src/api`:

```ts
// src/features/hr/api.ts
import { api, type ListQuery, type Schemas } from '../../api';

export type Employee = Schemas['EmployeeDto'];
export const employeeKeys = { list: ['employees'] as const, one: (id: number) => ['employees', id] as const };
export const fetchEmployees = (query: ListQuery, signal?: AbortSignal) => api.getPage<Employee>('/employees', query, { signal });
export const fetchEmployee = (id: number) => api.get<Employee>(`/employees/${id}`);
export const updateEmployee = (id: number, body: Schemas['EmployeeRequest']) => api.put<Employee>(`/employees/${id}`, body);
```

Paths are relative to `/api`. The client adds the JWT, sends JSON, returns `undefined` for 204 and
throws `ApiError` (`status`, `message`, `fieldErrors`, `isNotFound`, `isConflict`, ...). A 401 ends the
session and the guard sends the user to `/login`; pages do not handle it. Types come from
`Schemas[...]` (generated; all properties are optional there, a missing value is `null`). Load data
with TanStack Query (`useQuery` / `useMutation`) and invalidate the list key after a write. No mock
data in application code.

**Tables.** Use `DataTable` for every report. It sends `page`, `size`, `sort=field,dir` (repeated),
`search` and the filters to the backend; never filter, sort or page on the client.

```tsx
<DataTable<Employee>
  label="Employees" queryKey={employeeKeys.list} fetchPage={fetchEmployees} getRowId={(row) => row.employeeId!}
  columns={[{ field: 'lastName', header: 'Last Name', sortable: true }, { field: 'salary', header: 'Salary', align: 'right', render: (row) => formatCurrency(row.salary) }]}
  filterDefs={[{ name: 'departmentId', label: 'Department', type: 'select', lov: 'departments' }]}
  filters={{ managerId }} syncUrl csvFileName="employees.csv" toolbar={<Button>Create</Button>} onRowClick={...}
/>
```

`sortable` columns must be sort properties of the endpoint (`sortField` if it differs from `field`),
filter names must be its query parameters — see `../backend/README.md`.

**Forms.** react-hook-form + zod with the blocks of `src/components/form`: `FormTextField`,
`FormNumberField`, `FormDateField` (ISO `yyyy-MM-dd`), `FormCheckbox`, `FormSelect`, `LovSelect`
(`lov="departments"` etc., from `/api/lovs/{name}`), `FormDialog` / `FormDrawer`, `ServerErrorAlert`.
Build the schema with `requiredText(label, max)`, `optionalText`, `requiredNumber`, `optionalNumber`,
`requiredChoice`, `optionalChoice`, `requiredDate`, `optionalDate` so the messages match APEX
("Last Name must have some value."), mirror the item validations of the APEX page, and send
`blankToNull(values)`. In the `catch` of the submit call
`setServerError(applyServerErrors(error, form.setError, fieldNames))`: field errors of the backend go
to their fields, the rest is returned for `<ServerErrorAlert message={serverError} />`.
Edit forms send the `rowVersion` they loaded; a 409 is shown like any server error.
`src/components/form/form.test.tsx` is a complete example.

**Roles.** `useAuth()` gives `user`, `hasRole('MANAGER')` (ADMIN ⊇ MANAGER ⊇ EMPLOYEE) and
`can('tasks.act')` (permission flags of `GET /api/me`, keys in `src/auth/permissions.ts`). Hide buttons
with `<Can permission="tasks.administer">…</Can>`. Route guards are already in the route table
(`/tasks/:id` MANAGER, `/workflows*` ADMIN; `/tasks` itself is open to every role, DISCOVERY S6).
The menu comes from `/api/me`; there is no menu list to edit.

**Breadcrumbs.** Defined per route in `src/app/breadcrumbs.tsx` from `breadcrumbs.yaml`; nothing to
do, except Employee Details, which calls `useBreadcrumbLabel(\`${firstName} ${lastName}\`)`.

**Shared UI.** `PageHeader` (title + action buttons), `StatusBadge` (request / task / workflow states),
`ConfirmDialog` (delete confirmation with the APEX text), `useNotify()` (`success`, `error`; use
`ACTION_PROCESSED_MESSAGE` after a save), `LoadingState`, `ErrorState`, `NotFoundPage` for a 404 of a
detail request, formatters in `src/lib/format.ts`. MUI components and `@mui/icons-material` otherwise.

**Tests.** Vitest + React Testing Library, helpers from `src/test`:

```tsx
import { screen } from '@testing-library/react';
import { apiError, pageOf, renderWithProviders } from '../../test';

it('lists employees', async () => {
  const { user, api } = renderWithProviders(<EmployeesPage />, {
    role: 'MANAGER',                        // ADMIN | MANAGER | EMPLOYEE (default) | null = anonymous
    route: '/employees', path: '/employees', // path = route pattern, needed for useParams
    routes: [{ path: '/employees/new', element: <div>form</div> }], // extra routes, if the test navigates
    api: { 'GET /employees': () => pageOf([{ employeeId: 100, lastName: 'King' }]) },
  });
  expect(await screen.findByRole('cell', { name: 'King' })).toBeInTheDocument();
  expect(api.calls('GET /employees')[0].query.get('page')).toBe('0');
});
```

`renderWithProviders` mounts every provider of the app, signs the role in (`GET /me` is answered by
`meFor(role)`) and replaces `fetch` by `mockApi`: handlers are `'<METHOD> <path below /api>'` with
`:param` segments, receive `{ path, query, body, headers }` and return JSON, `undefined` (204) or
`apiError(status, message, fieldErrors)`. `api.on(route, handler)` changes a handler during a test;
a request without a handler answers 404 and logs an error. The first query must be `await findBy…`
(the session is restored asynchronously). `renderRoutes(appRoutes, { role, route })` renders the real
route table. Do not mock modules of `src/api` or `src/auth`.

Before pushing: `npm run lint && npm run typecheck && npm test && npm run build`.

## Assumptions

References are to `../DISCOVERY.md`.

- The JWT is kept in `localStorage` (`hr.auth.token`) so a reload keeps the session; "Remember
  username" of page 9999 keeps the user name in `localStorage` (`hr.login.username`) instead of the
  APEX cookie (S9).
- The side menu is the `navigation` of `GET /api/me`, which the backend builds from `lists.yaml` and
  the permission matrix (5.3); the client checks `requiredRole` again but holds no second copy.
- `/tasks` is reachable by every role although its menu entry is MANAGER-only, as in APEX (S6);
  `/tasks/:id` needs MANAGER and `/workflows*` ADMIN. A route the role may not open shows
  "Access denied" inside the shell instead of redirecting.
- `breadcrumbs.yaml` has no entry for the overlay pages (3, 7, 10, 13, 14, 16, 19): they show the
  breadcrumb of the list page they open over. No entry has Home as parent, so trails start at the
  section (e.g. "Departments / Locations").
- Lists, not Interactive Report: the DataTable offers search, per-column sort, the endpoint's filters,
  paging and a CSV download of the filtered, sorted rows fetched from the server (first 1000, the
  largest page size of the backend) (U1); saved reports,
  control breaks and the other IR actions are not recreated.
- Generated DTO types mark every property optional because the backend's OpenAPI document carries no
  `required` lists.
- Dashboard (pages 1, 9, 10, 17): calendar weeks start on Sunday; the additional APEX calendar view is
  a list view; chart colours are a fixed palette, not the APEX theme colours; the legend of the pie /
  donut charts is below the chart; a request whose end date is missing or before its start date is
  shown on its start day only.
- HR pages: Departments (6) and Locations (11) have no Create button (U2) and Departments offers only
  "Department Name" as order (U3); Job Titles (8) shows 10 rows per page with the first row selected;
  the Locations map uses OpenStreetMap tiles (U10), loads one page of 1000 rows and leaves rows
  without coordinates off the map, each with a notice; salaries are shown as USD with 2 decimals.
- Quick Edit (22) differs in layout from the APEX interactive grid: new rows are edited in a "New rows"
  table above the grid, unsaved edits survive paging and sorting until Save or Discard Changes, all
  changes go in one `POST /employees/batch`, and server field errors of the batch are shown as one
  message, not per cell.
- Request Form (16) has no end-before-start check, as in APEX; Delete is offered for every status.
- Tasks (21) / Workflows (18): the APEX facets Type, Application and Category are not offered (one
  workflow and one task definition); Initiator is a free-text filter; the Due and Initiated range
  facets are single-select because the API takes one from/to pair, and they and "Sort by" are kept in
  page state, not in the URL; "Show expired tasks" has no effect, as in APEX.
- Workflow Form (19): the diagram (U12) is an ordered list of the activities returned by
  `GET /workflows/{id}` with their state; the page 19 defects (`P48_NEW_VALUE`, `&VALUE!ATTR.`) are
  not reproduced (U8).
- The dev proxy removes the browser's `Origin` header (the call is same-origin for the browser), so
  the app also works on `http://127.0.0.1:5173`, which is not in the backend's default
  `CORS_ALLOWED_ORIGINS`.
