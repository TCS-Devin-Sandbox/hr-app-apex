# ddl/ — PostgreSQL schema, seed and purge (Phase 1)

PostgreSQL 16 port of the Oracle schema behind the APEX applications f101 / f102, following
`DISCOVERY.md` section 6 (legacy columns) and section 12.1 (binding target table list).

| File | Purpose |
|---|---|
| `schema.sql` | tables, views, constraints, indexes, the `requests.updated` trigger. For a fresh database; safe to run again (`IF NOT EXISTS` / `OR REPLACE`) |
| `seed.sql` | development data, loaded after the schema into a fresh database (not re-runnable) |
| `purge_tasks.sql` | port of `sql/purge_tasks.sql` |
| `../docker-compose.yml` | PostgreSQL 16 with `schema.sql` and `seed.sql` loaded through `/docker-entrypoint-initdb.d` |

## Run locally

```bash
docker compose up -d          # first start with an empty volume loads schema + seed
docker compose ps             # wait for "healthy"
psql -h localhost -U hr -d hr # password: hr_dev_password
docker compose down -v        # stop and drop the data volume
```

Connection settings come from the environment (or an uncommitted `.env` file next to `docker-compose.yml`):

| Variable | Dev default |
|---|---|
| `POSTGRES_DB` | `hr` |
| `POSTGRES_USER` | `hr` |
| `POSTGRES_PASSWORD` | `hr_dev_password` |
| `POSTGRES_PORT` (host port) | `5432` |

The init scripts run only when the data volume is empty. After changing `schema.sql` or `seed.sql`, run `docker compose down -v` and start again.

### Development logins (seed)

`app_users.password_hash` holds BCrypt hashes (`$2a$`, cost 10) only. The development passwords behind the seeded hashes:

| Username (stored upper case) | Role | Dev password |
|---|---|---|
| `HR_ADMIN` | ADMIN | `admin123` |
| `ALICE` | MANAGER | `manager123` |
| `HR_DEV` | MANAGER | `manager123` |
| `EMPLOYEE` | EMPLOYEE | `employee123` |

These are for local development databases only.

## Type mapping rules

| Oracle | PostgreSQL | Used for |
|---|---|---|
| `NUMBER(p)`, `NUMBER` used as id | `integer` | HR keys and whole numbers |
| `NUMBER` generated id of a custom / new table | `bigint` | `requests.request_id` and all ids of the new tables |
| `NUMBER(p,s)` | `numeric(p,s)` | salary, commission, coordinates |
| `VARCHAR2(n)` | `varchar(n)` | all strings |
| `CHAR(2)` | `char(2)` | `country_id` |
| `DATE` without time semantics | `date` | hire date, request and job history dates |
| `DATE` with time | `timestamp` | `requests.created`, `requests.updated` |
| sequence (and trigger) | `GENERATED ALWAYS AS IDENTITY`, sequence name, start and increment kept | generated keys |
| `SYSDATE` | `now()` | defaults and the `updated` trigger |
| APEX `Y`/`N` flags | `boolean` | `is_visible`, `is_updatable`, `enabled` |

Names are lower case. Constraint and index names are the standard HR names in lower case.

## Column mapping, legacy tables

"Oracle type" is the type recorded in `DISCOVERY.md` section 6 (standard HR sample schema, confirmed by the export where possible; the export contains no DDL).

### regions

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| region_id | NUMBER | integer | PK `reg_id_pk` (no sequence in HR, read-only in the app) |
| region_name | VARCHAR2(25) | varchar(25) | |

### countries

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| country_id | CHAR(2) | char(2) | PK `country_c_id_pk` |
| country_name | VARCHAR2(60) | varchar(60) | (D9) |
| region_id | NUMBER | integer | FK `countr_reg_fk` → regions |

