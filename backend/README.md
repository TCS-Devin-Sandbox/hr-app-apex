# HR backend (Phase 2)

Spring Boot 3.3 / Java 21 REST API based on the f101 export. Flyway manages the
schema and Hibernate validates it. See [API contract](../docs/api-contract.md) for
current routes, access, and error payloads; see [conventions](CONVENTIONS.md) for backend rules.

## Run

```bash
# From the repository root, set POSTGRES_DB, POSTGRES_USER, and POSTGRES_PASSWORD.
docker compose up -d --wait
# Compose has already applied V1's schema. Only baseline a verified Phase 1 schema.
export SPRING_FLYWAY_BASELINE_ON_MIGRATE=true
export JWT_SECRET="$(openssl rand -hex 32)"
export SPRING_PROFILES_ACTIVE=dev
export DEV_HR_ADMIN_PASSWORD="$(openssl rand -hex 24)"
export DEV_ALICE_PASSWORD="$(openssl rand -hex 24)"
export DEV_EMPLOYEE_PASSWORD="$(openssl rand -hex 24)"
mvn -f backend/pom.xml spring-boot:run
```

- Swagger UI: <http://localhost:8080/swagger-ui.html>, OpenAPI JSON: `/v3/api-docs`
- The dev profile provisions only accounts with environment-supplied passwords:
  `HR_ADMIN` (ADMIN), `ALICE` and `HR_DEV` (MANAGER), `EMPLOYEE` (EMPLOYEE).
  `HR_DEV` uses `DEV_HR_DEV_PASSWORD`. Do not activate the dev profile in production.
- For an empty database, leave `SPRING_FLYWAY_BASELINE_ON_MIGRATE` unset to apply
  both V1 and V2. Never baseline an unverified schema.

### Configuration (environment variables)

| Variable | Development default | Meaning |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}` | JDBC URL (overrides the three parts) |
| `POSTGRES_HOST` / `POSTGRES_PORT` / `POSTGRES_DB` | `localhost` / `5432` / `hr` | same names as `docker-compose.yml` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | `hr` / required | database login |
| `JWT_SECRET` | required | HS256 signing key, at least 32 bytes |
| `JWT_EXPIRATION_MINUTES` | `480` | token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | comma-separated frontend origins |
| `SERVER_PORT` | `8080` | HTTP port |
| `PURGE_ENABLED` / `PURGE_CRON` | `false` / `-` | scheduled replacement of `sql/purge_tasks.sql` (deletes every request, hence off by default) |
| `DEV_<USERNAME>_PASSWORD` | unset | optional; creates or updates a dev-only account |
| `SQL_LOG_LEVEL` | `warn` | `debug` logs the SQL statements |

No secret is committed; the defaults above are for local development only.

## Build and test

```bash
./mvnw verify                      # from backend/
mvn -f backend/pom.xml verify      # from the repository root
./mvnw verify -Dit.test=AuthIT     # one integration test class
./mvnw test                        # unit tests only (no Docker)
```

- `*Test` classes are unit tests (Surefire); `*IT` classes are integration tests (Failsafe) and
  need Docker: Testcontainers starts one `postgres:16` container per build and loads
  `../ddl/schema.sql` and `../ddl/seed.sql` from the repository (`-Dhr.ddl.dir=...` to point elsewhere).
- If `repo.maven.apache.org` is unreachable or rate-limited, the wrapper can download Maven from a
  mirror: `MVNW_REPOURL=https://maven-central.storage-download.googleapis.com/maven2 ./mvnw verify`
  (the mirror for dependencies belongs in your own `~/.m2/settings.xml`, not in the repository).

## API conventions

These inherited design notes are historical; use the [API contract](../docs/api-contract.md)
for the current access rules and HTTP 400 shape.

- JSON under `/api`; dates as ISO-8601 (`2024-03-01`, `2024-03-01T10:15:30`).
- Authentication: `Authorization: Bearer <JWT>` on every request except `POST /api/auth/login`,
  the OpenAPI documents and CORS preflights (DISCOVERY S1). Stateless; no session, no CSRF token.
- Roles: `ADMIN > MANAGER > EMPLOYEE` (hierarchy: an ADMIN passes `hasRole('MANAGER')`).
- List endpoints: `?page=0&size=20&sort=lastName,desc&sort=employeeId&search=text` plus
  endpoint-specific filters; the response is the page envelope

  ```json
  {"content": [], "page": 0, "size": 20, "totalElements": 107, "totalPages": 6, "sort": ["lastName,desc"]}
  ```

  `size` is 1..1000 (default 20); unknown sort properties are rejected with 400.
