# HR backend (Phase 2)

Spring Boot 3.5 / Java 21 REST API that replaces the Oracle APEX applications f101 / f102.
It runs against the PostgreSQL schema of Phase 1 (`../ddl/schema.sql`, the only schema
definition: Hibernate runs with `ddl-auto=validate` and never creates or alters tables).
Behaviour, roles and quirks follow `../DISCOVERY.md` (section 12, "Target design decisions").

## Run

```bash
# 1. database (repository root): PostgreSQL 16 with ddl/schema.sql + ddl/seed.sql
docker compose up -d

# 2. backend
cd backend
./mvnw spring-boot:run          # http://localhost:8080
```

- Swagger UI: <http://localhost:8080/swagger-ui.html>, OpenAPI JSON: `/v3/api-docs`
- Development logins (from `ddl/seed.sql`, see `ddl/README.md`):
  `HR_ADMIN / admin123` (ADMIN), `ALICE / manager123`, `HR_DEV / manager123` (MANAGER),
  `EMPLOYEE / employee123` (EMPLOYEE)

```bash
TOKEN=$(curl -s localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"HR_ADMIN","password":"admin123"}' | jq -r .token)
curl -H "Authorization: Bearer $TOKEN" localhost:8080/api/auth/me
```

### Configuration (environment variables)

| Variable | Development default | Meaning |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}` | JDBC URL (overrides the three parts) |
| `POSTGRES_HOST` / `POSTGRES_PORT` / `POSTGRES_DB` | `localhost` / `5432` / `hr` | same names as `docker-compose.yml` |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | `hr` / `hr_dev_password` | database login |
| `JWT_SECRET` | a development-only value | HS256 signing key, at least 32 characters. **Always set it outside local development** |
| `JWT_EXPIRATION_MINUTES` | `480` | token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | comma-separated frontend origins |
| `SERVER_PORT` | `8080` | HTTP port |
| `PURGE_ENABLED` / `PURGE_CRON` | `false` / `0 0 3 * * *` | scheduled replacement of `sql/purge_tasks.sql` (deletes every request, hence off by default) |
| `HR_SECURITY_SEEDPASSWORDS_<USERNAME>` | unset | optional: sets the password of that `app_users` row at start-up |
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

_To be filled in by the slice._

### hr-crud

_To be filled in by the slice._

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

## Assumptions (scaffold)

| # | Assumption | Reference |
|---|---|---|
| B-1 | Every route except login and the OpenAPI documents requires a valid token; the APEX public pages are not public in the target | DISCOVERY 12, S1 |
| B-2 | The scaffold enforces authentication only. Role restrictions are declared by each slice with `@PreAuthorize`, following the permission matrix; HR and request data stay readable and writable by every authenticated role where the matrix says so | DISCOVERY 5.3, S2 |
| B-3 | The token carries user id, user name and role; a role change or a disabled account takes effect at the next login (token lifetime 8 hours by default) | DISCOVERY 12 |
| B-4 | User names are compared in upper case, as APEX does; a failed login always answers 401 "Invalid Login Credentials" without saying which part was wrong | DISCOVERY 5 |
| B-5 | `GET /api/auth/me` returns the identity inside the token. The richer `/api/me` (linked employee, navigation and permission descriptor) belongs to the dashboard-reporting slice | DISCOVERY 12.4 |
| B-6 | The purge job is configured (`hr.purge.*`) but implemented by the requests-workflow slice; it is disabled by default | ddl P1-5 |