### locations

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| location_id | NUMBER(4), `LOCATIONS_SEQ` (3300, +100, max 9900) | integer GENERATED ALWAYS AS IDENTITY (`locations_seq`, same start, step, max) | PK `loc_id_pk` |
| street_address | VARCHAR2(40) | varchar(40) | |
| postal_code | VARCHAR2(12) | varchar(12) | |
| city | VARCHAR2(30) | varchar(30) | NOT NULL |
| state_province | VARCHAR2(25) | varchar(25) | |
| country_id | CHAR(2) | char(2) | FK `loc_c_id_fk` → countries |
| latitude | NUMBER (precision unknown) | numeric(9,6) | not in standard HR (D8) |
| longitude | NUMBER (precision unknown) | numeric(9,6) | not in standard HR (D8) |

### departments

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| department_id | NUMBER(4), `DEPARTMENTS_SEQ` (280, +10, max 9990) | integer GENERATED ALWAYS AS IDENTITY (`departments_seq`, same start, step, max) | PK `dept_id_pk` |
| department_name | VARCHAR2(30) | varchar(30) | NOT NULL |
| manager_id | NUMBER(6) | integer | FK `dept_mgr_fk` → employees |
| location_id | NUMBER(4) | integer | FK `dept_loc_fk` → locations |

### jobs

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| job_id | VARCHAR2(10) | varchar(10) | PK `job_id_pk` |
| job_title | VARCHAR2(35) | varchar(35) | NOT NULL |
| min_salary | NUMBER(6) | integer | |
| max_salary | NUMBER(6) | integer | |

### employees

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| employee_id | NUMBER(6), `EMPLOYEES_SEQ` (207, +1) | integer GENERATED ALWAYS AS IDENTITY (`employees_seq`, start 207) | PK `emp_emp_id_pk` |
| first_name | VARCHAR2(20) | varchar(20) | |
| last_name | VARCHAR2(25) | varchar(25) | NOT NULL |
| email | VARCHAR2(25) | varchar(25) | NOT NULL, UNIQUE `emp_email_uk` |
| phone_number | VARCHAR2(20) | varchar(20) | |
| hire_date | DATE | date | NOT NULL |
| job_id | VARCHAR2(10) | varchar(10) | NOT NULL, FK `emp_job_fk` → jobs |
| salary | NUMBER(8,2) | numeric(8,2) | CHECK `emp_salary_min` (salary > 0) |
| commission_pct | NUMBER(2,2) | numeric(2,2) | |
| manager_id | NUMBER(6) | integer | FK `emp_manager_fk` → employees |
| department_id | NUMBER(4) | integer | FK `emp_dept_fk` → departments |

### job_history

| Column | Oracle | PostgreSQL | Constraints |
|---|---|---|---|
| employee_id | NUMBER(6) | integer | PK part 1, FK `jhist_emp_fk` → employees |
| start_date | DATE | date | PK part 2 (`jhist_emp_id_st_date_pk`) |
| end_date | DATE | date | NOT NULL, CHECK `jhist_date_interval` (end_date > start_date) |
| job_id | VARCHAR2(10) | varchar(10) | NOT NULL, FK `jhist_job_fk` → jobs |
| department_id | NUMBER(4) | integer | FK `jhist_dept_fk` → departments |

### requests (custom table, no legacy DDL; inferred, D3 / D4)

| Column | Oracle (inferred) | PostgreSQL | Constraints |
|---|---|---|---|
| request_id | NUMBER, generated by the database | bigint GENERATED ALWAYS AS IDENTITY (`requests_seq`, start 1) | PK `requests_pk` |
| employee_id | NUMBER(6) | integer | NOT NULL, FK `requests_emp_fk` → employees |
| start_date | DATE | date | NOT NULL |
| end_date | DATE | date | NOT NULL; no check against start_date |
| reason | VARCHAR2(n), n unknown | varchar(50) | NOT NULL; no check on the value |
| status | VARCHAR2(n), n unknown | varchar(20) | NOT NULL DEFAULT 'Draft'; no check on the value |
| created | DATE (with time), default SYSDATE | timestamp | NOT NULL DEFAULT now() |
| updated | DATE (with time), trigger SYSDATE | timestamp | NOT NULL DEFAULT now(); trigger `requests_biu_updated` sets now() on every UPDATE |