- Errors always have this body (`fieldErrors` is empty unless it is a validation error):

  ```json
  {"timestamp": "2024-03-01T10:15:30Z", "status": 400, "error": "Bad Request",
   "message": "Validation failed", "path": "/api/employees",
   "fieldErrors": [{"field": "lastName", "message": "must not be blank"}]}
  ```

  | Status | When |
  |---|---|
  | 400 | Bean Validation failure, malformed JSON, bad parameter, unknown sort property |
  | 401 | missing, invalid or expired token; wrong login |
  | 403 | authenticated but the role is not allowed |
  | 404 | unknown id or path |
  | 409 | conflict: stale row version, transition not allowed in the current state, unique / foreign-key violation |

## Endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | public | `{username, password}` -> `{token, tokenType, expiresIn, user}`; user name is case-insensitive |
| GET | `/api/auth/me` | authenticated | user of the token: `{userId, username, role, roles}` |
| GET | `/v3/api-docs`, `/swagger-ui.html` | public | OpenAPI |

The feature slices add their endpoints below (one section per slice, each slice edits only its own).

### dashboard-reporting

Read-only; every authenticated role (DISCOVERY 5.3: pages 1, 9, 10, 17 are open to all). Package `com.hrapp.dashboard`.
Chart endpoints return a plain JSON array (they are complete result sets, not lists to page through).

| Method | Path | Legacy origin | Response |
|---|---|---|---|
| GET | `/api/me` | `&APP_USER.`, `lists.yaml`, permission matrix | `{userId, username, role, roles, employee, navigation[], permissions{}}` |
| GET | `/api/dashboard/kpis` | p01 KPI Cards | `[{title, value, icon, link}]`, 4 cards in legacy order; `value` is the formatted text (`$6,462`) |
| GET | `/api/dashboard/employees-by-department` | p01 donut | `[{departmentId, departmentName, totalEmployees}]` |
| GET | `/api/dashboard/employees-by-hire-year` | p01 area | `[{year, totalEmployees}]`, years >= 2014, ascending |
| GET | `/api/dashboard/employees-by-job` | p01 pie | `[{jobId, jobTitle, totalEmployees}]`, ascending by count |
| GET | `/api/dashboard/salary-growth` | p01 stacked area | `[{departmentId, departmentName, points:[{year, sumSalary, cumulativeSalary}]}]`: series Finance, IT, Purchasing, Shipping, Sales; the 10 years before the current year |
| GET | `/api/dashboard/salary-distribution` | p01 range | `[{departmentName, minSalary, maxSalary, medianSalary, averageSalary}]`, departments with more than 2 employees |
| GET | `/api/dashboard/drill-down` | p10 Employee Drill Down | page envelope of `{employeeId, firstName, lastName, departmentId, departmentName, jobId, jobTitle, email, hireDate}`; filters `departmentId`, `jobId`; `search`; sort `employeeId` (default), `firstName`, `lastName`, `departmentId`, `departmentName`, `jobId`, `jobTitle`, `email`, `hireDate`. The legacy report shows 10 rows per page (`size=10`) |
| GET | `/api/charts/employees-by-job` | p09 pie | `[{jobTitle, employeeCount}]` |
| GET | `/api/charts/average-salary-by-job` | p09 bar | `[{jobTitle, averageSalary}]` (not rounded) |
| GET | `/api/charts/salary-range-by-job` | p09 line + range | `[{jobTitle, minSalary, maxSalary}]` from `jobs` (salary band, not actual salaries) |
| GET | `/api/calendar?start=&end=` | p17 Calendar | `[{requestId, employeeId, startDate, endDate, reason, status, display, days, cssClass}]`; requests in status Approved, Submitted, Under Review that overlap the inclusive ISO date range (both bounds optional); 400 when `end` is before `start` |

`/api/me`:

- `navigation` is the side menu of `lists.yaml` as a tree, already filtered for the caller's role:
  `{id, label, icon, path, apexPage, activePaths[], requiredRole, children[]}`. "Tasks" needs MANAGER, "Workflows" needs ADMIN (S4).
- `permissions` maps a key to `true` / `false` for the caller:
  `dashboard.view`, `employees.view`, `employees.edit`, `departments.view`, `departments.edit`, `locations.view`, `locations.edit`,
  `jobs.view`, `requests.view`, `requests.edit`, `calendar.view`, `tasks.page` (all roles);
  `tasks.menu`, `tasks.view`, `tasks.act` (claim, release, approve, reject, comment), `tasks.delegateOwn` (MANAGER);
  `tasks.delegateAny`, `tasks.administer` (priority, due date, cancel), `workflows.menu`, `workflows.view`, `workflows.administer` (ADMIN).
  The descriptor only drives what the UI shows; the API enforces the rules itself.
