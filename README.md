# HR APEX Application

This repository contains an Oracle APEX application built on the Oracle HR sample schema. 

## Live Demo (read only)

[HR App Demo](https://gb6b1483a83d755-weblogicdb19c.adb.eu-milan-1.oraclecloudapps.com/ords/r/hr_dev/hr-app/home?session=13130930594656) 🚀

## Exports

`export/` contains the zipped APEX application exports (`f101.zip`, `f102.zip`) and their extracted contents (`export/f101/`, `export/f102/`) for inspection: the full `f<app_id>.sql` install script plus the readable YAML (pages, shared components, workflows, task definitions) under `readable/application/`.

## Modernized application

The APEX application is being replaced by a React + TypeScript frontend, a Java Spring Boot backend and a PostgreSQL
database. The legacy sources above (`export/`, `sql/`) are kept unchanged as the reference.

| Document | Content |
|---|---|
| [`DISCOVERY.md`](DISCOVERY.md) | analysis of f101 / f102, assumptions and the binding target design decisions (section 12) |
| [`MIGRATION.md`](MIGRATION.md) | mapping of every APEX component to its replacement, data-migration notes, known gaps, cutover checklist |
| [`ddl/README.md`](ddl/README.md) | column-level Oracle → PostgreSQL mapping, seed description |
| [`backend/README.md`](backend/README.md) | API conventions, endpoint details per slice, backend conventions |
| [`frontend/README.md`](frontend/README.md) | frontend layout and conventions |

### Architecture

```mermaid
flowchart LR
    U([Browser])
    subgraph FE["frontend/ - React 18 + TypeScript, Vite, MUI"]
        R["Routes and pages<br/>src/app/routes.tsx, src/features/*"]
        C["API client + JWT in localStorage<br/>src/api/client.ts"]
        R --> C
    end
    subgraph BE["backend/ - Spring Boot 3.5, Java 21"]
        S["Security filter: JWT, roles<br/>ADMIN > MANAGER > EMPLOYEE"]
        A["auth<br/>login, /api/auth/me"]
        D["dashboard<br/>KPIs, charts, calendar, /api/me"]
        H["hr<br/>employees, departments,<br/>locations, jobs, LOVs"]
        W["requests<br/>requests, workflow state machine,<br/>tasks, workflow console, purge job"]
        S --> A & D & H & W
    end
    DB[("PostgreSQL 16<br/>ddl/schema.sql<br/>HR tables, requests, app_users,<br/>workflow_*, tasks, task_*")]
    U --> R
    C -- "REST /api, JSON, Bearer token<br/>(Vite proxy in development)" --> S
    A & D & H & W -- "JPA / JDBC" --> DB
```

- The browser only talks to `/api`. In development the Vite server proxies `/api` to the backend; a production
  deployment needs a reverse proxy that does the same (not part of this repository).
- The backend is stateless: every call carries a JWT issued by `POST /api/auth/login`. There is no server session.
- `ddl/schema.sql` is the only schema definition; Hibernate runs with `ddl-auto: validate` and never changes tables.
- The APEX workflow and approval engine is replaced by a state machine in `backend/src/main/java/com/hrapp/requests/`
  that runs inside the transaction of the submit / approve / reject call.

### Repository layout

```
export/              legacy: APEX exports f101 / f102 (zips and extracted files) - not modified
sql/                 legacy: purge_tasks.sql (Oracle / APEX maintenance script) - not modified
DISCOVERY.md         phase 0: analysis and target design decisions
MIGRATION.md         phase 4: component mapping, data migration, gaps, cutover checklist
docker-compose.yml   PostgreSQL 16 for local development (loads ddl/schema.sql and ddl/seed.sql)
ddl/                 phase 1: schema.sql, seed.sql (development data and users), purge_tasks.sql (port), README.md
backend/             phase 2: Spring Boot REST API (Maven wrapper, src/main, src/test)
  src/main/java/com/hrapp/
    auth/            login, /api/auth/me
    common/          security (JWT, roles), errors, paging, configuration
    domain/          JPA entities and repositories (one per table and view)
    dashboard/       pages 1, 9, 10, 17 and /api/me (navigation, permissions)
    hr/              pages 2-6, 8, 11, 13, 14, 22 and the LOVs
    requests/        pages 7, 15, 16, 18, 19, 21, workflow state machine, purge job
  src/main/resources/application.yml
frontend/            phase 3: React client (Vite)
  src/app/           route table, shell, menu, breadcrumbs, theme
  src/auth/          login page, session, route guards
  src/api/           API client, generated types
  src/components/    DataTable, form blocks, shared UI
  src/features/      dashboard/, hr/, requests/ - one file per page
```

### Run locally

Prerequisites: Docker with the Compose plugin, a JDK 21 (`java -version`), Node.js 20 or newer with npm. Maven is not
needed; the wrapper `backend/mvnw` downloads it. Free ports: 5432, 8080, 5173.

Run the three parts from the repository root, each in its own terminal.

**1. Database** (PostgreSQL 16; the first start with an empty volume loads `ddl/schema.sql` and `ddl/seed.sql`):

```bash
docker compose up -d
docker compose ps        # wait until STATUS shows "healthy"
```

**2. Backend** (<http://localhost:8080>; Swagger UI at <http://localhost:8080/swagger-ui.html>):

```bash
cd backend
./mvnw spring-boot:run
```

It is up when the log shows `Started HrApplication`. Check from another terminal:

```bash
curl -s http://localhost:8080/api/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"HR_ADMIN","password":"admin123"}'
```

**3. Frontend** (<http://localhost:5173>):

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173> and sign in with one of the seeded development users (user names are not case-sensitive):

| Username | Password | Role | Can do |
|---|---|---|---|
| `HR_ADMIN` | `admin123` | ADMIN | everything a MANAGER can, plus the workflow console and the administrative task operations (change priority / due date, cancel, delegate any task) |
| `ALICE` | `manager123` | MANAGER | everything an EMPLOYEE can, plus the task list: claim, release, approve, reject, delegate own task, comment |
| `HR_DEV` | `manager123` | MANAGER | same as `ALICE` |
| `EMPLOYEE` | `employee123` | EMPLOYEE | all HR pages and requests, read and write (as any logged-in user of the APEX app) |

These users and passwords exist only in `ddl/seed.sql` for local development databases.

Production-like check of the frontend: `npm run build` writes `frontend/dist/`, and `npm run preview` serves it on
<http://localhost:5173> with the same `/api` proxy.

Stop and reset:

```bash
docker compose down        # stop the database, keep the data
docker compose down -v     # stop it and drop the data volume; the next "up" loads schema and seed again
```

Troubleshooting:

- Docker Hub rate limit (HTTP 429) on `postgres:16`: `docker pull mirror.gcr.io/library/postgres:16 && docker tag mirror.gcr.io/library/postgres:16 postgres:16`, then run `docker compose up -d` again.
- Maven Central unreachable or rate-limited: `MVNW_REPOURL=https://maven-central.storage-download.googleapis.com/maven2 ./mvnw spring-boot:run`
  lets the wrapper download Maven from a mirror; a mirror for the dependencies belongs in your own `~/.m2/settings.xml`.
- The schema or seed changed: the init scripts run only on an empty volume, so run `docker compose down -v` first.
- Port 5432 is taken: start the database with `POSTGRES_PORT=5433 docker compose up -d` and the backend with the same
  variable (`POSTGRES_PORT=5433 ./mvnw spring-boot:run`).

### Run the tests

| Where | Command | What it runs | Needs |
|---|---|---|---|
| `backend/` | `./mvnw verify` | unit tests (`*Test`) and integration tests (`*IT`) | Docker: Testcontainers starts its own `postgres:16` with `ddl/schema.sql` + `ddl/seed.sql`; the compose database is not used |
| `backend/` | `./mvnw test` | unit tests only | — |
| `backend/` | `./mvnw verify -Dit.test=RequestIT` | one integration test class (plus the unit tests) | Docker |
| `frontend/` | `npm test` | Vitest component and unit tests (the API is mocked) | `npm ci` |
| `frontend/` | `npm run lint`, `npm run typecheck`, `npm run build` | ESLint, TypeScript, production build | `npm ci` |

### API summary

Base path `/api`, JSON, `Authorization: Bearer <token>` on every call except the login. "all" = every authenticated
role; MANAGER includes ADMIN. Details (parameters, filters, sort properties, response bodies, error format):
[`backend/README.md`](backend/README.md) and the Swagger UI.

| Method | Path | Roles | Purpose (APEX page) |
|---|---|---|---|
| POST | `/api/auth/login` | public | sign in, returns the JWT (9999) |
| GET | `/api/auth/me` | all | identity of the token |
| GET | `/api/me` | all | identity, navigation menu and permissions of the caller (0) |
| GET | `/api/dashboard/kpis`, `/api/dashboard/employees-by-department`, `/api/dashboard/employees-by-hire-year`, `/api/dashboard/employees-by-job`, `/api/dashboard/salary-growth`, `/api/dashboard/salary-distribution` | all | Home dashboard (1) |
| GET | `/api/dashboard/drill-down` | all | Employee Drill Down (10) |
| GET | `/api/charts/employees-by-job`, `/api/charts/average-salary-by-job`, `/api/charts/salary-range-by-job` | all | Charts (9) |
| GET | `/api/calendar` | all | Calendar (17) |
| GET, POST | `/api/employees` | all | employee list (2, 22), create (3) |
| GET, PUT, PATCH, DELETE | `/api/employees/{id}` | all | read, update, single grid row, delete (3, 5, 22) |
| POST | `/api/employees/batch` | all | Quick Edit save (22) |
| GET | `/api/employees/hierarchy` | all | Employee Hierarchy (4) |
| GET | `/api/employees/{id}/hierarchy`, `/api/employees/{id}/department`, `/api/employees/{id}/job-history` | all | Employee Details (5) |
| GET, POST | `/api/departments` | all | department cards (6), create (13) |
| GET | `/api/departments/facets` | all | facet counts (6) |
| GET, PUT, DELETE | `/api/departments/{id}` | all | Department Form (13) |
| GET, POST | `/api/locations` | all | locations map rows (11), create (14) |
| GET | `/api/locations/facets` | all | facet counts (11) |
| GET, PUT, DELETE | `/api/locations/{id}` | all | Location Form (14) |
| GET | `/api/jobs`, `/api/jobs/{id}/current-employees`, `/api/jobs/{id}/past-employees` | all | Job Titles (8) |
| GET | `/api/lovs`, `/api/lovs/{name}` | all | lists of values |
| GET | `/api/countries`, `/api/regions` | all | lookups |
| GET, POST | `/api/requests` | all | request list (15); create with `?submit=false` (save as Draft) or `?submit=true` (start the workflow) (16) |
| GET, PUT, DELETE | `/api/requests/{id}` | all | read; save / submit a Draft; delete in any status (16) |
| GET | `/api/tasks` | all (EMPLOYEE gets an empty list) | task list (21) |
| GET | `/api/tasks/{id}`, `/api/tasks/{id}/history`, `/api/tasks/{id}/delegates` | MANAGER | Task Details (7) |
| GET, POST | `/api/tasks/{id}/comments` | MANAGER | task comments (7) |
| POST | `/api/tasks/{id}/claim`, `/api/tasks/{id}/release`, `/api/tasks/{id}/approve`, `/api/tasks/{id}/reject`, `/api/tasks/{id}/delegate` | MANAGER | task actions (21, 7) |
| POST | `/api/tasks/{id}/priority`, `/api/tasks/{id}/due-date`, `/api/tasks/{id}/cancel` | ADMIN | administrative task actions (7) |
| GET | `/api/workflows`, `/api/workflows/{id}`, `/api/workflows/{id}/activities/{activityId}/audit` | ADMIN | workflow console (18, 19) |
| POST | `/api/workflows/{id}/suspend`, `/api/workflows/{id}/resume`, `/api/workflows/{id}/terminate`, `/api/workflows/{id}/retry` | ADMIN | workflow actions (19) |
| PUT | `/api/workflows/{id}/variables/{staticId}` | ADMIN | update a workflow variable (19) |
| GET | `/v3/api-docs`, `/swagger-ui.html` | public | OpenAPI document and UI |

Status codes: 400 validation, 401 no or invalid token, 403 role not allowed, 404 unknown id, 409 stale `rowVersion`,
constraint violation or an operation the current state does not allow.

Request workflow in short: "Save Only" keeps a request `Draft`; "Submit Request" starts the workflow, which approves
requests of one day (or with an end date before the start date) automatically and creates one approval task for longer
ones (`Under Review`); a MANAGER or ADMIN approves or rejects the task. This is the legacy behaviour, including the
automatic approval.

### Configuration

Nothing secret is committed; the defaults are for local development only.

Database container (`docker-compose.yml`, from the environment or an uncommitted `.env` file next to it):

| Variable | Dev default | Meaning |
|---|---|---|
| `POSTGRES_DB` | `hr` | database name |
| `POSTGRES_USER` | `hr` | database user |
| `POSTGRES_PASSWORD` | `hr_dev_password` | database password |
| `POSTGRES_PORT` | `5432` | host port |

Backend (`backend/src/main/resources/application.yml`, environment variables):

| Variable | Dev default | Meaning |
|---|---|---|
| `DB_URL` | built from the three variables below | JDBC URL; overrides host, port and database |
| `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB` | `localhost`, `5432`, `hr` | parts of the JDBC URL |
| `POSTGRES_USER`, `POSTGRES_PASSWORD` | `hr`, `hr_dev_password` | database login |
| `JWT_SECRET` | a development-only value | HS256 signing key, at least 32 characters. **Always set it outside local development** |
| `JWT_EXPIRATION_MINUTES` | `480` | token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | comma-separated origins allowed to call the API directly |
| `SERVER_PORT` | `8080` | HTTP port |
| `PURGE_ENABLED` | `false` | `true` schedules the port of `sql/purge_tasks.sql`, which deletes **every** request and all workflow / task rows |
| `PURGE_CRON` | `0 0 3 * * *` | schedule of the purge job (Spring cron) |
| `SQL_LOG_LEVEL` | `warn` | `debug` logs the SQL statements |
| `SPRING_APPLICATION_JSON` with `hr.security.seed-passwords` | unset | optional: sets the password of existing `app_users` rows at start-up, e.g. `SPRING_APPLICATION_JSON='{"hr":{"security":{"seed-passwords":{"HR_ADMIN":"new-password"}}}}'` |

Frontend (`frontend/.env.local`, see `frontend/.env.example`):

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | base URL the browser calls |
| `VITE_BACKEND_URL` | `http://localhost:8080` | where the Vite dev / preview server proxies `/api` to |