### Views

| View | Legacy | PostgreSQL |
|---|---|---|
| `emp_hierarchy_view` | referenced by page 4, definition missing | recreated as in D6. The `CONNECT BY` of page 4 becomes a recursive query in the backend |
| `job_details_view` | referenced by page 8, definition missing | recreated as in D7; counts are `bigint`, `avg_salary` is `numeric` |

## New tables replacing APEX-managed state

No Oracle DDL exists for these; the "Replaces" column names the APEX object whose columns the pages read (`DISCOVERY.md` 12.1). All ids are `bigint GENERATED ALWAYS AS IDENTITY`; APEX `VARCHAR2` → `varchar`, APEX timestamps → `timestamp` (default `now()`), flags → `boolean`.

| Table | Replaces | Notes |
|---|---|---|
| `app_users` | APEX workspace accounts + ACL roles "Admin Role" / "User Role" | `role` CHECK in (`ADMIN`, `MANAGER`, `EMPLOYEE`), one role per user, `username` unique and upper case, `password_hash` BCrypt |
| `request_status_transitions` | the transitions drawn in the workflow definition `Request Workflow` (f101 v1.3) | reference data, see assumption P1-1 |
| `workflow_instances` | `apex_workflow.get_workflows` | `state` CHECK in (`ACTIVE`, `COMPLETED`, `SUSPENDED`, `TERMINATED`, `FAULTED`); `request_id` without FK (W10) |
| `workflow_activities` | `APEX_WORKFLOW_ACTIVITIES` | FK → workflow_instances (cascade); `state` CHECK in (`WAITING`, `COMPLETED`, `TERMINATED`, `FAULTED`) |
| `workflow_variables` | `APEX_WORKFLOW_VARIABLES` | FK → workflow_instances (cascade); `variable_type` CHECK in (`VARIABLE`, `PARAMETER`); unique (`workflow_id`, `static_id`) |
| `workflow_audit` | `APEX_WORKFLOW_AUDIT` | FK → workflow_instances (cascade); `activity_id` nullable, no FK |
| `tasks` | `APEX_TASKS` / `apex_approval.get_tasks` | FK → workflow_instances; `priority` 1..5 default 3; `state` CHECK in (`UNASSIGNED`, `ASSIGNED`, `COMPLETED`, `CANCELLED`); `outcome` CHECK in (`APPROVED`, `REJECTED`); `request_id` without FK |
| `task_parameters` | `APEX_TASK_PARAMETERS` | PK (`task_id`, `param_static_id`), FK → tasks (cascade) |
| `task_comments` | `APEX_TASK_COMMENTS` | FK → tasks (cascade) |
| `task_history` | `apex_approval.get_task_history` | FK → tasks (cascade) |

## Seed

- HR tables: the standard Oracle HR sample rows (5 regions, 25 countries, 23 locations, 27 departments, 19 jobs, 107 employees, 10 job history rows) from the current Oracle `db-sample-schemas` release (`human_resources/hr_populate.sql`, schema version 21, MIT licence), hire dates 2011–2018, as decided in D2. Converted mechanically (`TO_DATE` → `DATE` literals, multi-row inserts); `latitude` / `longitude` added with approximate city coordinates (D8).
- `app_users`: one user per role plus the second legacy approver (`DISCOVERY.md` 5.2).
- `request_status_transitions`: the eight transitions of `DISCOVERY.md` 4.2.
- `requests`: six rows covering `Draft`, `Approved` (automatic, one day), `Under Review` (task unassigned and task claimed), `Approved` and `Rejected` (by task), with matching workflow instances, activities, variables, audit rows, tasks, task parameters, history and comments. Request dates are relative to the load date.
- Identity columns are `GENERATED ALWAYS`: explicit ids are inserted with `OVERRIDING SYSTEM VALUE`, and the last block of the seed realigns every identity sequence with `setval(seq, max(id))`. After the seed the next generated ids are employees 207, departments 280, locations 3300, requests 7.