- `employee` is always `null` (see DR-2).

Legacy quirks kept (DISCOVERY section 10, items 6, 9, 17, 18; T7): KPI "Departments" counts the distinct department ids of
`employees`; hard-coded departments 100, 60, 30, 50, 80, year 2014 and `count > 2`; salary growth excludes the current year and is a
running total of today's salaries by hire year; the drill-down excludes employees without a department, also when drilling by job;
the calendar hides Draft and Rejected, shows every employee's requests, Approved green and the rest gray.

Assumptions of this slice:

| # | Assumption | Reference |
|---|---|---|
| DR-1 | The drill-down has its own endpoint `/api/dashboard/drill-down` instead of filters on `/api/employees`: that path belongs to the hr-crud slice, and the report's `NVL` filter (no employees without department) differs from the employee list | DISCOVERY 12.4, quirk 9 |
| DR-2 | `/api/me` carries an `employee` field for the linked employee, but it is always `null`: the legacy app has no link between a login and an `employees` row and none is added | DISCOVERY S8 |
| DR-3 | Queries without `ORDER BY` in the export (department donut, the three p09 charts) get a stable order by name; the job pie keeps `ORDER BY 3 ASC` with the title as tie-breaker | DISCOVERY p01, p09 |
| DR-4 | The APEX calendar loads all events at once (no lazy loading). The API accepts an optional inclusive range and returns the overlapping events; without parameters it returns all, as the legacy page. A request whose end date is before its start date (W3) is placed on its start date, and `days` keeps the legacy formula (can be 0 or negative) | DISCOVERY p17, W3 |
| DR-5 | Years are JSON numbers although the salary-growth query formats them with `to_char`; the average-salary KPI is rendered as `$` plus thousands separators for `FML999G999G999G990` | DISCOVERY U5 |
| DR-6 | "Badges / counts" of the Home page are the four KPI cards; page 1 has no other counters, and the task and workflow badges belong to the requests-workflow slice | DISCOVERY p01 |
| DR-7 | Page 1 has no "other" bucket in the data: the donut / pie "other" thresholds (4 %, 5 %) are a rendering option for the frontend | DISCOVERY p01, p09 |

### hr-crud

All routes need a Bearer token and are open to every role (ADMIN, MANAGER, EMPLOYEE): DISCOVERY 5.3 gives
all authenticated users read and write access to employees, departments and locations, so no route
answers 403. Package `com.hrapp.hr`.

