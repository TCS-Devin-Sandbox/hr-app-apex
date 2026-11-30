# MIGRATION — Oracle APEX "HR APP" (f101 / f102) to React + Spring Boot + PostgreSQL

This document maps every component of the two APEX exports to its replacement in the new stack, describes how to move
the data from Oracle to PostgreSQL, lists the known gaps and behaviour differences, and ends with the cutover checklist.

- Analysis of the legacy application, assumption ids (D1…, W1…, S1…, U1…, T1…) and the binding design decisions:
  [`DISCOVERY.md`](DISCOVERY.md) (sections 11 and 12).
- How to run and test the new stack, API summary and configuration: [`README.md`](README.md).
- Phase documents with their own assumption ids: [`ddl/README.md`](ddl/README.md) (P1-n),
  [`backend/README.md`](backend/README.md) (B-n, DR-n, Hn, R-n, I-n), [`frontend/README.md`](frontend/README.md).

**Path notation used in the tables.** To keep the rows readable:

| Prefix | Stands for |
|---|---|
| `BE:` | `backend/src/main/java/com/hrapp/` |
| `FE:` | `frontend/src/` |
| no prefix | path from the repository root |

`pNN` is APEX page NN (`export/f101/readable/application/pages/p000NN.yaml`). f101 is the application that was ported;
f102 is a variant whose differences are listed in [section 3](#3-f102-what-differs-and-what-happened-to-it) and were
not merged (T1).

## Contents

1. [Architecture mapping](#1-architecture-mapping)
2. [Pages](#2-pages)
3. [f102: what differs and what happened to it](#3-f102-what-differs-and-what-happened-to-it)
4. [Region types](#4-region-types)
5. [Processes, validations, branches and embedded PL/SQL](#5-processes-validations-branches-and-embedded-plsql)
6. [Dynamic actions and JavaScript](#6-dynamic-actions-and-javascript)
7. [Shared components](#7-shared-components)
8. [Workflow and task definition](#8-workflow-and-task-definition)
9. [APEX dictionary views and APIs](#9-apex-dictionary-views-and-apis)
10. [Database objects and `sql/purge_tasks.sql`](#10-database-objects-and-sqlpurge_taskssql)
11. [Data migration (Oracle to PostgreSQL)](#11-data-migration-oracle-to-postgresql)
12. [Known gaps and behaviour differences](#12-known-gaps-and-behaviour-differences)
13. [Cutover checklist](#13-cutover-checklist)
14. [Assumptions of this phase](#14-assumptions-of-this-phase)

## 1. Architecture mapping

| APEX concept | Replacement |
|---|---|
| APEX page (rendering + processing in the database) | React route (`FE:app/routes.tsx`) that calls REST endpoints of a Spring Boot controller |
| Region source SQL / "Form on table" | `@Service` with JPA or `JdbcTemplate` SQL, returned as JSON DTOs |
| Page items and session state | React component state / react-hook-form; nothing is kept on the server between calls |
| APEX session + "Oracle APEX Accounts" | stateless JWT (`Authorization: Bearer`), users in table `app_users` |
| Authorization schemes + ACL roles + workflow / task participants | one role per user: `ADMIN` ⊇ `MANAGER` ⊇ `EMPLOYEE` (`BE:common/security/Role.java`) |
| APEX Workflow + Approvals engine (`apex_workflow`, `apex_approval`) | hand-written state machine in `BE:requests/` on own tables (`workflow_*`, `tasks`, `task_*`) |
| Oracle schema `HR` | PostgreSQL 16 schema `ddl/schema.sql` |
| Universal Theme 42 | MUI 6 theme (`FE:app/theme.ts`) and application shell (`FE:app/AppShell.tsx`) |

## 2. Pages

All 22 pages of f101; the 19 pages of f102 are the same list without 9, 10 and 22. "Roles" is the access in the target
(DISCOVERY 5.3); every route except `/login` needs a login (S1).

| Page | Name | In f102 | React route | Frontend file | Backend endpoints (controller) | Roles |
|---|---|---|---|---|---|---|
| 0 | Global Page | yes (identical) | application shell around every route | `FE:app/AppShell.tsx`, `FE:app/NavMenu.tsx`, `FE:app/breadcrumbs.tsx` | `GET /api/me` (`BE:dashboard/MeController.java`) | all |
| 1 | Home | yes (differs) | `/` | `FE:features/dashboard/HomePage.tsx` | `GET /api/dashboard/kpis`, `/employees-by-department`, `/employees-by-hire-year`, `/employees-by-job`, `/salary-growth`, `/salary-distribution` (`BE:dashboard/DashboardController.java`) | all |
| 2 | Employees | yes (differs) | `/employees` | `FE:features/hr/EmployeesPage.tsx` | `GET /api/employees` (`BE:hr/employee/EmployeeController.java`) | all |
| 3 | Employee Form | yes (differs) | `/employees/new`, `/employees/:id/edit` (drawer over Employees) | `FE:features/hr/EmployeeFormPage.tsx` | `POST /api/employees`, `GET` / `PUT` / `DELETE /api/employees/{id}` | all |
| 4 | Employee Hierarchy | yes (differs) | `/employees/hierarchy` | `FE:features/hr/EmployeeHierarchyPage.tsx` | `GET /api/employees/hierarchy` | all |
| 5 | Employee Details | yes (differs) | `/employees/:id` | `FE:features/hr/EmployeeDetailsPage.tsx` | `GET /api/employees/{id}`, `/{id}/hierarchy`, `/{id}/department`, `/{id}/job-history` (`BE:hr/employee/EmployeeDetailsService.java`) | all |
| 6 | Departments | yes (differs) | `/departments` | `FE:features/hr/DepartmentsPage.tsx`, `FE:features/hr/FacetedSearch.tsx` | `GET /api/departments`, `GET /api/departments/facets` (`BE:hr/department/DepartmentController.java`) | all |
| 7 | Task Details | yes (identical) | `/tasks/:id` (drawer over Tasks) | `FE:features/requests/TaskDetailsPage.tsx` | `GET /api/tasks/{id}`, `POST /api/tasks/{id}/claim`, `/release`, `/approve`, `/reject`, `/delegate`, `/priority`, `/due-date`, `/cancel`, `GET` / `POST /api/tasks/{id}/comments`, `GET /api/tasks/{id}/history`, `/delegates` (`BE:requests/TaskController.java`) | MANAGER, ADMIN (priority, due date, cancel: ADMIN) |
| 8 | Job Titles | yes (differs) | `/jobs` | `FE:features/hr/JobsPage.tsx` | `GET /api/jobs`, `/api/jobs/{id}/current-employees`, `/api/jobs/{id}/past-employees` (`BE:hr/job/JobController.java`) | all |
| 9 | Charts | **no** | `/jobs/charts` | `FE:features/dashboard/ChartsPage.tsx` | `GET /api/charts/employees-by-job`, `/average-salary-by-job`, `/salary-range-by-job` (`BE:dashboard/ChartsController.java`) | all |
| 10 | Employee Drill Down | **no** | `/drill-down?departmentId=` or `?jobId=` (modal over Home) | `FE:features/dashboard/DrillDownPage.tsx` | `GET /api/dashboard/drill-down` (`BE:dashboard/DrillDownService.java`); the same filter also exists as `GET /api/employees?drillDown=true` | all |
| 11 | Locations | yes (differs) | `/locations` | `FE:features/hr/LocationsPage.tsx`, `FE:features/hr/LocationsMap.tsx` | `GET /api/locations`, `GET /api/locations/facets` (`BE:hr/location/LocationController.java`) | all |
| 13 | Department Form | yes (differs) | `/departments/:id/edit`, `/departments/new` (modal over Departments) | `FE:features/hr/DepartmentFormPage.tsx` | `POST /api/departments`, `GET` / `PUT` / `DELETE /api/departments/{id}` | all |
| 14 | Location Form | yes (differs) | `/locations/:id/edit`, `/locations/new` (modal over Locations) | `FE:features/hr/LocationFormPage.tsx` | `POST /api/locations`, `GET` / `PUT` / `DELETE /api/locations/{id}` | all |
| 15 | Requests | yes (differs) | `/requests` | `FE:features/requests/RequestsPage.tsx` | `GET /api/requests` (`BE:requests/RequestController.java`) | all |
| 16 | Request Form | yes (differs) | `/requests/new`, `/requests/:id` (modal over Requests) | `FE:features/requests/RequestFormPage.tsx` | `POST /api/requests?submit=`, `GET` / `PUT` / `DELETE /api/requests/{id}` (`BE:requests/RequestService.java`, `BE:requests/RequestWorkflowEngine.java`) | all |
| 17 | Calendar | yes (differs) | `/requests/calendar` | `FE:features/dashboard/CalendarPage.tsx` | `GET /api/calendar` (`BE:dashboard/CalendarController.java`) | all |
| 18 | Workflows | yes (identical) | `/workflows` | `FE:features/requests/WorkflowsPage.tsx` | `GET /api/workflows` (`BE:requests/WorkflowController.java`) | ADMIN |
| 19 | Workflow Form | yes (identical) | `/workflows/:id` (drawer over Workflows) | `FE:features/requests/WorkflowFormPage.tsx` | `GET /api/workflows/{id}`, `GET /api/workflows/{id}/activities/{activityId}/audit`, `POST /api/workflows/{id}/suspend`, `/resume`, `/terminate`, `/retry`, `PUT /api/workflows/{id}/variables/{staticId}` | ADMIN |
| 21 | Tasks | yes (identical) | `/tasks` | `FE:features/requests/TasksPage.tsx` | `GET /api/tasks`, `POST /api/tasks/{id}/claim`, `/approve`, `/reject` | page: all (EMPLOYEE gets an empty list); menu entry and actions: MANAGER, ADMIN |
| 22 | Quick Edit | **no** | `/employees/quick-edit` | `FE:features/hr/QuickEditPage.tsx` | `GET /api/employees`, `POST /api/employees/batch` (`PATCH /api/employees/{id}` exists for a single row) | all |
| 9999 | Login Page | yes (identical) | `/login` | `FE:auth/LoginPage.tsx`, `FE:auth/AuthContext.tsx` | `POST /api/auth/login`, `GET /api/auth/me` (`BE:auth/AuthController.java`) | public |

"differs" for pages 2–6, 8, 11, 13, 14, 16, 17 means only the items of [section 3](#3-f102-what-differs-and-what-happened-to-it)
marked "page authentication", "component authorization" and "cosmetics"; pages 1 and 15 differ in content.

The page group "Administration" (`page_groups.yaml`) is assigned to no page and has no replacement (T3).

## 3. f102: what differs and what happened to it

f102 was not merged into the target. Source of the comparison: DISCOVERY section 9.

| Area | f101 | f102 | Target |
|---|---|---|---|
| Pages 9, 10, 22 and their menu / breadcrumb entries | present | absent | ported from f101 (T2) |
| Page authentication | pages 1, 2, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 16, 17, 22 public | every page except 9999 needs a login | **f102 behaviour**: every route except `/login` needs a login (S1). The only place where f102 wins |
| Component authorization "Must Not Be Public User" (19 references) | on the write buttons, the p02 edit column and the p22 grid operations | none | not needed: every user is logged in |
| p01 Home | donut and pie select the ids and link to page 10; job pie `ORDER BY 3 ASC` | no ids, no links; `ORDER BY 2 ASC` | f101 (`BE:dashboard/DashboardService.java`) |
| p15 Requests | report on table `REQUESTS` with Employee (LOV), Created, Updated | SQL joining `employees`, "Employee Id" as number, no Created / Updated | f101 (`BE:requests/RequestService.java`) |
| LOV `EMPLOYEES` | `first_name \|\| ' ' \|\| last_name`, sorted by name | `employee_id \|\| ' - ' \|\| name`, sorted by id | f101 (`BE:hr/lookup/LovService.java`, H11) |
| Task participants | `HR_DEV`, `HR_ADMIN`, `ALICE` | `HR_ADMIN`, `ALICE` | roles; `hr_dev` is a seeded MANAGER (S5) |
| Active workflow version | 1.3 (1.4 in development, identical) | 1.1 (1.2 in development, equals f101 1.3) | f101 1.3 (W1) |
| Switch "More than 1 day ?" | `HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1`: review from 2 inclusive days | v1.1: `trunc(end_date) - trunc(start_date) > 1`: review from 3 inclusive days | f101 rule (`BE:requests/WorkflowRules.java`, W2). **A 2-day request is auto-approved in f102 and reviewed in the target** |
| Human-task subject | `&REQUEST_SUBJECT.` | v1.1: `Request from &EMPLOYEE.` | f101 |
| Authentication scheme "No Authentication" | present, not current | absent | not ported (T3) |
| Session "rejoin sessions" | enabled | disabled | no equivalent (S10) |
| Supporting objects | empty definition | folder absent | nothing to port |
| Cosmetics (danger style of Delete buttons, `enable-meta-tags`) | present | absent | Delete buttons use the error colour |
| Pages 0, 7, 18, 19, 21, 9999, ACL roles, authorization schemes, build options, plugins, static files, page groups, navigation bar | identical | identical | one port |

If f102 is the application that is in production at cutover time, the differences that users notice are: pages 9, 10
and 22 appear, 2-day requests need an approval, the request list shows employee names and Created / Updated, and
the employee select list has no id prefix.

## 4. Region types

Every region type that occurs in the exports (f102 uses a subset of the f101 types).

| APEX region type | Pages | Replacement | Files |
|---|---|---|---|
| Interactive Report | 2, 10, 15 | server-side paged, sorted, searched and filtered table with CSV download (U1) | `FE:components/DataTable/DataTable.tsx`, `FE:components/DataTable/useTableQuery.ts`, `FE:components/DataTable/csv.ts`; paging contract `BE:common/paging/PageQuery.java`, `BE:common/paging/PageResponse.java` |
| Interactive Grid, read-only master–detail | 8 | three `DataTable`s; the first job is selected, and selecting a job loads its two detail lists (tabs) | `FE:features/hr/JobsPage.tsx` |
| Interactive Grid, editable | 22 | editable table with a "New rows" table; one batch save | `FE:features/hr/QuickEditPage.tsx`, `BE:hr/employee/EmployeeService.java` (`POST /api/employees/batch`) |
| Form (on table) | 3, 13, 14, 16 | react-hook-form + zod form in a drawer / dialog; lost-update check with `rowVersion` (U6) | `FE:components/form/FormLayout.tsx`, `FE:features/hr/useCrudForm.tsx`, `FE:features/hr/schemas.ts`, `FE:features/requests/schemas.ts`, `BE:common/util/RowVersion.java` |
| Classic Report | 5 (Details, Job History, Department), 7 (Overview, Details, Comments, History) | plain lists / tables inside the page | `FE:features/hr/EmployeeDetailsPage.tsx`, `FE:features/requests/TaskDetailsPage.tsx` |
| Cards | 1 (KPI Cards), 6 (Search Results), 21 (My Tasks - Report) | MUI cards on pages 1 and 6; page 21 is a `DataTable` with the same columns and row actions | `FE:features/dashboard/HomePage.tsx`, `FE:features/hr/DepartmentsPage.tsx`, `FE:features/requests/TasksPage.tsx` |
| Content Row (template component) | 18 (My Workflows - Report), 19 (Subject, Activities, Variables, Parameters) | `DataTable` on 18; lists in the drawer on 19 | `FE:features/requests/WorkflowsPage.tsx`, `FE:features/requests/WorkflowFormPage.tsx` |
| Comments (template component) | 19 (Activity Audit, History) | lists in the drawer / popup | `FE:features/requests/WorkflowFormPage.tsx` |
| Chart (Oracle JET: donut, pie, area, stacked area, range, bar, line) | 1, 9 | Recharts | `FE:features/dashboard/chartParts.tsx`, `FE:features/dashboard/HomePage.tsx`, `FE:features/dashboard/ChartsPage.tsx` |
| Tree | 4, 5 | MUI X Tree View on 4; a list of the management chain on 5 | `FE:features/hr/EmployeeHierarchyPage.tsx`, `FE:features/hr/EmployeeDetailsPage.tsx` |
| Faceted Search | 6, 11 | facet check lists with counts from `/facets` endpoints | `FE:features/hr/FacetedSearch.tsx`, `BE:hr/support/Facets.java` |
| Smart Filters | 18, 21 | filter controls of the `DataTable` plus range filters | `FE:features/requests/TasksPage.tsx`, `FE:features/requests/WorkflowsPage.tsx`, `FE:features/requests/ranges.ts` |
| Map | 11 | Leaflet with OpenStreetMap tiles (U10) | `FE:features/hr/LocationsMap.tsx` |
| Calendar | 17 | month grid and list view built in the page | `FE:features/dashboard/CalendarPage.tsx`, `FE:features/dashboard/calendarDates.ts` |
| Workflow Diagram | 19 | ordered list of the instance's activities with their state (U12) | `FE:features/requests/WorkflowFormPage.tsx` |
| Dynamic Content | 7 (Subject) | header of the drawer | `FE:features/requests/TaskDetailsPage.tsx` |
| Region Display Selector | 5, 8 | MUI tabs on pages 5 and 8 | `FE:features/hr/EmployeeDetailsPage.tsx`, `FE:features/hr/JobsPage.tsx` |
| Static Content (button bars, inline popups, login box) | 3, 5, 6, 7, 11, 13, 14, 16, 19, 9999 | layout containers and MUI dialogs of the page | the page file of each row in section 2 |
| Breadcrumb | every normal page | breadcrumb of the shell | `FE:app/breadcrumbs.tsx` |

Item types map to the form blocks of `FE:components/form/`: Text Field → `FormTextField.tsx`, Number Field →
`FormNumberField.tsx`, Date Picker → `FormDateField.tsx`, Select List / Popup LOV → `FormSelect.tsx` and `LovSelect.tsx`,
Checkbox → `FormCheckbox.tsx`; Display Only and Hidden items are plain values of the page. "Value required" and
"maximum length" of the items are checked in the browser (`FE:components/form/rules.ts`) and again by Bean Validation
on the request DTOs (`BE:hr/employee/EmployeeRequest.java`, `BE:hr/department/DepartmentDtos.java`,
`BE:hr/location/LocationDtos.java`, `BE:requests/RequestInput.java`).

## 5. Processes, validations, branches and embedded PL/SQL

| Legacy component | Pages | Replacement | Files |
|---|---|---|---|
| Form - Initialization | 3, 13, 14, 16 | `GET` of the row by id | `BE:hr/employee/EmployeeService.java`, `BE:hr/department/DepartmentService.java`, `BE:hr/location/LocationService.java`, `BE:requests/RequestService.java` |
| Form - Automatic Row Processing (DML), incl. "Row Values" lost-update check | 3, 13, 14, 16 | `POST` / `PUT` / `DELETE`; a stale or missing `rowVersion` is HTTP 409 | same services, `BE:common/util/RowVersion.java` |
| Interactive Grid - Automatic Row Processing (DML) | 22 | `POST /api/employees/batch` in one transaction (order: updated, deleted, created; H2); explicit `employee_id` with `OVERRIDING SYSTEM VALUE` (D5) | `BE:hr/employee/EmployeeService.java`, `BE:hr/employee/EmployeeBatchRequest.java` |
| Close Dialog; branch "Reload Dialog" (p07) | 3, 7, 13, 14, 16, 19 | the overlay route navigates back to its list and the list query is invalidated; task actions reload the drawer | the form / drawer page files of section 2 |
| Workflow / Start "Request Workflow", condition `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`, subject expression | 16 | `submit=true` on `POST /api/requests` and `PUT /api/requests/{id}`; subject built by `WorkflowRules.subject` | `BE:requests/RequestService.java`, `BE:requests/RequestWorkflowEngine.java`, `BE:requests/WorkflowRules.java` |
| Button conditions `:P16_REQUEST_ID IS NULL`, `... AND :P16_STATUS = 'Draft'` | 16 | field `editable` of the request; update / submit of a non-`Draft` request is HTTP 409 (W9) | `BE:requests/RequestDto.java`, `BE:requests/RequestService.java`, `FE:features/requests/RequestFormPage.tsx` |
| Human Task - Manage: Claim, Approve, Reject, Release, Delegate, Set Priority, Set Due Date, Cancel | 7 | one `POST /api/tasks/{id}/…` endpoint each | `BE:requests/TaskController.java`, `BE:requests/TaskService.java`, `BE:requests/TaskOperation.java` |
| Human Task - Manage: Request Information, Submit Information, Invite Participant, Remove Participant, Renew, Update Parameter; validations "New Potential Owner", "New Value" | 7 | **not ported** (T8) | — |
| Execute Code "Set Success Message" (`apex_application.g_print_success_message`) | 7 | `message` of the action response ("Task approved", …) shown as a notification | `BE:requests/TaskService.java`, `FE:components/Notifications.tsx` |
| Server-side conditions `apex_approval.is_allowed(...)` | 7 | `allowedOperations` computed per task and caller | `BE:requests/TaskPolicy.java` |
| Workflow / Suspend, Resume, Terminate, Retry | 19 | `POST /api/workflows/{id}/suspend`, `/resume`, `/terminate`, `/retry` | `BE:requests/WorkflowController.java`, `BE:requests/WorkflowService.java` |
| Execute Code "Update Variable" (`apex_workflow.update_variables`), conditions `apex_workflow.is_allowed(...)` | 19 | `PUT /api/workflows/{id}/variables/{staticId}`; allowed operations in the workflow DTO | `BE:requests/WorkflowService.java`, `BE:requests/WorkflowDtos.java` |
| Execute Code "Select First and Last Name" (`SELECT … INTO`, no `NO_DATA_FOUND` handler) | 5 | names come with `GET /api/employees/{id}`; unknown id is HTTP 404 and a not-found page (U7) | `BE:hr/employee/EmployeeService.java`, `FE:features/hr/EmployeeDetailsPage.tsx`, `FE:app/NotFoundPage.tsx` |
| Invoke API `APEX_AUTHENTICATION.LOGIN` | 9999 | `POST /api/auth/login` (BCrypt check, JWT issued) | `BE:auth/AuthService.java`, `BE:common/security/JwtService.java` |
| `SEND_LOGIN_USERNAME_COOKIE`, "Get Username Cookie" | 9999 | "Remember username" stores the lower-cased name in `localStorage` (`hr.login.username`) (S9) | `FE:auth/LoginPage.tsx` |
| Clear Session State | 9999 | no server session exists | — |
| Region source SQL of reports, charts, cards, tree, map, calendar | 1, 2, 4, 5, 6, 8, 9, 10, 11, 15, 17 | SQL in the services, rewritten for PostgreSQL | `BE:dashboard/DashboardService.java`, `BE:dashboard/DrillDownService.java`, `BE:dashboard/CalendarService.java`, `BE:hr/employee/EmployeeService.java`, `BE:hr/employee/EmployeeDetailsService.java`, `BE:hr/department/DepartmentService.java`, `BE:hr/location/LocationService.java`, `BE:hr/job/JobService.java`, `BE:requests/RequestService.java` |
| Computations | — | none exist in either export | — |

Oracle-specific SQL constructs and their port:

| Oracle construct | Used on | Port |
|---|---|---|
| `CONNECT BY` / `START WITH` / `ORDER SIBLINGS BY` / `connect_by_isleaf` | p04, p05 | the tree and the management chain are built in Java from one query (`BE:hr/employee/EmployeeDetailsService.java`) |
| `dual CONNECT BY level <= 10` (year generator) | p01 | `generate_series` (`BE:dashboard/DashboardService.java`) |
| `MEDIAN` | p01 | `percentile_cont(0.5)` (`BE:dashboard/DashboardService.java`) |
| `months_between` | p05 Job History | reproduced in Java (`BE:hr/employee/OracleDates.java`, H9) |
| `first_name \|\| ' ' \|\| last_name` with a NULL first name | LOVs, p04 | Oracle result (`' Last'`) reproduced (`BE:hr/support/HrText.java`, H10) |
| `to_char(…, 'FML999G999G999G990')` | p01 KPI | `$` + thousands separators (`BE:dashboard/DashboardService.java`, DR-5) |
| `trunc(end_date) - trunc(start_date) + 1`, `HAVING` without `GROUP BY` | workflow switch | `WorkflowRules.moreThanOneDay` (`BE:requests/WorkflowRules.java`) |
| `SYSDATE` | defaults | `now()` in the schema; `BE:common/util/DbClock.java` in Java |
| empty string = NULL | all text items | an empty string is stored as NULL (H5) |

## 6. Dynamic actions and JavaScript

| Legacy dynamic action | Pages | Replacement | Files |
|---|---|---|---|
| "Edit Report - Dialog Closed" → Refresh | 2, 15 | the form invalidates the list query after a save / delete | `FE:features/hr/useCrudForm.tsx`, `FE:features/requests/RequestFormPage.tsx` |
| "Cancel Dialog" (Click CANCEL) | 3, 7, 13, 14, 16, 19 | Cancel button navigates back to the list route | the form / drawer page files |
| EXPAND_ALL / CONTRACT_ALL, "Expand Tree" on page load | 4, 5 | Expand All / Collapse All buttons on page 4 (root nodes start expanded); the chain on page 5 is a plain list that is always shown in full | `FE:features/hr/EmployeeHierarchyPage.tsx`, `FE:features/hr/EmployeeDetailsPage.tsx` |
| Open Region for Delegate, Change Priority, Change Due Date, Cancel Task | 7 | MUI dialogs in the drawer | `FE:features/requests/TaskDetailsPage.tsx` |
| Open Region for Request Information, Submit Information, Invite Participant, Remove Participant, Edit Parameters | 7 | not ported (T8) | — |
| "Add Comment" (Execute Server-side Code `apex_approval.add_task_comment`, refresh Comments and History, clear, focus) | 7 | `POST /api/tasks/{id}/comments`, then the comment and history queries are reloaded | `FE:features/requests/TaskDetailsPage.tsx`, `BE:requests/TaskService.java` |
| "Refresh - Comments", "Refresh - History" on `P7_ALL_COMMENTS` / `P7_ALL_HISTORY` | 7 | not ported: the check boxes appear only for renewed tasks, and Renew is not ported (T8) | — |
| Claim, Approve, Reject on `a.claim` / `a.approve` / `a.reject` (PL/SQL `apex_approval.claim_task`, `approve_task`, `reject_task` with `p_autoclaim => true`, JavaScript success message, refresh) | 21 | row buttons that call `POST /api/tasks/{id}/claim`, `/approve`, `/reject` (approve / reject claim an unassigned task automatically), notification, list reloaded | `FE:features/requests/TasksPage.tsx`, `BE:requests/TaskService.java` |
| "Show Success Message" (JavaScript `apex.message.showPageSuccess` after a dialog closes) | 21 | notification raised by the drawer action | `FE:components/Notifications.tsx`, `FE:features/requests/TaskDetailsPage.tsx` |
| "Refresh - My Tasks - Report" on dialog close and on `P21_SHOW_EXPIRED` | 21 | list query invalidated; the "Show expired tasks" check box exists and has no effect, as in APEX (quirk 16) | `FE:features/requests/TasksPage.tsx` |
| "Refresh - Initiated by Me - Report" on dialog close | 18 | list query invalidated after a workflow action | `FE:features/requests/WorkflowsPage.tsx`, `FE:features/requests/WorkflowFormPage.tsx` |
| "Activity Audit" (`a.audit`: open region, set value from `data-*`, refresh), "Cancel Activity Audit" | 19 | popup that loads `GET /api/workflows/{id}/activities/{activityId}/audit` | `FE:features/requests/WorkflowFormPage.tsx` |
| "Edit Variable" (`a.variable`: JavaScript expressions reading `data-*`), "Disable/Enable Update Button" (key release, compare new and current value), "Cancel Edit Variable" | 19 | popup with the current value; Update is enabled only when the value changed; the two legacy defects are not reproduced (U8) | `FE:features/requests/WorkflowFormPage.tsx` |

No page has page-level JavaScript or CSS. The seven JavaScript snippets of p21 and the five of p19 are the success
messages and `data-*` readers listed above; they have no other logic.

## 7. Shared components

### 7.1 Authentication, authorization schemes and ACL roles

Sources: `shared_components/authentications.yaml`, `authorizations.yaml`, `acl_roles.yaml`, plus the participants of
`workflows.yaml` and `task_definitions.yaml`.

| Legacy component | Replacement | Files |
|---|---|---|
| Authentication scheme "Oracle APEX Accounts" (current) | user name + password against `app_users` (BCrypt), user name compared in upper case, stateless JWT (HS256, 8 hours by default) (S7) | `BE:auth/AuthController.java`, `BE:auth/AuthService.java`, `BE:common/security/JwtService.java`, `BE:common/security/JwtAuthenticationFilter.java`, `BE:common/security/AppUserDetailsService.java`, `BE:common/security/SecurityConfig.java`; table `app_users` in `ddl/schema.sql` |
| Authentication scheme "JWT" (custom, sentry function `validate_token`, source missing) | not ported (D13, T3). The target's JWT is unrelated to it | — |
| Authentication scheme "No Authentication" (f101 only) | not ported (T3) | — |
| Page attribute "Page Is Public" (f101) / "Page Requires Authentication" | everything under `/api` except `POST /api/auth/login` needs a token; every route except `/login` needs a login (S1) | `BE:common/security/SecurityConfig.java`, `FE:auth/guards.tsx` (`RequireAuth`) |
| ACL role "Admin Role" | role `ADMIN` | `BE:common/security/Role.java`, column `app_users.role` |
| ACL role "User Role" | role `EMPLOYEE` | same |
| Authorization scheme "Admin Auth Scheme" (menu entries Tasks and Workflows) | menu entry "Tasks" for MANAGER and ADMIN (S4), "Workflows" for ADMIN; the workflow API itself is ADMIN-only | `BE:dashboard/NavigationService.java`, `BE:requests/WorkflowController.java` (`@PreAuthorize`), `FE:auth/guards.tsx` (`RequireRole`) |
| Authorization scheme "User Auth Scheme" | unused in the export; not ported (T3) | — |
| Built-in "Must Not Be Public User" (f101, 19 references) | satisfied by every role, because there is no anonymous access | — |
| Task participants Potential Owner (`HR_DEV`, `HR_ADMIN`, `ALICE`) | role `MANAGER` (and `ADMIN`) | `BE:requests/TaskController.java` (`@PreAuthorize`), `BE:requests/TaskPolicy.java` |
| Task participants Business Administrator; workflow participants Workflow Administrator (`HR_ADMIN`) and Workflow Owner (`ALICE`) | role `ADMIN` only (S5) | `BE:requests/TaskPolicy.java`, `BE:requests/WorkflowController.java` |
| Permission matrix for the UI | `permissions` of `GET /api/me` | `BE:dashboard/NavigationService.java`, `FE:auth/permissions.ts`, `FE:auth/roles.ts` |

Role mapping in one line: `ADMIN` ← "Admin Role" + workflow administrator / owner + task business administrator;
`MANAGER` ← task potential owner; `EMPLOYEE` ← "User Role" / any authenticated user (DISCOVERY 5.2, 12.3).

### 7.2 Lists of values

Source: `shared_components/lovs.yaml` and the inline LOVs of the pages. All LOVs are served by `GET /api/lovs/{name}` (`BE:hr/lookup/LookupController.java`, `BE:hr/lookup/LovService.java`) and
read in the browser through `FE:api/lovs.ts` and `FE:components/form/LovSelect.tsx`.

| Legacy LOV | Replacement |
|---|---|
| `MANAGERS` (all employees, quirk 7) | `GET /api/lovs/managers` |
| `EMPLOYEES` (f101 definition) | `GET /api/lovs/employees` |
| `DEPARTMENTS` | `GET /api/lovs/departments` |
| `JOBS` | `GET /api/lovs/jobs` |
| `LOCATIONS` | `GET /api/lovs/locations` |
| `COUNTRIES` | `GET /api/lovs/countries` |
| inline static LOV of `P16_REASON` (Maternity Leave, Medical Appointment, Sick Leave, Vacation) | `GET /api/lovs/request-reasons` |
| `UNIFIED_TASK_LIST.LOV.PRIORITY` (`apex_approval.get_lov_priority`) | `GET /api/lovs/task-priorities` (1 Urgent … 5 Lowest, W13) |
| `UNIFIED_TASK_LIST.LOV.STATE` (`apex_approval.get_lov_state`) | `GET /api/lovs/task-states` |
| `UNIFIED_TASK_LIST.LOV.TYPE` (`apex_approval.get_lov_type`) | not offered: there is one task type (`APPROVAL`); the `type` filter of `GET /api/tasks` exists |
| `WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE` (`apex_workflow.get_lov_workflow_state`) | `GET /api/lovs/workflow-states` |
| `UNIFIED_TASK_LIST.LOV.DUE` (static) | `DUE_RANGES` in `FE:features/requests/ranges.ts` → `dueFrom` / `dueTo` of `GET /api/tasks` |
| `UNIFIED_TASK_LIST.LOV.INITIATED`, `WORKFLOW_CONSOLE.LOV.INITIATED` (static) | `INITIATED_RANGES` in `FE:features/requests/ranges.ts` → `createdFrom` / `createdTo` |
| inline static LOV of `P6_ORDER_BY` ("Department Name") | sort parameter of `GET /api/departments` (U3) |

### 7.3 Lists (navigation)

| Legacy list | Replacement | Files |
|---|---|---|
| `lists.yaml` "Navigation Menu" (12 entries in f101, 10 in f102: no Quick Edit, no Charts) | `navigation` tree of `GET /api/me`, filtered by role on the server; same labels, order, nesting and icons | `BE:dashboard/NavigationService.java`, `FE:app/NavMenu.tsx`, `FE:app/navIcons.tsx` |
| `lists.yaml` "Navigation Bar": `&APP_USER.` with Sign Out | user name and Sign Out in the top bar | `FE:app/AppShell.tsx`, `FE:auth/AuthContext.tsx` |
| "Navigation Bar": Install App (PWA) | not ported (U11) | — |

### 7.4 Breadcrumbs

| Legacy component | Replacement | Files |
|---|---|---|
| `breadcrumbs.yaml`: breadcrumb "Breadcrumb" (13 entries in f101; f102 has no Quick Edit and Charts entries) | one definition per route with the same labels and parents; the Employee Details entry `&P5_FIRST_NAME. &P5_LAST_NAME.` is set by the page | `FE:app/breadcrumbs.tsx`, `FE:app/routes.tsx`, `FE:features/hr/EmployeeDetailsPage.tsx` |

Overlay pages (3, 7, 10, 13, 14, 16, 19) have no breadcrumb entry in APEX and show the trail of the page below them.

### 7.5 Other shared components

| Legacy component | Replacement |
|---|---|
| `workflows.yaml`, `task_definitions.yaml` | [section 8](#8-workflow-and-task-definition) |
| `build_options.yaml` ("Commented Out", unreferenced) | not ported (T3) |
| `plugins.yaml` (Universal Theme template components Avatar, Badge, Button, Comments, Content Row, Media List, Timeline) | MUI components; status badges in `FE:components/StatusBadge.tsx` |
| `app_static_files.yaml` (five PWA icons) | not ported (U11) |
| `theme_42/` templates | `FE:app/theme.ts`, `FE:app/AppShell.tsx`, `FE:components/PageHeader.tsx` |
| `page_groups.yaml` ("Administration", unassigned) | not ported (T3) |
| `supporting_objects/` (f101: empty definition, substitution `APP_NAME` = `HR APP`) | title "HR APP" in `frontend/index.html` and the shell; the DDL that the export lacks is `ddl/schema.sql` |
| Application definition: format masks (`DS`, `YYYY-MM-DD`, `SINCE`, `FML…`) | `FE:lib/format.ts` (U5) |
| Application definition: session state protection, rejoin sessions, deep linking, friendly URLs | no equivalent needed; React Router URLs (S10) |
| Texts `APP_TEXT$DELETE_MSG`, success messages | APEX default texts (U4) in `FE:components/ConfirmDialog.tsx`, `FE:components/Notifications.tsx` |

## 8. Workflow and task definition

The APEX workflow "Request Workflow" (ported version: f101 1.3) and the task definition "Request Approval" are code,
not data, in the target: there is no workflow designer and no version table.

| Legacy element | Replacement | Files |
|---|---|---|
| Workflow parameters `REQUEST_ID`, `REQUEST_SUBJECT`; variable `TASK_OUTCOME` | rows of `workflow_variables` written at start; `TASK_OUTCOME` set when the task completes | `BE:requests/RequestWorkflowEngine.java`, `BE:requests/WorkflowRules.java` |
| Activities Start, Request Submitted, More than 1 day ?, Request Under Review (static id `request_under_reivew`, typo kept), Manual Approval, Approved ?, Request Approved, Request Rejected, End | run synchronously inside the transaction of the submit and of the approve / reject call (T5); each is a `workflow_activities` row and a `workflow_audit` row | `BE:requests/RequestWorkflowEngine.java` |
| Execute Code `UPDATE requests SET status = …` | `RequestStateMachine.move`, which accepts only the rows of table `request_status_transitions` | `BE:requests/RequestStateMachine.java`, `BE:requests/TransitionTable.java`, `BE:domain/RequestStatus.java`; rows in `ddl/seed.sql` |
| Switch "More than 1 day ?" | `WorkflowRules.moreThanOneDay`: review when `end - start + 1 > 1`, otherwise `Approved` without a task; an end date before the start date is auto-approved (quirk 1, W3) | `BE:requests/WorkflowRules.java` |
| Human Task - Create "Manual Approval" with the additional-data query | one `tasks` row + four `task_parameters` rows (`EMPLOYEE`, `REASON`, `START_DATE`, `END_DATE`; dates as ISO text, W15) | `BE:requests/RequestWorkflowEngine.java` |
| Switch "Approved ?" | `WorkflowRules.isApproved`: `APPROVED` → `Approved`, anything else → `Rejected` (W5) | `BE:requests/WorkflowRules.java` |
| Task definition: type Approval, priority 3, no deadline, no expiration | defaults of table `tasks` (`priority` 3, `due_on` NULL) | `ddl/schema.sql` |
| "Initiator can complete": N in the task definition, true in the activity | the activity wins: the submitting user may approve if the role allows it (W4) | `BE:requests/TaskPolicy.java` |
| Task life cycle Unassigned → Assigned → Completed / Cancelled | `tasks.state`; events in `task_history` | `BE:requests/TaskService.java` |
| Workflow instance states Active, Completed, Suspended, Terminated, Faulted | `workflow_instances.state` | `BE:requests/WorkflowService.java` |
| Workflow versions 1.4 (f101, in development), 1.1 and 1.2 (f102) | not ported; column `workflow_instances.workflow_version` is always `1.3` | — |

Tests that pin this behaviour: `backend/src/test/java/com/hrapp/requests/WorkflowRulesTest.java`,
`backend/src/test/java/com/hrapp/requests/TransitionTableTest.java`, `backend/src/test/java/com/hrapp/requests/RequestIT.java`,
`backend/src/test/java/com/hrapp/requests/TaskIT.java`, `backend/src/test/java/com/hrapp/requests/WorkflowIT.java`.

## 9. APEX dictionary views and APIs

| APEX object | Read / called by | Replacement table | Replacement code / endpoint |
|---|---|---|---|
| `APEX_TASKS` | p07 | `tasks` | `BE:domain/entity/Task.java`, `GET /api/tasks/{id}` |
| `APEX_TASK_PARAMETERS` | p07 Details | `task_parameters` | `BE:domain/entity/TaskParameter.java`, `GET /api/tasks/{id}` |
| `APEX_TASK_COMMENTS` | p07 Comments | `task_comments` | `BE:domain/entity/TaskComment.java`, `GET /api/tasks/{id}/comments` |
| `APEX_WORKFLOW_ACTIVITIES` | p19 Activities | `workflow_activities` | `BE:domain/entity/WorkflowActivity.java`, `GET /api/workflows/{id}` |
| `APEX_WORKFLOW_AUDIT` | p19 Activity Audit, History | `workflow_audit` | `BE:domain/entity/WorkflowAudit.java`, `GET /api/workflows/{id}`, `GET /api/workflows/{id}/activities/{activityId}/audit` |
| `APEX_WORKFLOW_VARIABLES` | p19 Variables, Parameters | `workflow_variables` | `BE:domain/entity/WorkflowVariable.java`, `GET /api/workflows/{id}` |
| `apex_approval.get_tasks('MY_TASKS' / 'SINGLE_TASK')` | p21, p07 | `tasks` | `GET /api/tasks`, `GET /api/tasks/{id}` (`BE:requests/TaskService.java`, W11) |
| `apex_approval.get_task_history` | p07 History | `task_history` | `GET /api/tasks/{id}/history` |
| `apex_approval.get_task_delegates` | p07 | `app_users` | `GET /api/tasks/{id}/delegates` |
| `apex_approval.get_lov_priority`, `get_lov_state`, `get_lov_type` | LOVs | — | `GET /api/lovs/task-priorities`, `/task-states` (section 7.2) |
| `apex_approval.is_allowed` | p07 conditions | — | `allowedOperations` (`BE:requests/TaskPolicy.java`) |
| `apex_approval.claim_task`, `approve_task`, `reject_task`, `add_task_comment` | p21, p07 | `tasks`, `task_history`, `task_comments` | `POST /api/tasks/{id}/claim`, `/approve`, `/reject`, `/comments` |
| `apex_workflow.get_workflows('ADMIN_WORKFLOWS' / 'SINGLE_WORKFLOW')` | p18, p19 | `workflow_instances` | `GET /api/workflows`, `GET /api/workflows/{id}` (W12) |
| `apex_workflow.get_lov_workflow_state` | LOV | — | `GET /api/lovs/workflow-states` |
| `apex_workflow.is_allowed`, `apex_workflow.update_variables` | p19 | `workflow_variables` | `BE:requests/WorkflowService.java`, `PUT /api/workflows/{id}/variables/{staticId}` |
| `apex_workflow.remove_development_instances` | `sql/purge_tasks.sql` | all `workflow_*` and `task*` tables | `ddl/purge_tasks.sql`, `BE:requests/PurgeService.java` |
| `APEX_AUTHENTICATION.LOGIN`, `.SEND_LOGIN_USERNAME_COOKIE`, `.get_login_username_cookie`, `.persistent_cookies_enabled` | p9999 | `app_users` | `POST /api/auth/login`, `FE:auth/LoginPage.tsx` |
| `apex_application.g_print_success_message` | p07 | — | `message` of the action responses |
| `apex_string.get_initials`, `ora_hash(created_by, 45)` (avatar initials and colour of comments) | p07 | — | first two letters of the user name in an avatar, one colour (`FE:features/requests/TaskDetailsPage.tsx`) |
| `&APP_USER.`, `&LOGOUT_URL.` | navigation bar | — | `GET /api/me`, sign-out in `FE:auth/AuthContext.tsx` |

JPA entities of all tables: `backend/src/main/java/com/hrapp/domain/entity/`; the mapping is checked against
`ddl/schema.sql` by `backend/src/test/java/com/hrapp/common/SchemaMappingIT.java` (Hibernate runs with `ddl-auto: validate`).

## 10. Database objects and `sql/purge_tasks.sql`

Neither export contains DDL; the schema is the standard Oracle HR sample schema plus inferred objects (D1). Column-level
mapping: [`ddl/README.md`](ddl/README.md).

| Legacy object | PostgreSQL object (`ddl/schema.sql`) | Notes |
|---|---|---|
| Tables `REGIONS`, `COUNTRIES`, `LOCATIONS` (+ `LATITUDE`, `LONGITUDE`), `DEPARTMENTS`, `JOBS`, `EMPLOYEES`, `JOB_HISTORY` | `regions`, `countries`, `locations`, `departments`, `jobs`, `employees`, `job_history` | standard HR constraints kept, names in lower case (D11) |
| Table `REQUESTS` (custom, no DDL) | `requests` | no check on dates, reason or status (D3); `updated` maintained by trigger `requests_biu_updated` (D4) |
| View `EMP_HIERARCHY_VIEW` (definition missing) | `emp_hierarchy_view` | recreated (D6) |
| View `JOB_DETAILS_VIEW` (definition missing) | `job_details_view` | recreated (D7) |
| Sequences `EMPLOYEES_SEQ`, `DEPARTMENTS_SEQ`, `LOCATIONS_SEQ` (standard HR); generated `REQUEST_ID` | identity columns owning `employees_seq`, `departments_seq` (+10), `locations_seq` (+100), `requests_seq` | `GENERATED ALWAYS AS IDENTITY` (P1-2) |
| Function `validate_token` | none | source missing (D13) |
| Standard HR trigger `UPDATE_JOB_HISTORY`, procedures `ADD_JOB_HISTORY`, `SECURE_DML`, view `EMP_DETAILS_VIEW` | none | not referenced by the export (D10) |
| APEX workspace accounts, ACL assignments | `app_users` | S3 |
| APEX engine tables behind tasks and workflows | `workflow_instances`, `workflow_activities`, `workflow_variables`, `workflow_audit`, `tasks`, `task_parameters`, `task_comments`, `task_history` | T4 |
| — (new) | `request_status_transitions` | state diagram as reference data (P1-1) |

`sql/purge_tasks.sql`:

| Legacy statement | Replacement |
|---|---|
| `apex_workflow.remove_development_instances(p_application_id => 101)` | `DELETE` of every row of `task_history`, `task_comments`, `task_parameters`, `tasks`, `workflow_audit`, `workflow_variables`, `workflow_activities`, `workflow_instances`. The target has one workflow version, so **all** instances are removed, not only those of an "In Development" version (P1-6) |
| `delete from requests` | `DELETE FROM requests` |
| `commit` | one transaction |

- Manual run: `psql -v ON_ERROR_STOP=1 -f ddl/purge_tasks.sql` (file `ddl/purge_tasks.sql`).
- Scheduled run: `BE:requests/PurgeJob.java` calls `BE:requests/PurgeService.java` on the cron `PURGE_CRON`, only when
  `PURGE_ENABLED=true`. It is **off by default** because it deletes every request (T9, P1-5, R-10). There is no HTTP
  endpoint for it. `backend/src/test/java/com/hrapp/requests/PurgeIT.java` fails if the Java table list and the SQL file
  drift apart.
- `sql/purge_tasks.sql` itself is unchanged and only applies to the Oracle / APEX environment.

## 11. Data migration (Oracle to PostgreSQL)

The repository contains no migration tool and no Oracle database was available to this project, so the steps below are a
runbook, not a tested pipeline. Every PostgreSQL statement in this section was run against `ddl/schema.sql` on
PostgreSQL 16; the Oracle statements follow the column list of DISCOVERY section 6 and must be checked against the real
Oracle schema first (it was never seen: D1).

### 11.1 Target database preparation

1. Create an empty PostgreSQL 16 database and load **`ddl/schema.sql` only**. Do not load `ddl/seed.sql`: it contains the
   development HR rows, six demo requests and the four development users with published passwords.
2. Load the eight rows of `request_status_transitions`. The backend refuses every status change without them
   (`BE:requests/TransitionTable.java`). They are the `INSERT INTO request_status_transitions` statement of
   `ddl/seed.sql`:

   ```bash
   sed -n '/^INSERT INTO request_status_transitions/,/;$/p' ddl/seed.sql | psql -v ON_ERROR_STOP=1 "$TARGET_DB_URL"
   ```

### 11.2 Extraction and load order

Order that respects the foreign keys. "Explicit id" means the table has an identity column and the legacy key must be
kept, so the insert needs `OVERRIDING SYSTEM VALUE` (with `COPY`, load into a staging table and insert from it).

| # | Table | Depends on | Explicit id | Notes |
|---|---|---|---|---|
| 1 | `regions` | — | no identity | |
| 2 | `countries` | regions | no identity | |
| 3 | `locations` | countries | yes | `latitude`, `longitude` must fit `numeric(9,6)` |
| 4 | `jobs` | — | no identity | |
| 5 | `departments` | locations | yes | load with `manager_id = NULL` (circular FK with employees) |
| 6 | `employees` | jobs, departments, employees (`manager_id`) | yes | load all rows in **one** statement: the self-reference is checked at the end of the statement |
| 7 | `departments.manager_id` | employees | — | `UPDATE` from the extracted values |
| 8 | `job_history` | employees, jobs, departments | no identity | |
| 9 | `requests` | employees | yes | keep `created` / `updated`; see 11.4 for the status values |
| 10 | `app_users` | — | generated | 11.6 |
| 11 | `workflow_instances`, `workflow_variables`, `workflow_activities`, `workflow_audit`, `tasks`, `task_parameters`, `task_history`, `task_comments` | requests (logical, no FK) | generated | only for in-flight approvals, 11.5 |

Pattern for a table with an identity column:

```sql
CREATE TEMP TABLE stg_employees (LIKE employees);
\copy stg_employees FROM 'employees.csv' WITH (FORMAT csv, HEADER true, NULL '')
INSERT INTO employees (employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary,
                       commission_pct, manager_id, department_id) OVERRIDING SYSTEM VALUE
SELECT employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary,
       commission_pct, manager_id, department_id
  FROM stg_employees;
```

`requests.updated` is set by a trigger on `UPDATE` only, so the inserted `created` and `updated` values are kept as
loaded (P1-9).

### 11.3 Type conversions

| Oracle | PostgreSQL | What to check during extraction |
|---|---|---|
| `NUMBER(p)` keys and whole numbers | `integer` (`bigint` for `requests.request_id`) | export without a decimal part |
| `NUMBER(8,2)` salary, `NUMBER(2,2)` commission | `numeric(8,2)`, `numeric(2,2)` | none |
| `NUMBER` latitude / longitude (precision unknown, D8) | `numeric(9,6)` | values with more than 6 decimals are rounded; more than 3 integer digits fail |
| `VARCHAR2(n)` | `varchar(n)` | `REASON` must fit 50 and `STATUS` 20 characters (sizes inferred, D9) |
| `CHAR(2)` `COUNTRY_ID` | `char(2)` | none |
| `DATE` (`HIRE_DATE`, `JOB_HISTORY` dates, `REQUESTS.START_DATE` / `END_DATE`) | `date` | Oracle `DATE` carries a time. Export `TRUNC(col)` in format `YYYY-MM-DD`; the legacy workflow rule also uses `trunc()` |
| `DATE` with time (`REQUESTS.CREATED`, `UPDATED`) | `timestamp` (no time zone) | export as `YYYY-MM-DD HH24:MI:SS` in the database time zone (P1-10) |
| empty string | NULL | Oracle has no empty strings; make sure the CSV loader maps empty fields to NULL (`NULL ''` above) and not to `''` |
| sequences | identity columns | reseed after the load, 11.7 |

Constraints of the target that the legacy data must satisfy (standard HR, D11): `employees.email` unique,
`salary > 0`, `job_history.end_date > start_date`, `locations.city` and `departments.department_name` NOT NULL,
`requests` columns `employee_id`, `start_date`, `end_date`, `reason`, `status` NOT NULL. Check them in Oracle before the
freeze (pre-cutover check in section 13).

### 11.4 Request status values

`requests.status` must hold exactly `Draft`, `Submitted`, `Under Review`, `Approved` or `Rejected` (this spelling). The
column has no check constraint (D3), so a different value loads without error and then breaks the state machine. Check:

```sql
SELECT status, count(*) FROM requests GROUP BY status ORDER BY status;
```

`Submitted` is transient in the legacy app; a stored `Submitted` row means a workflow that failed half-way and has to be
decided by hand (set it back to `Draft` so that it can be submitted again in the new application).

### 11.5 In-flight workflow and task instances

APEX keeps workflow and task instances in its own engine tables. They are not part of the application schema and are not
migrated one-to-one. Finished instances (`Approved`, `Rejected`) need nothing: the target reads only
`requests.status` for them, and the Workflows and Tasks pages simply have no history for requests decided before the
cutover.

Open approvals are the requests in status `Under Review`. Two options:

- **A (recommended): drain before the freeze.** Ask the approvers to approve or reject every open task in APEX
  (page 21) before the freeze; then no `Under Review` row is left and step 11 of the load order is empty.
- **B: re-create the open approvals.** For every `Under Review` request create an active workflow instance waiting at
  "Manual Approval" and one unassigned task, exactly as the new engine would have left them. The script below does that
  (verified on PostgreSQL 16 against `ddl/schema.sql`; a task created by it can be claimed, approved and rejected
  through the API and moves the request to `Approved` / `Rejected`). Set the initiator to a real user name if it is
  known; the legacy initiator, owner, comments and history of the APEX task are not carried over.

```sql
BEGIN;

WITH open_requests AS (
    SELECT r.request_id, r.created,
           '[' || r.request_id || '] ' || r.reason || ' requested by ' || coalesce(e.first_name, '') || ' ' || e.last_name AS subject
      FROM requests r
      JOIN employees e ON e.employee_id = r.employee_id
     WHERE r.status = 'Under Review'
       AND NOT EXISTS (SELECT 1 FROM workflow_instances w WHERE w.request_id = r.request_id)
)
INSERT INTO workflow_instances (title, initiator, state, request_id, created_on, last_updated_on)
SELECT subject, 'MIGRATION', 'ACTIVE', request_id, created, now()
  FROM open_requests;

INSERT INTO workflow_variables (workflow_id, static_id, label, variable_type, data_type, value)
SELECT w.workflow_id, v.static_id, v.label, v.variable_type, v.data_type,
       CASE v.static_id WHEN 'REQUEST_ID' THEN w.request_id::varchar WHEN 'REQUEST_SUBJECT' THEN w.title END
  FROM workflow_instances w
 CROSS JOIN (VALUES ('REQUEST_ID', 'Request Id', 'PARAMETER', 'NUMBER'),
                    ('REQUEST_SUBJECT', 'Request Subject', 'PARAMETER', 'VARCHAR2'),
                    ('TASK_OUTCOME', 'Task Outcome', 'VARIABLE', 'VARCHAR2')) AS v (static_id, label, variable_type, data_type)
 WHERE w.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM workflow_variables x WHERE x.workflow_id = w.workflow_id);

INSERT INTO workflow_activities (workflow_id, static_id, name, type, state, start_time, end_time)
SELECT w.workflow_id, a.static_id, a.name, a.type,
       CASE WHEN a.static_id = 'manual_approval' THEN 'WAITING' ELSE 'COMPLETED' END,
       w.created_on,
       CASE WHEN a.static_id = 'manual_approval' THEN NULL ELSE w.created_on END
  FROM workflow_instances w
 CROSS JOIN (VALUES (10, 'start', 'Start', 'Workflow Start'),
                    (20, 'request_submitted', 'Request Submitted', 'Execute Code'),
                    (30, 'more_than_one_day', 'More than 1 day ?', 'Switch'),
                    (40, 'request_under_reivew', 'Request Under Review', 'Execute Code'),
                    (50, 'manual_approval', 'Manual Approval', 'Human Task - Create')) AS a (seq, static_id, name, type)
 WHERE w.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM workflow_activities x WHERE x.workflow_id = w.workflow_id)
 ORDER BY w.workflow_id, a.seq;

INSERT INTO workflow_audit (workflow_id, activity_id, action, display_msg, created_by)
SELECT w.workflow_id, NULL, 'CREATE', 'Workflow "' || w.title || '" re-created by the data migration', 'MIGRATION'
  FROM workflow_instances w
 WHERE w.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM workflow_audit x WHERE x.workflow_id = w.workflow_id);

INSERT INTO tasks (workflow_id, activity_id, subject, request_id, initiator, created_on)
SELECT w.workflow_id, a.activity_id, w.title, w.request_id, w.initiator, w.created_on
  FROM workflow_instances w
  JOIN workflow_activities a ON a.workflow_id = w.workflow_id AND a.static_id = 'manual_approval'
 WHERE w.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM tasks t WHERE t.workflow_id = w.workflow_id);

INSERT INTO task_parameters (task_id, param_static_id, param_label, param_value)
SELECT t.task_id, p.param_static_id, p.param_label,
       CASE p.param_static_id
           WHEN 'EMPLOYEE'   THEN coalesce(e.first_name, '') || ' ' || e.last_name
           WHEN 'REASON'     THEN r.reason
           WHEN 'START_DATE' THEN to_char(r.start_date, 'YYYY-MM-DD')
           WHEN 'END_DATE'   THEN to_char(r.end_date, 'YYYY-MM-DD')
       END
  FROM tasks t
  JOIN requests  r ON r.request_id  = t.request_id
  JOIN employees e ON e.employee_id = r.employee_id
 CROSS JOIN (VALUES ('EMPLOYEE', 'Employee'), ('REASON', 'Reason'),
                    ('START_DATE', 'Start Date'), ('END_DATE', 'End Date')) AS p (param_static_id, param_label)
 WHERE t.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM task_parameters x WHERE x.task_id = t.task_id);

INSERT INTO task_history (task_id, event_type, display_msg, event_creator)
SELECT t.task_id, 'CREATE', 'Task re-created by the data migration', 'MIGRATION'
  FROM tasks t
 WHERE t.initiator = 'MIGRATION'
   AND NOT EXISTS (SELECT 1 FROM task_history x WHERE x.task_id = t.task_id);

COMMIT;
```

The script is safe to run twice (each statement skips rows that already exist). Tasks and workflow instances use
generated ids; no reseeding is needed for them.

### 11.6 Users, roles and passwords

- APEX workspace accounts and ACL role assignments are not in the export (S3) and APEX passwords cannot be exported in
  a usable form. **Passwords are not migrated**; every user gets a new one.
- The target has no user-administration screen or API. Users are rows of `app_users`, created with SQL.
- `username` is stored in upper case (check constraint); the login is case-insensitive.
- Role assignment (DISCOVERY 5.2): task potential owners (the approvers) → `MANAGER`; holders of the ACL "Admin Role",
  workflow administrators / owners and task business administrators → `ADMIN`; everybody else → `EMPLOYEE`. One role
  per user. The legacy named participants are `HR_ADMIN` (ADMIN), `ALICE` and `HR_DEV` (MANAGER).
- `password_hash` is a BCrypt hash. One way to create it (the `$2y$` prefix written by `htpasswd` is accepted):

  ```bash
  HASH=$(htpasswd -bnBC 10 "" 'the-initial-password' | tr -d ':\n')
  psql -v ON_ERROR_STOP=1 -v name=JDOE -v role=EMPLOYEE -v hash="$HASH" "$TARGET_DB_URL" <<'SQL'
  INSERT INTO app_users (username, password_hash, role) VALUES (:'name', :'hash', :'role');
  SQL
  ```

- Alternative for the first start: the backend sets the password of an existing `app_users` row from configuration
  property `hr.security.seed-passwords.<USERNAME>` (`BE:common/security/SeedPasswordOverride.java`), see the
  configuration table in `README.md`. Remove the setting after the first start.
- There is no link between a login and an `employees` row, as in the legacy app (S8); nothing to migrate.
- A role change or a disabled account takes effect at the next login; a token already issued stays valid until it
  expires (`JWT_EXPIRATION_MINUTES`, B-3).

### 11.7 Identity / sequence reseeding

After the load every identity sequence must continue after the highest loaded id. This block is the last block of
`ddl/seed.sql` and works for every identity column of the schema:

```sql
DO $$
DECLARE
    c      record;
    max_id bigint;
BEGIN
    FOR c IN
        SELECT a.attrelid::regclass AS tab, a.attname AS col,
               pg_get_serial_sequence(a.attrelid::regclass::text, a.attname) AS seq
          FROM pg_attribute a
          JOIN pg_class     t ON t.oid = a.attrelid
         WHERE a.attidentity <> '' AND NOT a.attisdropped
           AND t.relnamespace = current_schema()::regnamespace
    LOOP
        EXECUTE format('SELECT max(%I) FROM %s', c.col, c.tab) INTO max_id;
        IF max_id IS NOT NULL THEN
            PERFORM setval(c.seq, max_id, true);
        END IF;
    END LOOP;
END
$$;
```

- The next id is `max(id)` + increment: +1 for employees and requests, +10 for departments, +100 for locations.
- `departments_seq` has `MAXVALUE 9990` and `locations_seq` `MAXVALUE 9900` (standard HR, P1-4). A legacy id above that
  makes `setval` fail; raise the limit with `ALTER SEQUENCE … MAXVALUE` first.
- Compare with the Oracle sequences: if `EMPLOYEES_SEQ.NEXTVAL` in Oracle is higher than `max(employee_id) + 1`
  (ids used and deleted), decide whether to continue from the Oracle value (`SELECT setval('employees_seq', <last value>)`).
- Quick Edit can insert an explicit `employee_id`; such an insert does not advance the sequence, as in Oracle (P1-2).

### 11.8 Validation queries and row-count reconciliation

Run the same query on both sides and compare (Oracle needs upper-case names only if the tools quote them):

```sql
SELECT 'regions' AS t, count(*) FROM regions
UNION ALL SELECT 'countries', count(*) FROM countries
UNION ALL SELECT 'locations', count(*) FROM locations
UNION ALL SELECT 'departments', count(*) FROM departments
UNION ALL SELECT 'jobs', count(*) FROM jobs
UNION ALL SELECT 'employees', count(*) FROM employees
UNION ALL SELECT 'job_history', count(*) FROM job_history
UNION ALL SELECT 'requests', count(*) FROM requests
ORDER BY 1;
```

Content checks (same result expected on both sides):

```sql
-- keys and money
SELECT count(*), min(employee_id), max(employee_id), sum(salary), count(manager_id), count(department_id), count(commission_pct)
  FROM employees;
SELECT count(*), min(department_id), max(department_id), count(manager_id), count(location_id) FROM departments;
SELECT count(*), min(location_id), max(location_id), count(latitude), count(longitude) FROM locations;
-- requests by status, and the day arithmetic the workflow uses
SELECT status, count(*), sum(end_date - start_date + 1) AS days FROM requests GROUP BY status ORDER BY status;
SELECT min(hire_date), max(hire_date) FROM employees;
```

(In Oracle write `sum(trunc(end_date) - trunc(start_date) + 1)`.)

PostgreSQL-only checks after the load:

```sql
-- orphans that the missing constraints would not catch
SELECT count(*) FROM requests WHERE status NOT IN ('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected');
-- every open approval has exactly one open task (after 11.5 option B); expected: no row
SELECT r.request_id
  FROM requests r
  LEFT JOIN tasks t ON t.request_id = r.request_id AND t.state IN ('UNASSIGNED', 'ASSIGNED')
 WHERE r.status = 'Under Review'
 GROUP BY r.request_id HAVING count(t.task_id) <> 1;
-- identity sequences are past the data; expected: no row
SELECT 'employees' WHERE (SELECT last_value FROM employees_seq) < (SELECT max(employee_id) FROM employees)
UNION ALL SELECT 'departments' WHERE (SELECT last_value FROM departments_seq) < (SELECT max(department_id) FROM departments)
UNION ALL SELECT 'locations' WHERE (SELECT last_value FROM locations_seq) < (SELECT max(location_id) FROM locations)
UNION ALL SELECT 'requests' WHERE (SELECT last_value FROM requests_seq) < (SELECT max(request_id) FROM requests);
-- reference data and users
SELECT count(*) FROM request_status_transitions;          -- 8
SELECT role, count(*) FROM app_users WHERE enabled GROUP BY role ORDER BY role;
-- views resolve
SELECT count(*) FROM emp_hierarchy_view;                  -- = count of employees
SELECT count(*) FROM job_details_view;                    -- = count of jobs
```

Application-level check: start the backend against the loaded database. Hibernate validates the schema at start-up; then
sign in and compare the Home KPIs and the Employees total with APEX.

## 12. Known gaps and behaviour differences

Deliberate differences from the legacy application; ids refer to `DISCOVERY.md` section 11 or to the phase documents.

### 12.1 Not ported

| Gap | Id |
|---|---|
| Task operations Request Information, Submit Information, Invite Participant, Remove Participant, Renew, Edit Parameter | T8 |
| Interactive Report / Grid end-user features: saved reports, pivot, control break, highlight, flashback, subscriptions, PDF / Excel download. Kept: search, column sort, filters, paging, CSV download (first 1000 rows of the filtered list) | U1, H14 |
| Task and workflow filters Type, Application, Category (one definition each) | frontend README |
| PWA install entry and icons, "Built with APEX" footer, theme roller | U11 |
| Authentication schemes "JWT" (`validate_token`) and "No Authentication", "User Auth Scheme", build option, page group | T3, D13 |
| Standard HR trigger `UPDATE_JOB_HISTORY`: changing an employee's job or department writes no `job_history` row. **Check whether the live Oracle database has this trigger enabled**; if it does, job history stops growing after the cutover | D10 |
| User administration (create user, change password, assign role) | section 11.6 |
| Start-up password override through an environment variable `HR_SECURITY_SEEDPASSWORDS_<USERNAME>`: it does not reach user names that contain an underscore (verified with `HR_ADMIN`), because Spring turns the underscore into a key separator. Use `SPRING_APPLICATION_JSON` as shown in `README.md` | P4-7 |
| History of workflow and task instances finished before the cutover | section 11.5 |
| f102-specific behaviour | section 3 |

### 12.2 Behaves differently

| Topic | Legacy | Target | Id |
|---|---|---|---|
| Anonymous access | f101: 16 public pages (read-only, including salaries) | login required everywhere | S1 |
| Approvers | named users `HR_DEV`, `HR_ADMIN`, `ALICE` | every MANAGER and ADMIN sees and may decide every task; the first decision wins | S5, W8, W11 |
| `ALICE` | Workflow Owner and Business Administrator | MANAGER: no workflow console, no change priority / due date / cancel | S5 |
| Menu entry "Tasks" | needs "Admin Role" | MANAGER and ADMIN | S4 |
| Workflows page for a non-administrator | page opens with an empty list | menu entry hidden, route shows "Access denied", API answers 403 | S6 |
| Workflow execution | APEX engine, activities run as engine steps | synchronous in the transaction of the submit / approve / reject call; an error rolls everything back, so a `FAULTED` instance is never produced by the application | T5, R-8 |
| Cancelling a task | engine behaviour | task `CANCELLED`, workflow stays `ACTIVE`, request stays `Under Review`; an ADMIN terminates the instance | W6 |
| Approve / reject a task assigned to somebody else | engine rules | HTTP 409, also for ADMIN (delegate first) | R-4 |
| Purge | manual script; removes only instances of "In Development" versions | removes all workflow and task rows; also available as a scheduled job (off by default) | T9, P1-5, P1-6 |
| Lost-update protection | APEX "Row Values" checksum | `rowVersion` checksum; mismatch is HTTP 409 | U6 |
| Deleting a referenced row | ORA-02292 error message | HTTP 409 with a message | D12 |
| Employee Details with an unknown id | `NO_DATA_FOUND` error page | not-found page | U7 |
| p19 defects (`P48_NEW_VALUE`, `&VALUE!ATTR.`) | present | not reproduced | U8 |
| "Remember username" | cookie | browser `localStorage` | S9 |
| Map | Oracle base maps | OpenStreetMap tiles; needs internet access to the tile server from the browser | U10 |
| Workflow diagram | graphical diagram | list of the activities with state | U12 |
| Charts | Oracle JET, theme colours | Recharts, fixed palette, legend below pie / donut | frontend README |
| Calendar | APEX calendar (month, week, day, list) | month grid and list; weeks start on Sunday | frontend README |
| Tasks page layout | cards with smart filters | table with filters; "Due" and "Initiated" are single-select | frontend README |
| Quick Edit layout | interactive grid, new rows inline | new rows in a separate table; one batch save; server errors as one message | frontend README, H2 |
| Date and number display | NLS-dependent `DS` | en-US formats; salaries as USD | U5 |
| Session | APEX session with timeout | JWT, 8 hours by default, no server-side logout (signing out removes the token in the browser) | S7, B-3 |
| Database time zone | `SYSDATE` of the Oracle server | `now()` of the PostgreSQL session; set the server / connection time zone to the legacy one | P1-10 |

### 12.3 Legacy quirks kept on purpose

These look like defects but were ported unchanged (DISCOVERY section 10): requests of one day, or with an end date
before the start date, are approved automatically without a task; any task outcome other than `APPROVED` rejects; a
request can be deleted in any status and its workflow and task rows stay; the request form lets any user file a request
for any employee, and lists and calendar show everybody's requests; every role can read and write employees,
departments and locations (S2); the submitting user may approve their own request if their role allows approving (W4);
the Home page hard-codes departments 30, 50, 60, 80, 100, the year 2014 and `count > 2`; the manager select list offers
all employees; Departments and Locations have no Create button and hide rows without a location / department; the
drill-down hides employees without a department; "Show expired tasks" has no effect; the calendar hides `Draft` and
`Rejected`.

## 13. Cutover checklist

### Pre-cutover (days before)

- [ ] Decide which APEX application is live (f101 or f102) and tell the users the differences of section 3 if it is f102.
- [ ] Reviewers accept the assumptions flagged in `DISCOVERY.md` section 11, in particular S1 (login everywhere), S2
      (every role may write HR data), S5 (approvers by role) and D10 (`UPDATE_JOB_HISTORY`).
- [ ] Compare the real Oracle schema with `ddl/schema.sql` (the export has no DDL): column list, sizes of
      `REQUESTS.REASON` / `STATUS`, precision of `LATITUDE` / `LONGITUDE`, extra triggers, the definitions of
      `EMP_HIERARCHY_VIEW` and `JOB_DETAILS_VIEW`.
- [ ] Run the constraint checks of section 11.3 and the status check of section 11.4 on Oracle; fix the data there.
- [ ] Provision PostgreSQL 16 with backups; set its time zone to that of the Oracle server.
- [ ] Provision the backend with `DB_URL` (or `POSTGRES_*`), `POSTGRES_USER`, `POSTGRES_PASSWORD`, a random `JWT_SECRET`
      of at least 32 characters and `CORS_ALLOWED_ORIGINS`; leave `PURGE_ENABLED` unset. Build: `./mvnw verify` in `backend/`.
- [ ] Build the frontend (`npm ci && npm run build` in `frontend/`) and serve `frontend/dist/` behind a reverse proxy
      that forwards `/api` to the backend and answers unknown paths with `index.html`. The repository ships no
      production web-server configuration.
- [ ] Collect the user list with the role of each user (section 11.6) and agree how initial passwords are handed out.
- [ ] Rehearse sections 11.1–11.8 end-to-end with a copy of production data; record the duration and the reconciliation
      output.
- [ ] Run `./mvnw verify` (backend) and `npm run lint && npm run typecheck && npm test && npm run build` (frontend) on
      the commit that will be deployed.
- [ ] Announce the freeze window; ask the approvers to decide all open tasks before it (section 11.5, option A).

### Freeze

- [ ] Set the APEX application to an unavailable status (Shared Components → Application Definition → Availability) or
      revoke access, so that no request or HR change is made after the extraction starts.
- [ ] Confirm that no user session is writing; note the count of `Under Review` requests.
- [ ] Take the Oracle backup / export that the rollback relies on.
- [ ] Record the reconciliation numbers of section 11.8 on Oracle.

### Migrate

- [ ] Load `ddl/schema.sql` into the empty target database; load the `request_status_transitions` rows (11.1). Do not
      load `ddl/seed.sql`.
- [ ] Extract and load the tables in the order of 11.2 with the conversions of 11.3.
- [ ] Set `departments.manager_id` (step 7 of 11.2).
- [ ] Create the users (11.6).
- [ ] Re-create open approvals if any `Under Review` request is left (11.5, option B).
- [ ] Reseed the identity sequences (11.7).
- [ ] `ANALYZE;`

### Verify

- [ ] Row counts and content checks of 11.8 match the numbers recorded during the freeze.
- [ ] PostgreSQL-only checks of 11.8 return the expected results.
- [ ] Start the backend: it must start without a schema-validation error. `POST /api/auth/login` works for one user of
      each role.
- [ ] Smoke test in the browser, one user per role: Home KPIs equal APEX; Employees total equals APEX; open one
      employee, one department, one location; EMPLOYEE sees neither Tasks nor Workflows in the menu; MANAGER sees the
      open tasks; ADMIN opens the workflow console.
- [ ] Functional test on a throw-away request: create a 1-day request and submit it (must be `Approved` without a
      task), create a 2-day request and submit it (must be `Under Review` with a task), approve it as MANAGER, then
      delete both requests.
- [ ] If option B was used: open one re-created task as MANAGER and check subject and parameters (do not decide it).

### Switch

- [ ] Point the users to the new URL (DNS / link / redirect from the APEX URL).
- [ ] Hand out the initial passwords.
- [ ] Keep APEX unavailable but intact; keep the Oracle schema untouched.
- [ ] Remove any `hr.security.seed-passwords.*` setting used for the first start and restart the backend.

### Rollback plan

- [ ] Trigger: a failed check of "Verify", or a blocking defect within the agreed observation period.
- [ ] Before the switch: nothing to undo; make APEX available again. The Oracle data was not changed by the migration.
- [ ] After the switch: make the new application unavailable, make APEX available again. Data entered in the new
      application since the switch is **not** copied back automatically: there is no PostgreSQL → Oracle path in this
      repository. Export the rows created or changed since the switch (`requests.created` / `updated` later than the
      switch time; HR tables have no change timestamp, so compare them with the frozen extract) and re-enter them in
      APEX by hand, or accept the loss. Decide this limit before the cutover.
- [ ] Approvals decided in the new application after the switch must be repeated in APEX (their APEX tasks are still open
      if option B was used; with option A there are none).
- [ ] Keep the PostgreSQL database of the failed attempt for analysis; a new attempt starts from an empty database.

### Post-cutover

- [ ] Monitor the backend log for HTTP 409 / 500 responses and failed logins during the first days.
- [ ] Take the first PostgreSQL backup and test a restore.
- [ ] Confirm with HR whether job history must be maintained (D10) and whether user administration is needed (11.6).
- [ ] Decide whether the scheduled purge is wanted at all; it deletes every request. Leave `PURGE_ENABLED` unset unless
      this is a demo environment.
- [ ] Rotate `JWT_SECRET` if it was shared during the cutover (all users have to sign in again).
- [ ] After the agreed retention period: decommission the APEX applications 101 / 102 and archive the Oracle schema
      `HR`. The files under `export/` and `sql/` stay in the repository as the reference of the legacy behaviour.

## 14. Assumptions of this phase

In addition to `DISCOVERY.md` section 11 and the assumptions of phases 1 to 3:

| Id | Topic | Assumption |
|---|---|---|
| P4-1 | No Oracle database and no production data were available | Section 11 is a runbook. Its PostgreSQL statements were executed against `ddl/schema.sql`; its Oracle side follows DISCOVERY section 6 and must be checked against the real schema |
| P4-2 | Production deployment (reverse proxy, TLS, process manager, container images) is not part of the repository | The checklist names what has to exist; it does not prescribe a product |
| P4-3 | In-flight APEX workflow / task instances cannot be read from the export | Option A (drain) is recommended; option B re-creates open approvals from `requests.status = 'Under Review'` with initiator `MIGRATION` and without the legacy owner, comments and history |
| P4-4 | APEX account passwords | not migratable; every user gets a new password (S3, S7) |
| P4-5 | Which application is live (f101 or f102) is not stated | Both are covered: section 3 lists what f102 users will notice |
| P4-6 | `request_status_transitions` rows exist only inside `ddl/seed.sql` | Production loads that single statement (11.1) instead of the whole seed; no new SQL file is added, because this phase is documentation only |
| P4-7 | `backend/README.md` and the comment in `application.yml` named `HR_SECURITY_SEEDPASSWORDS_<USERNAME>` as the way to override a password | Documented the form that works (`SPRING_APPLICATION_JSON`) and corrected `backend/README.md`; the code and the `application.yml` comment are unchanged (documentation-only phase) |