## Purge

`purge_tasks.sql` ports `sql/purge_tasks.sql`; the header of the file maps each legacy statement to its replacement. It deletes all task and workflow rows and all requests in one transaction and leaves HR data, users and transition rows alone.

## Assumptions

All assumptions of `DISCOVERY.md` section 11 apply (in particular D1–D12, S3, S7, T4, T9, W10, W15). Additions and deviations made in this phase:

| Id | Topic | Assumption |
|---|---|---|
| P1-1 | `request_status_transitions` is not in the table list of `DISCOVERY.md` 12.1 | Added because the Phase 1 brief asks for a request workflow transitions table. It holds the state diagram of section 4.2 as reference data. It is not enforced by a constraint or trigger on `requests.status`, so D3 (no check on status) still holds |
| P1-2 | `DISCOVERY.md` 12.1 names sequences; the brief asks for `GENERATED ALWAYS AS IDENTITY` | Identity columns that own sequences with the names, start values and increments of 12.1 / D5 (`employees_seq`, `departments_seq`, `locations_seq`, `requests_seq`). Because the identity is `ALWAYS`, the Quick Edit case of D5 (explicit `employee_id`) must be inserted by the backend with `OVERRIDING SYSTEM VALUE`; the sequence is not advanced by such an insert, exactly as an Oracle sequence would not be |
| P1-3 | `regions.region_id` | Plain `integer` key without identity: standard HR has no sequence for it and the application never inserts regions |
| P1-4 | `MAXVALUE` of `locations_seq` (9900) and `departments_seq` (9990) | Kept from standard HR (they reflect `NUMBER(4)`) |
| P1-5 | T9 says the purge is "run manually only"; the Phase 1 brief says it will run as a Spring `@Scheduled` task implemented in Phase 2 | The SQL here is the single definition of the purge logic. Phase 2 wraps it in a `@Scheduled` task. Since the purge deletes every request, Phase 2 should ship the schedule disabled by default and enable it by configuration, which satisfies both statements |
| P1-6 | The legacy purge removes only instances of "In Development" workflow versions | The target has one workflow version, so all workflow and task rows are removed (`DISCOVERY.md` section 8) |
| P1-7 | CHECK constraints on the new tables | Added for the value lists that 12.1 fixes (role, workflow / activity / task state, variable type, outcome, priority 1–5). None on `requests` (D3) |
| P1-8 | `ON DELETE CASCADE` | Only from the child tables of `workflow_instances` and `tasks` to their parent. No cascade on any HR table or on `requests` (D12); `tasks.workflow_id` has no cascade |
| P1-9 | `requests.updated` | Default `now()` on insert, trigger on update only, so `created` = `updated` for a new row (D4) and the seed can load historic values |
| P1-10 | `timestamp` without time zone | As fixed in 12.1; values are in the time zone of the database session, like Oracle `SYSDATE` |
| P1-11 | Texts of seeded audit / history rows (`workflow_audit.action`, `task_history.event_type`, `display_msg`) and variable labels | Not in the export. The seed uses plain values (`CREATE`, `COMPLETE_ACTIVITY`, `CLAIM`, `APPROVE`, ...) as sample data; Phase 2 defines the values the engine writes |
| P1-12 | Seed passwords | S7 asks for seed passwords from environment variables. A plain SQL seed cannot read them, so the seed stores BCrypt hashes of the dev passwords documented above; Phase 2 may override them from the environment at start-up |
| P1-13 | Region ids | The current Oracle HR release uses region ids 10–50 (older releases 1–4); the seed keeps the current release as required by D2 |