| Method and path | Legacy page | Notes |
|---|---|---|
| `GET /api/employees` | p2, p10, p22 | Paged. `search` over all columns incl. job title, department and manager name. Filters: `departmentId`, `jobId`, `managerId` (repeatable), `firstName`, `lastName`, `email`, `phoneNumber` (contains), `hireDateFrom/To`, `salaryMin/Max`, `drillDown=true` (p10 where clause: hides employees without a department). Sort: `employeeId` (default), `firstName`, `lastName`, `email`, `phoneNumber`, `hireDate`, `jobId`, `jobTitle`, `salary`, `commissionPct`, `managerId`, `managerName`, `departmentId`, `departmentName` |
| `POST /api/employees` | p3 CREATE | 201. Required: `firstName`, `lastName`, `email`, `hireDate`, `jobId`, `salary`, `departmentId`. Text is not trimmed; id is generated |
| `GET /api/employees/{id}` | p3, p5 Details | Row with `jobTitle`, `departmentName`, `managerName` and `rowVersion` |
| `PUT /api/employees/{id}` | p3 SAVE | Form validation; body must carry the `rowVersion` last read (409 otherwise) |
| `PATCH /api/employees/{id}` | p22 row | Inline edit of one grid row: full row, grid rules (text trimmed; only `lastName`, `email`, `hireDate`, `jobId` required), `rowVersion` required |
| `DELETE /api/employees/{id}?rowVersion=` | p3 DELETE | 204; 409 when the checksum is stale/missing or the row is referenced |
| `POST /api/employees/batch` | p22 save | `{created:[row], updated:[row], deleted:[{employeeId,rowVersion}]}` in one transaction; a created row may carry an explicit `employeeId` (D5). Returns `{created, updated, deleted}` |
| `GET /api/employees/hierarchy` | p4 | Tree `[{employeeId, employeeName, managerId, jobTitle, level, status, children}]`; roots have no manager, siblings ordered by name; `status` 0 leaf, 1 root, -1 other |
| `GET /api/employees/{id}/hierarchy` | p5 Hierarchy | Management chain, top manager first: `[{employeeId, employeeName "First Last (Job Title)", managerId, jobTitle, hierarchyLevel}]` |
| `GET /api/employees/{id}/department` | p5 Department | Department with address, country and region; 204 when the inner joins give no row |
| `GET /api/employees/{id}/job-history` | p5 Job History | `[{startDate, endDate, years, jobTitle, departmentName}]`, newest first |
| `GET /api/departments` | p6 cards | Paged card rows (inner joins to location, country, region). `search`; facets `city`, `stateProvince`, `countryId`, `regionName` (repeatable). Sort: `departmentName` (default), `stateProvince`, `departmentId`, `city`, `countryId`, `regionName` |
| `GET /api/departments/facets` | p6 facets | `{facet: [{value, count}]}` for the same `search` and facet parameters |
| `POST /api/departments`, `GET/PUT/DELETE /api/departments/{id}` | p13 | `departmentName` required (max 30), `managerId`, `locationId`; `rowVersion` as for employees |
| `GET /api/locations` | p11 map | Paged map rows, one per department of a location. `search`; facets `departmentName`, `city`, `stateProvince`, `countryId`. Sort: `locationId` (default), `departmentName`, `city`, `stateProvince`, `countryId` |
| `GET /api/locations/facets` | p11 facets | As for departments |
| `POST /api/locations`, `GET/PUT/DELETE /api/locations/{id}` | p14 | `city` required (max 30), `streetAddress` (40), `postalCode` (12), `stateProvince` (25), `countryId`, `latitude`, `longitude`; `rowVersion` as for employees |
| `GET /api/jobs` | p8 master | Paged `job_details_view` rows; `search`; sort `jobTitle` (default), `jobId`, `currentEmployees`, `pastEmployees`, `minSalary`, `avgSalary`, `maxSalary`. Read-only |
| `GET /api/jobs/{id}/current-employees` | p8 detail | Paged; `search`; sort `employeeId`, `firstName`, `lastName`, `email`, `salary`, `hireDate` |
| `GET /api/jobs/{id}/past-employees` | p8 detail | Paged job history rows; `search`; sort `employeeId`, `firstName`, `lastName`, `email`, `startDate`, `endDate` |
| `GET /api/lovs`, `GET /api/lovs/{name}` | lovs.yaml | `[{value, label}]` for `managers`, `employees`, `departments`, `jobs`, `locations`, `countries`, `request-reasons`, `task-priorities`, `task-states`, `workflow-states`; 404 for another name |
| `GET /api/countries`, `GET /api/regions` | – | Paged lookups; countries: `regionId` filter, `search`, sort `countryName` (default), `countryId`, `regionId`, `regionName` |

Errors: 400 validation / unknown sort, 401 no token, 404 unknown id, 409 stale `rowVersion` or a database
constraint (unique email, foreign key, `salary > 0`, referenced row on delete).

Assumptions (hr-crud), referencing `DISCOVERY.md`:

| # | Topic | Assumption |
|---|---|---|
| H1 | 5.3 permission matrix | No HR route is role-restricted; the f101 public read access is not ported (every route needs a token, as decided by the scaffold) |
| H2 | p22 grid save | The export does not state the order in which grid rows are processed. Modified rows are saved first, then deleted, then created rows, in one transaction; any error rolls back the whole save |
| H3 | "Quick Edit as PATCH/PUT" | `POST /api/employees/batch` is the grid save of 12.4; `PATCH /api/employees/{id}` saves one grid row with the same rules. Both take the full row, not a partial one, because APEX submits all columns |
| H4 | p3/p13/p14 lost update (U6) | `rowVersion` is a checksum over all columns of the row. It is required for update and delete; a missing checksum is treated as stale (409) |
| H5 | Empty text | An empty string is stored as NULL (Oracle semantics), so a required text item sent as `""` is a 400. Form items are otherwise stored as sent; grid text columns are trimmed first |
| H6 | p6 / p11 lists | The list endpoints return the region queries, so a department without location (or a location without department) is absent from the list but still readable by id and offered by the LOVs. Search and facet matching is case-insensitive "contains" / exact value; all facet entries are returned (APEX displays 7 and a "show more") |
| H7 | p6 search | `COUNTRY_NAME` is listed as a search column but is not in the query; it is not searched |
| H8 | p5 Department | The report shows zero or one row; the API answers 200 with the row or 204 |
| H9 | p5 Job History | `years` reproduces Oracle `MONTHS_BETWEEN` (31-day month fraction) in Java |
| H10 | p4 / LOV names | `first_name || ' ' || last_name` is NULL in PostgreSQL when the first name is NULL; the API builds names as Oracle does (`' Last'`) and therefore reads `employees`/`jobs` directly instead of `emp_hierarchy_view`. Siblings and LOV entries are ordered in binary order (Oracle default) |
| H11 | LOV `employees` | f101 definition (name, ordered by name); the f102 variant (`id - name`, ordered by id) is not exposed |
| H12 | W13 LOVs | `task-priorities` 1–5 with labels Urgent…Lowest; `task-states` and `workflow-states` use the upper-case codes of the schema check constraints as value |
| H13 | p8 / p11 default order | The grids and the map define no order; the API defaults to `jobTitle`, `employeeId` and `locationId` |
| H14 | IR/IG features | Saved reports, control breaks, highlights, computations, charts, downloads and subscriptions of the Interactive Reports/Grids are not server features of this API |

