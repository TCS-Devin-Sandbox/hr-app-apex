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

_To be filled in by the slice._

### requests-workflow

_To be filled in by the slice._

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
