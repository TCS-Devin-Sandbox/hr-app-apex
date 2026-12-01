# HR APEX Application

This repository contains an Oracle APEX application built on the Oracle HR sample schema. 

## Live Demo (read only)

[HR App Demo](https://gb6b1483a83d755-weblogicdb19c.adb.eu-milan-1.oraclecloudapps.com/ords/r/hr_dev/hr-app/home?session=13130930594656) 🚀

## Exports

`export/` contains the zipped APEX application exports (`f101.zip`, `f102.zip`) and their extracted contents (`export/f101/`, `export/f102/`) for inspection: the full `f<app_id>.sql` install script plus the readable YAML (pages, shared components, workflows, task definitions) under `readable/application/`.

## Modernized application

The target uses f101 as its working baseline (A1); f102 remains a reference for differences. See [MIGRATION.md](MIGRATION.md) for the component mapping, proposed data load, and cutover gates.

```mermaid
flowchart LR
    Browser["Angular 21 SPA<br/>standalone routes, reactive forms, SCSS"]
    API["Java 21 / Spring Boot 3.3<br/>REST + Spring Security / JWT"]
    Service["Transactional services<br/>request workflow and purge scheduler"]
    PG[("PostgreSQL 14+<br/>JPA / Flyway")]
    Browser -->|JSON over /api| API --> Service --> PG
```

| Path | Purpose |
|---|---|
| [`export/`](export/) and [`sql/`](sql/) | Unchanged APEX sources and Oracle maintenance script |
| [`backend/`](backend/) | Maven Spring Boot API, rules, scheduler and tests |
| [`frontend/`](frontend/) | Angular CLI app and Jasmine/Karma tests |
| [`ddl/`](ddl/) and [`docker-compose.yml`](docker-compose.yml) | Local PostgreSQL bootstrap (includes demo data) |
| [`docs/`](docs/) | API contract, manifests, traceability, schema decisions, and visual simulation |
| [`tools/`](tools/) | Export readers and migration checks |

### Run locally

Install Java 21, Maven 3.6.3+, Node.js 22.12+ on the 22.x line with npm, Docker with Compose v2+, and OpenSSL. Chrome or Chromium is needed for the frontend tests. Compose runs PostgreSQL 16; keep the ports 5432, 8080 and 4200 available for the commands below.

From the repository root:

```bash
cp .env.example .env  # first run only; edit the local database password before continuing
docker compose up -d --wait
set -a
. ./.env
set +a

# Compose initializes the schema and demo rows before Spring starts.
export SPRING_FLYWAY_BASELINE_ON_MIGRATE=true
export SPRING_PROFILES_ACTIVE=dev
export JWT_SECRET="$(openssl rand -hex 32)"
export DEV_HR_ADMIN_PASSWORD="$(openssl rand -hex 24)"
export DEV_ALICE_PASSWORD="$(openssl rand -hex 24)"
export DEV_EMPLOYEE_PASSWORD="$(openssl rand -hex 24)"
mvn -f backend/pom.xml spring-boot:run
```

Baseline at V1 **only** for a verified Compose/V1 schema, not an arbitrary existing database. For an empty PostgreSQL database provisioned outside this Compose bootstrap, leave `SPRING_FLYWAY_BASELINE_ON_MIGRATE` unset so Flyway executes V1 onward. The purge job defaults to disabled; do not enable it for this walkthrough.

The [dev profile](backend/src/main/resources/application-dev.yml) and [dev-only account seeder](backend/src/main/java/com/tcs/hr/security/SeedPasswordOverride.java) provision these local test users when the given password variable is nonblank. There are no fixed test passwords; use the values from your local shell. The mapping is **ASSUMPTION A2/A10**, not production policy.

| Username | Role | Password from |
|---|---|---|
| `HR_ADMIN` | ADMIN | `DEV_HR_ADMIN_PASSWORD` |
| `ALICE` | MANAGER | `DEV_ALICE_PASSWORD` |
| `EMPLOYEE` | EMPLOYEE | `DEV_EMPLOYEE_PASSWORD` |
| `HR_DEV` (optional alternate) | MANAGER | `DEV_HR_DEV_PASSWORD` (set before startup if needed) |

Never activate `dev` on a shared or production database. The local `.env` is for Compose/database settings, not checked-in credentials.

In another terminal, from the repository root:

```bash
cd frontend
npm ci
npm start
```

Open <http://localhost:4200/>. The [Angular dev proxy](frontend/proxy.conf.json) sends `/api` to <http://localhost:8080>. Swagger UI is at <http://localhost:8080/swagger-ui.html>. Stop the app processes and run `docker compose down` from the root when done; this keeps the named data volume.

### API summary

See the [API contract](docs/api-contract.md) for exact paths, fields, access and per-operation checks. Date values travel as ISO-8601, and authenticated calls use `Authorization: Bearer <token>`. Access below is the contract minimum, not a substitute for task ownership and other guards.

| Method | Path | Minimum access |
|---|---|---|
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | EMPLOYEE |
| `GET` | `/api/me` | EMPLOYEE |
| `GET` | `/api/dashboard/kpis` | Public |
| `GET` | `/api/dashboard/employees-by-department` | Public |
| `GET` | `/api/dashboard/employees-by-hire-year` | Public |
| `GET` | `/api/dashboard/employees-by-job` | Public |
| `GET` | `/api/dashboard/salary-growth` | Public |
| `GET` | `/api/dashboard/salary-distribution` | Public |
| `GET` | `/api/dashboard/drill-down` | Public |
| `GET` | `/api/charts/employees-by-job` | Public |
| `GET` | `/api/charts/average-salary-by-job` | Public |
| `GET` | `/api/charts/salary-range-by-job` | Public |
| `GET` | `/api/calendar` | Public |
| `GET` | `/api/employees` | Public |
| `POST` | `/api/employees` | EMPLOYEE |
| `GET` | `/api/employees/{id}` | Public |
| `PUT` | `/api/employees/{id}` | EMPLOYEE |
| `PATCH` | `/api/employees/{id}` | EMPLOYEE |
| `DELETE` | `/api/employees/{id}` | EMPLOYEE |
| `POST` | `/api/employees/batch` | EMPLOYEE |
| `GET` | `/api/employees/hierarchy` | Public |
| `GET` | `/api/employees/{id}/hierarchy` | Public |
| `GET` | `/api/employees/{id}/department` | Public |
| `GET` | `/api/employees/{id}/job-history` | Public |
| `GET` | `/api/departments` | Public |
| `GET` | `/api/departments/facets` | Public |
| `POST` | `/api/departments` | EMPLOYEE |
| `GET` | `/api/departments/{id}` | Public |
| `PUT` | `/api/departments/{id}` | EMPLOYEE |
| `DELETE` | `/api/departments/{id}` | EMPLOYEE |
| `GET` | `/api/locations` | Public |
| `GET` | `/api/locations/facets` | Public |
| `POST` | `/api/locations` | EMPLOYEE |
| `GET` | `/api/locations/{id}` | Public |
| `PUT` | `/api/locations/{id}` | EMPLOYEE |
| `DELETE` | `/api/locations/{id}` | EMPLOYEE |
| `GET` | `/api/jobs` | Public |
| `GET` | `/api/jobs/{id}/current-employees` | Public |
| `GET` | `/api/jobs/{id}/past-employees` | Public |
| `GET` | `/api/lovs` | EMPLOYEE |
| `GET` | `/api/lovs/{name}` | EMPLOYEE |
| `GET` | `/api/countries` | EMPLOYEE |
| `GET` | `/api/regions` | EMPLOYEE |
| `GET` | `/api/requests` | Public |
| `GET` | `/api/requests/{id}` | Public |
| `GET` | `/api/requests/{id}/history` | EMPLOYEE |
| `POST` | `/api/requests` | EMPLOYEE |
| `PUT` | `/api/requests/{id}` | EMPLOYEE |
| `DELETE` | `/api/requests/{id}` | EMPLOYEE |
| `GET` | `/api/tasks` | Authenticated |
| `GET` | `/api/tasks/{id}` | Task participant |
| `POST` | `/api/tasks/{id}/claim` | MANAGER |
| `POST` | `/api/tasks/{id}/release` | MANAGER |
| `POST` | `/api/tasks/{id}/approve` | MANAGER |
| `POST` | `/api/tasks/{id}/reject` | MANAGER |
| `POST` | `/api/tasks/{id}/delegate` | MANAGER |
| `POST` | `/api/tasks/{id}/priority` | ADMIN |
| `POST` | `/api/tasks/{id}/due-date` | ADMIN |
| `POST` | `/api/tasks/{id}/cancel` | ADMIN |
| `POST` | `/api/tasks/{id}/request-information` | MANAGER who owns the task |
| `POST` | `/api/tasks/{id}/submit-information` | Authenticated task initiator |
| `POST` | `/api/tasks/{id}/invite-participant` | ADMIN |
| `POST` | `/api/tasks/{id}/remove-participant` | ADMIN |
| `POST` | `/api/tasks/{id}/update-parameter` | ADMIN or MANAGER who owns the task |
| `GET` | `/api/tasks/{id}/comments` | Task participant |
| `POST` | `/api/tasks/{id}/comments` | MANAGER |
| `GET` | `/api/tasks/{id}/history` | MANAGER |
| `GET` | `/api/tasks/{id}/delegates` | MANAGER |
| `GET` | `/api/workflows` | ADMIN |
| `GET` | `/api/workflows/{id}` | ADMIN |
| `GET` | `/api/workflows/{id}/activities/{activityId}/audit` | ADMIN |
| `POST` | `/api/workflows/{id}/suspend` | ADMIN |
| `POST` | `/api/workflows/{id}/resume` | ADMIN |
| `POST` | `/api/workflows/{id}/terminate` | ADMIN |
| `POST` | `/api/workflows/{id}/retry` | ADMIN |
| `PUT` | `/api/workflows/{id}/variables/{staticId}` | ADMIN |
| `GET` | `/v3/api-docs` | Public |
| `GET` | `/swagger-ui.html` | Public |

### Tests and checks

From the repository root:

```bash
mvn -f backend/pom.xml test    # JUnit unit tests
mvn -f backend/pom.xml verify  # Unit + Testcontainers PostgreSQL integration tests (Docker running)
node tools/check-migration.mjs
node tools/check-fe.mjs
node tools/build-migration-map.mjs --check
```

For the Angular suite (set `CHROME_BIN` if Chrome/Chromium is not discovered):

```bash
cd frontend
npm ci
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

See [DISCOVERY.md](DISCOVERY.md) for export evidence and [the standalone simulation](docs/simulation/index.html) for a sample-data preview, not a live test.