### requests-workflow

All paths follow DISCOVERY 12.4; roles follow the permission matrix of DISCOVERY 5.3. Code and tests
live in `com.hrapp.requests`.

**Requests** (pages 15, 16) — every authenticated role, all requests, no owner filter (S2, S8)

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/requests` | authenticated | page of requests; default sort `requestId,desc`. Filters `status` (repeatable), `employeeId`, `reason`, `startDateFrom/To`, `endDateFrom/To`, `search` (id, status, reason, employee name). Sort: `requestId, status, employeeId, employeeName, reason, startDate, endDate, created, updated` |
| GET | `/api/requests/{id}` | authenticated | one request incl. `employeeName`, `days` (end - start + 1), `editable` (status is `Draft`), `rowVersion` |
| POST | `/api/requests?submit=false\|true` | authenticated | "Save Only" (stays `Draft`, no workflow) or "Submit Request" (starts the workflow). Body `{employeeId, reason, startDate, endDate}`, all required; 201 |
| PUT | `/api/requests/{id}?submit=false\|true` | authenticated | save or submit a `Draft`; body as above plus `rowVersion`. 409 when the request is not `Draft` or the version is stale |
| DELETE | `/api/requests/{id}?rowVersion=...` | authenticated | delete in **any** status; workflow instance and task stay (W10). 204; 409 stale version |

**Workflow state machine** ("Request Workflow", f101 version 1.3; no workflow engine)

- `RequestStatus` enum + table `request_status_transitions` (loaded into `TransitionTable`) + `RequestStateMachine.move`,
  which refuses any move that is not a row of the table (409). `RequestWorkflowEngine` runs the nine activities
  synchronously in the transaction of the submit and of the approve / reject call (T5).
- Submit: `Draft`/new -> `Submitted` (really written, T6) -> inclusive days `end - start + 1 > 1` ? `Under Review` + one
  approval task : `Approved` without a task. One day, or an end date before the start date, is auto-approved (quirk 1, W3).
- Task outcome `APPROVED` -> `Approved`; anything else -> `Rejected` (W5).
- Audit: every activity is a `workflow_activities` row and a `workflow_audit` row whose message carries the status move
  (`Activity "Request Approved" completed: request status Submitted -> Approved`); instance events (`CREATE`,
  `COMPLETE`, `SUSPEND`, `RESUME`, `TERMINATE`, `RETRY`, `UPDATE_VARIABLE`) are audit rows without an activity.
  Task events go to `task_history` (`CREATE`, `CLAIM`, `RELEASE`, `APPROVE`, `REJECT`, `DELEGATE`, `SET_PRIORITY`,
  `SET_DUE_DATE`, `CANCEL`, `COMMENT`).

**Tasks** (pages 21, 7) — task life cycle `UNASSIGNED -> ASSIGNED -> COMPLETED`, or `CANCELLED`

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/tasks` | authenticated | task list; EMPLOYEE always gets an empty page, MANAGER / ADMIN see all tasks (W11, S6). Default sort `priority,asc` + `dueOn,asc` ("Due Date"); `sort=createdOn,desc` = "Create Date". Filters `state`, `priority`, `outcome`, `initiator`, `type`, `category` (all repeatable), `actualOwner`, `requestId`, `createdFrom/To`, `dueFrom/To` (ISO date-time), `search`. Each row has `allowedOperations` for the caller |
| GET | `/api/tasks/{id}` | MANAGER | `{task, parameters}`: overview, the four visible parameters, `allowedOperations` |
| POST | `/api/tasks/{id}/claim` | MANAGER | `UNASSIGNED` -> `ASSIGNED` to the caller |
| POST | `/api/tasks/{id}/release` | MANAGER | owner only: back to `UNASSIGNED` |
| POST | `/api/tasks/{id}/approve`, `/reject` | MANAGER | unassigned task (claimed automatically) or own task; completes the task and moves the request to `Approved` / `Rejected` |
| POST | `/api/tasks/{id}/delegate` | MANAGER | body `{newOwner}`; MANAGER own task, ADMIN any open task; new owner must be in `/delegates` |
| POST | `/api/tasks/{id}/priority` | ADMIN | body `{priority}` 1..5 |
| POST | `/api/tasks/{id}/due-date` | ADMIN | body `{dueOn}` (ISO date-time, `null` clears) |
| POST | `/api/tasks/{id}/cancel` | ADMIN | task `CANCELLED`; workflow stays `ACTIVE`, request stays `Under Review` (W6) |
| GET, POST | `/api/tasks/{id}/comments` | MANAGER | list / add (`{text}`, 1..2000 characters; 201) |
| GET | `/api/tasks/{id}/history` | MANAGER | `task_history` rows, oldest first |
| GET | `/api/tasks/{id}/delegates` | MANAGER | `{display, value}` of the other enabled MANAGER / ADMIN users |

Action endpoints return `{message, task}` with the legacy success message ("Task approved", ...). An operation that the
state of the task does not allow (already completed, assigned to somebody else, workflow suspended) is 409.

**Workflows** (pages 18, 19) — ADMIN only (S5, S6)

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/workflows` | ADMIN | all instances; default sort `lastUpdatedOn,desc`. Filters `state`, `initiator`, `type` (repeatable), `requestId`, `createdFrom/To`, `search` |
| GET | `/api/workflows/{id}` | ADMIN | `{workflow, activities, variables, parameters, history}` (regions of page 19) |
| GET | `/api/workflows/{id}/activities/{activityId}/audit` | ADMIN | audit rows of one activity |
| POST | `/api/workflows/{id}/suspend`, `/resume` | ADMIN | `ACTIVE` <-> `SUSPENDED`; task actions are refused while suspended (W7) |
| POST | `/api/workflows/{id}/terminate` | ADMIN | instance `TERMINATED`, open task `CANCELLED`, request status unchanged (W7) |
| POST | `/api/workflows/{id}/retry` | ADMIN | only for a `FAULTED` instance, otherwise 409 |
| PUT | `/api/workflows/{id}/variables/{staticId}` | ADMIN | body `{value}`; variables only (`TASK_OUTCOME`), instance must not be finished |

**Purge job** — `PurgeJob` (`@Scheduled(cron = "${hr.purge.cron}")`) calls `PurgeService.purge()`, which runs the
statements of `ddl/purge_tasks.sql` in one transaction: all task and workflow rows, then **all** requests. It does
nothing unless `PURGE_ENABLED=true`; schedule `PURGE_CRON` (default `0 0 3 * * *`). There is no HTTP endpoint for it
(DISCOVERY 5.3). An integration test fails if the Java table list and `ddl/purge_tasks.sql` drift apart.

Assumptions of this slice (R = requests-workflow):

| # | Assumption | Reference |
|---|---|---|
| R-1 | `reason` is validated as required and at most 50 characters only; the four LOV values are not enforced, as there is no validation or constraint in the legacy app | DISCOVERY p16, D3 |
| R-2 | `rowVersion` covers id, employee, dates, reason and status; it is required on PUT and DELETE | U6 |
| R-3 | "Save Only" (`Draft` saves) has no workflow instance, so it has no audit row; `workflow_audit` needs an instance. All four workflow-written statuses are audited | 4.2, T5 |
| R-4 | Approve / reject of a task assigned to another user is 409, also for ADMIN (a business administrator delegates first); release is for the owner only | 5.3, W11 |
| R-5 | While the workflow instance is suspended every task operation except commenting is refused | W7 |
| R-6 | Commenting is possible in every task state and writes a `COMMENT` history row (the legacy page refreshes History after a comment) | p07 |
| R-7 | If the request was deleted before the task is completed, the task and the workflow still complete and no status is written (the legacy `UPDATE` hits no row) | W10 |
| R-8 | The engine runs inside the caller's transaction and rolls back on error, so it never stores a `FAULTED` instance; retry of such a row sets the faulted activity back to `WAITING` (`retry_count + 1`) and the instance to `ACTIVE` | W7 |
| R-9 | Updating a variable is allowed for `ACTIVE`, `SUSPENDED` and `FAULTED` instances; a blank value is stored as NULL. `TASK_OUTCOME` is overwritten by the real task outcome | p19 |
| R-10 | The scheduled purge is the Phase 2 requirement; T9 ("run manually only") is honoured by shipping it disabled | T9, ddl P1-5 |
| R-11 | Audit / history action names and messages are not in the export; the names of the seed are kept and extended | ddl P1-11 |

## Conventions for feature slices (CONTRIBUTING)

Three slices are built in parallel on top of the scaffold. Everything is discovered by component
scanning; there is no central list to register a controller, a service or a scheduled job in.

### Layout and ownership

```
src/main/java/com/hrapp/
  HrApplication.java        scaffold  - do not edit
  auth/                     scaffold  - login, /api/auth/me
  common/                   scaffold  - security, error, paging, config, util
  domain/                   scaffold  - entity/ (one per table and view), repository/, RequestStatus
  dashboard/                slice dashboard-reporting
  hr/                       slice hr-crud
  requests/                 slice requests-workflow
src/test/java/com/hrapp/
  support/                  scaffold  - AbstractIntegrationTest, TestDatabase
  dashboard/ | hr/ | requests/   tests of the slice, same package names as main
```

- Work only inside your slice package (sub-packages are fine), in main and in test.
- Do not edit `common/`, `auth/`, `domain/`, `support/`, `pom.xml` or `SecurityConfig`. If something
  is missing, add it in your own package (for example a repository interface with extra query
  methods, or a projection) instead of changing a shared file. If a shared file really has to
  change, keep the change additive and say so in your hand-over notes.
- `application.yml` has one pre-registered block per slice (`hr.dashboard`, `hr.crud`, `hr.purge`);
  add keys only inside your block and bind them with a `@ConfigurationProperties` record in your
  package (`@ConfigurationPropertiesScan` is on).
- In this README, edit only your own subsection under "Endpoints". Assumptions go in a section
  "Assumptions" of your hand-over notes, referencing `DISCOVERY.md`.
- Never add DDL, Flyway/Liquibase or `ddl-auto` changes; never edit `ddl/`, `export/` or `sql/`.

### Adding an endpoint

1. `@RestController` in your package, mapped under `/api/...` with the paths of DISCOVERY 12.4.
   It is authenticated automatically. Add `@PreAuthorize("hasRole('MANAGER')")` (or `ADMIN`) on
   the method only where the permission matrix of DISCOVERY restricts it; get the caller with
   `@AuthenticationPrincipal AuthenticatedUser user` or `CurrentUser.require()`.
2. Request and response bodies are `record` DTOs in your package with Bean Validation
   annotations (`@Valid @RequestBody`). Do not return entities: their associations are lazy and
   `open-in-view` is off.
3. Business logic in a `@Service` with `@Transactional` (`readOnly = true` for reads).
4. Lists: take `@ParameterObject PageQuery query` plus your filter `@RequestParam`s, declare a
   `SortSpec` constant with the sortable properties, build the filter with `Specs`, and return
   `PageResponse`:

   ```java
   private static final SortSpec SORT = SortSpec.of("employeeId", "lastName", "salary")
           .map("departmentName", "department.departmentName").defaultSort("employeeId");

   Specification<Employee> spec = Specs.<Employee>all()
           .and(Specs.eq("departmentId", departmentId))
           .and(Specs.contains(query.searchText(), "firstName", "lastName", "email"));
   return PageResponse.of(employeeRepository.findAll(spec, query.toPageable(SORT)), EmployeeDto::from);
   ```

   For native / aggregate SQL use `JdbcTemplate` or `NamedParameterJdbcTemplate` with
   `query.pageSize()`, `query.offset()` and `PageResponse.of(rows, page, size, total, sort)`.
5. Errors: throw `NotFoundException.of("Employee", id)` (404), `ConflictException` (409),
   `BadRequestException.field("endDate", "...")` (400) or `ApiException(status, message)`.
   `GlobalExceptionHandler` renders them, as well as validation, `AccessDeniedException`,
   optimistic-lock and `DataIntegrityViolationException` (409). Do not add another
   `@RestControllerAdvice`.
6. Scheduled jobs: `@Scheduled` on a bean in your package (scheduling is already enabled); make
   them switchable with a property so that tests can call the job method directly.

### Shared building blocks

| Need | Use |
|---|---|
| Tables and views | `com.hrapp.domain.entity.*` and `com.hrapp.domain.repository.*` (`JpaRepository` + `JpaSpecificationExecutor`). Foreign keys are plain id fields (`departmentId`), with a read-only lazy association next to them (`department`) for joins, sorting and filtering |
| Request status | `RequestStatus` (`dbValue()` is the legacy spelling stored in `requests.status`, e.g. `Under Review`); transitions are rows of `request_status_transitions` |
| Database time | `DbClock.now()` / `today()` (the legacy code uses `SYSDATE` / `LOCALTIMESTAMP`) |
| Lost-update check of APEX forms | `RowVersion.of(values...)` returned to the client and `RowVersion.check(sent, current)` (409) |
| Current user and role | `AuthenticatedUser` (`userId`, `username` in upper case, `role`), `CurrentUser`, `Role.includes` |

Notes on the schema:

- Identity columns are `GENERATED ALWAYS`: a normal `save` lets the database assign the id. An
  insert with an explicit id (Quick Edit, DISCOVERY D5 / ddl P1-2) needs native SQL with
  `OVERRIDING SYSTEM VALUE`.
- `created` / `updated` style columns filled by database defaults or triggers are read back after
  insert and update; do not set them in Java.
- `emp_hierarchy_view` and `job_details_view` are mapped as immutable entities.

### Tests

- Unit tests: `*Test`, plain JUnit 5 / AssertJ / Mockito, no Spring context where possible.
- Integration tests: `*IT extends AbstractIntegrationTest`. This gives the full application on a
  Testcontainers PostgreSQL built from `ddl/schema.sql` + `ddl/seed.sql`. Before every test method
  all tables are truncated and the seed is loaded again, so tests may write freely and ids are
  predictable (next employee 207, next request 7).
- Helpers of the base class: `mockMvc`, `objectMapper`, `jdbc`, `json(obj)`;
  authentication with `.with(asAdmin())`, `.with(asManager())`, `.with(asEmployee())`,
  `.with(as(Role.X))`, `.with(asUser("HR_DEV"))`; `tokenFor(role)`, `tokenForUser(name)`,
  `login(user, password)`; constants `ADMIN_USER`, `MANAGER_USER`, `MANAGER_USER_2`, `EMPLOYEE_USER`.
  `TestDatabase.runScript("purge_tasks.sql")` runs a file of `ddl/`.

  ```java
  class EmployeeIT extends AbstractIntegrationTest {
      @Test
      void listIsPaged() throws Exception {
          mockMvc.perform(get("/api/employees?size=5&sort=lastName").with(asEmployee()))
                  .andExpect(status().isOk())
                  .andExpect(jsonPath("$.totalElements").value(107));
      }
  }
  ```

- All integration tests share one application context: do not use `@MockitoBean`,
  `@TestPropertySource` or `@DirtiesContext` unless the test really needs its own context.
- Every endpoint gets at least: the happy path, 401 without a token, 403 for a role that is not
  allowed (where restricted), 400 validation and 404 / 409 cases.
- `mvn -f backend/pom.xml verify` must pass before you push.

## Integration notes

| # | Note | Reference |
|---|---|---|
| I-1 | The page-10 drill-down list exists twice: `GET /api/dashboard/drill-down` (dashboard-reporting, DR-1) and `GET /api/employees?departmentId=|jobId=&drillDown=true` (hr-crud, the path listed in DISCOVERY 12.4). Both apply the legacy page-10 filter and both are kept; the frontend may use either | DISCOVERY 12.4, p10 |
| I-2 | `GET /api/auth/me` (identity only, DISCOVERY 12.4) and `GET /api/me` (identity + navigation + permissions) are both kept | B-5 |
| I-3 | `docker-compose.yml` is unchanged: it starts PostgreSQL only; the backend is run with `./mvnw spring-boot:run` or the jar | Phase 1 |

## Assumptions (scaffold)

| # | Assumption | Reference |
|---|---|---|
| B-1 | Every route except login and the OpenAPI documents requires a valid token; the APEX public pages are not public in the target | DISCOVERY 12, S1 |
| B-2 | The scaffold enforces authentication only. Role restrictions are declared by each slice with `@PreAuthorize`, following the permission matrix; HR and request data stay readable and writable by every authenticated role where the matrix says so | DISCOVERY 5.3, S2 |
| B-3 | The token carries user id, user name and role; a role change or a disabled account takes effect at the next login (token lifetime 8 hours by default) | DISCOVERY 12 |
| B-4 | User names are compared in upper case, as APEX does; a failed login always answers 401 "Invalid Login Credentials" without saying which part was wrong | DISCOVERY 5 |
| B-5 | `GET /api/auth/me` returns the identity inside the token. The richer `/api/me` (linked employee, navigation and permission descriptor) belongs to the dashboard-reporting slice | DISCOVERY 12.4 |
| B-6 | The purge job is configured (`hr.purge.*`) but implemented by the requests-workflow slice; it is disabled by default | ddl P1-5 |
