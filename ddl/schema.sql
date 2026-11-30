-- =============================================================================
-- HR application - PostgreSQL 16 schema (Phase 1)
--
-- Port of the Oracle HR schema used by the APEX applications f101 / f102, plus
-- the tables that replace APEX-managed state (users, workflow, tasks).
-- Source of truth for every object: DISCOVERY.md section 6 (legacy columns)
-- and section 12.1 (target table list). Column-level type mapping and
-- assumptions: ddl/README.md.
--
-- Load order: schema.sql, then seed.sql. The script is written for a fresh
-- database and is safe to run again (IF NOT EXISTS / OR REPLACE everywhere);
-- it never drops or alters existing data.
--
-- Conventions
--   NUMBER(p)      -> integer (bigint for generated ids of new tables)
--   NUMBER(p,s)    -> numeric(p,s)
--   VARCHAR2(n)    -> varchar(n)          CHAR(2) -> char(2)
--   DATE           -> date, or timestamp where the legacy value carries a time
--   sequence(+trigger) -> GENERATED ALWAYS AS IDENTITY (named sequence kept)
--   SYSDATE        -> now()
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. regions (standard HR, read-only in the application)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS regions (
    region_id   integer     NOT NULL,
    region_name varchar(25),
    CONSTRAINT reg_id_pk PRIMARY KEY (region_id)
);

-- ---------------------------------------------------------------------------
-- 2. countries (standard HR, read-only)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS countries (
    country_id   char(2)     NOT NULL,
    country_name varchar(60),
    region_id    integer,
    CONSTRAINT country_c_id_pk PRIMARY KEY (country_id),
    CONSTRAINT countr_reg_fk   FOREIGN KEY (region_id) REFERENCES regions (region_id)
);

-- ---------------------------------------------------------------------------
-- 3. locations (standard HR + latitude/longitude, DISCOVERY D8)
--    Oracle: LOCATIONS_SEQ start 3300 increment 100 maxvalue 9900
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS locations (
    location_id    integer GENERATED ALWAYS AS IDENTITY
                   (SEQUENCE NAME locations_seq START WITH 3300 INCREMENT BY 100 MAXVALUE 9900),
    street_address varchar(40),
    postal_code    varchar(12),
    city           varchar(30) NOT NULL,
    state_province varchar(25),
    country_id     char(2),
    latitude       numeric(9,6),
    longitude      numeric(9,6),
    CONSTRAINT loc_id_pk   PRIMARY KEY (location_id),
    CONSTRAINT loc_c_id_fk FOREIGN KEY (country_id) REFERENCES countries (country_id)
);

-- ---------------------------------------------------------------------------
-- 4. departments (standard HR)
--    Oracle: DEPARTMENTS_SEQ start 280 increment 10 maxvalue 9990
--    dept_mgr_fk (-> employees) is added after employees exists.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
    department_id   integer GENERATED ALWAYS AS IDENTITY
                    (SEQUENCE NAME departments_seq START WITH 280 INCREMENT BY 10 MAXVALUE 9990),
    department_name varchar(30) NOT NULL,
    manager_id      integer,
    location_id     integer,
    CONSTRAINT dept_id_pk  PRIMARY KEY (department_id),
    CONSTRAINT dept_loc_fk FOREIGN KEY (location_id) REFERENCES locations (location_id)
);

-- ---------------------------------------------------------------------------
-- 5. jobs (standard HR, read-only)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS jobs (
    job_id     varchar(10) NOT NULL,
    job_title  varchar(35) NOT NULL,
    min_salary integer,
    max_salary integer,
    CONSTRAINT job_id_pk PRIMARY KEY (job_id)
);

-- ---------------------------------------------------------------------------
-- 6. employees (standard HR)
--    Oracle: EMPLOYEES_SEQ start 207 increment 1
--    Quick Edit (page 22) may supply an explicit employee_id (D5): the backend
--    then has to insert with OVERRIDING SYSTEM VALUE.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
    employee_id    integer GENERATED ALWAYS AS IDENTITY
                   (SEQUENCE NAME employees_seq START WITH 207 INCREMENT BY 1),
    first_name     varchar(20),
    last_name      varchar(25) NOT NULL,
    email          varchar(25) NOT NULL,
    phone_number   varchar(20),
    hire_date      date        NOT NULL,
    job_id         varchar(10) NOT NULL,
    salary         numeric(8,2),
    commission_pct numeric(2,2),
    manager_id     integer,
    department_id  integer,
    CONSTRAINT emp_emp_id_pk  PRIMARY KEY (employee_id),
    CONSTRAINT emp_email_uk   UNIQUE (email),
    CONSTRAINT emp_salary_min CHECK (salary > 0),
    CONSTRAINT emp_dept_fk    FOREIGN KEY (department_id) REFERENCES departments (department_id),
    CONSTRAINT emp_job_fk     FOREIGN KEY (job_id)        REFERENCES jobs (job_id),
    CONSTRAINT emp_manager_fk FOREIGN KEY (manager_id)    REFERENCES employees (employee_id)
);

-- departments.manager_id -> employees (circular reference, as in Oracle HR)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint
                    WHERE conname = 'dept_mgr_fk' AND conrelid = 'departments'::regclass) THEN
        ALTER TABLE departments
            ADD CONSTRAINT dept_mgr_fk FOREIGN KEY (manager_id) REFERENCES employees (employee_id);
    END IF;
END
$$;

-- ---------------------------------------------------------------------------
-- 7. job_history (standard HR, seed-only / read-only, D10)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_history (
    employee_id   integer     NOT NULL,
    start_date    date        NOT NULL,
    end_date      date        NOT NULL,
    job_id        varchar(10) NOT NULL,
    department_id integer,
    CONSTRAINT jhist_emp_id_st_date_pk PRIMARY KEY (employee_id, start_date),
    CONSTRAINT jhist_date_interval     CHECK (end_date > start_date),
    CONSTRAINT jhist_emp_fk  FOREIGN KEY (employee_id)   REFERENCES employees (employee_id),
    CONSTRAINT jhist_job_fk  FOREIGN KEY (job_id)        REFERENCES jobs (job_id),
    CONSTRAINT jhist_dept_fk FOREIGN KEY (department_id) REFERENCES departments (department_id)
);

-- ---------------------------------------------------------------------------
-- 8. requests (custom table, no legacy DDL: inferred, D3 / D4)
--    Deliberately NO check on end_date >= start_date, reason or status: the
--    legacy application has none and the auto-approval of a request whose end
--    date is before its start date must survive (quirk 1, W3).
--    created / updated: Oracle DATE with time, maintained by the database.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS requests (
    request_id  bigint GENERATED ALWAYS AS IDENTITY
                (SEQUENCE NAME requests_seq START WITH 1 INCREMENT BY 1),
    employee_id integer     NOT NULL,
    start_date  date        NOT NULL,
    end_date    date        NOT NULL,
    reason      varchar(50) NOT NULL,
    status      varchar(20) NOT NULL DEFAULT 'Draft',
    created     timestamp   NOT NULL DEFAULT now(),
    updated     timestamp   NOT NULL DEFAULT now(),
    CONSTRAINT requests_pk     PRIMARY KEY (request_id),
    CONSTRAINT requests_emp_fk FOREIGN KEY (employee_id) REFERENCES employees (employee_id)
);

-- updated = time of every later update, including workflow status changes (D4)
CREATE OR REPLACE FUNCTION requests_set_updated() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated := now();
    RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS requests_biu_updated ON requests;
CREATE TRIGGER requests_biu_updated
    BEFORE UPDATE ON requests
    FOR EACH ROW EXECUTE FUNCTION requests_set_updated();

-- ---------------------------------------------------------------------------
-- 9. emp_hierarchy_view (definition missing in the export, D6)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW emp_hierarchy_view AS
SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee_name,
       e.manager_id,
       j.job_title
  FROM employees e
  JOIN jobs j ON j.job_id = e.job_id;

-- ---------------------------------------------------------------------------
-- 10. job_details_view (definition missing in the export, D7)
--     min/avg/max_salary are aggregates of the current employees' salary.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW job_details_view AS
SELECT j.job_id,
       j.job_title,
       (SELECT count(*) FROM employees e    WHERE e.job_id = j.job_id) AS current_employees,
       (SELECT count(*) FROM job_history h  WHERE h.job_id = j.job_id) AS past_employees,
       (SELECT min(e.salary) FROM employees e WHERE e.job_id = j.job_id) AS min_salary,
       (SELECT avg(e.salary) FROM employees e WHERE e.job_id = j.job_id) AS avg_salary,
       (SELECT max(e.salary) FROM employees e WHERE e.job_id = j.job_id) AS max_salary
  FROM jobs j;

-- ---------------------------------------------------------------------------
-- 11. app_users (new; replaces APEX workspace accounts + ACL roles, S3 / S7)
--     One role per user. username is stored upper case (APEX user names are
--     case-insensitive). password_hash is a BCrypt hash.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_users (
    user_id       bigint GENERATED ALWAYS AS IDENTITY,
    username      varchar(100) NOT NULL,
    password_hash varchar(100) NOT NULL,
    role          varchar(20)  NOT NULL,
    enabled       boolean      NOT NULL DEFAULT true,
    CONSTRAINT app_users_pk          PRIMARY KEY (user_id),
    CONSTRAINT app_users_username_uk UNIQUE (username),
    CONSTRAINT app_users_username_ck CHECK (username = upper(username)),
    CONSTRAINT app_users_role_ck     CHECK (role IN ('ADMIN', 'MANAGER', 'EMPLOYEE'))
);

-- ---------------------------------------------------------------------------
-- 12. request_status_transitions (new; reference data)
--     The allowed moves of requests.status, i.e. the state diagram of
--     DISCOVERY 4.2 as rows. from_status NULL = request does not exist yet.
--     It documents and drives the workflow; it is NOT enforced by a constraint
--     on requests (D3).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS request_status_transitions (
    transition_id      bigint GENERATED ALWAYS AS IDENTITY,
    from_status        varchar(20),
    to_status          varchar(20)  NOT NULL,
    trigger_type       varchar(20)  NOT NULL,
    activity_static_id varchar(50),
    condition_text     varchar(400),
    CONSTRAINT request_status_transitions_pk PRIMARY KEY (transition_id),
    CONSTRAINT request_status_transitions_uk
        UNIQUE NULLS NOT DISTINCT (from_status, to_status, trigger_type),
    CONSTRAINT request_status_transitions_trigger_ck
        CHECK (trigger_type IN ('USER', 'WORKFLOW', 'TASK'))
);

-- ---------------------------------------------------------------------------
-- 13. workflow_instances (new; replaces apex_workflow.get_workflows, T4)
--     request_id has no foreign key on purpose: a request can be deleted in
--     any status and its workflow instance stays (W10).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflow_instances (
    workflow_id       bigint GENERATED ALWAYS AS IDENTITY,
    workflow_def_name varchar(100) NOT NULL DEFAULT 'Request Workflow',
    workflow_version  varchar(20)  NOT NULL DEFAULT '1.3',
    title             varchar(400),
    initiator         varchar(100),
    state             varchar(20)  NOT NULL DEFAULT 'ACTIVE',
    request_id        bigint,
    created_on        timestamp    NOT NULL DEFAULT now(),
    last_updated_on   timestamp    NOT NULL DEFAULT now(),
    CONSTRAINT workflow_instances_pk PRIMARY KEY (workflow_id),
    CONSTRAINT workflow_instances_state_ck
        CHECK (state IN ('ACTIVE', 'COMPLETED', 'SUSPENDED', 'TERMINATED', 'FAULTED'))
);

-- ---------------------------------------------------------------------------
-- 14. workflow_activities (new; replaces APEX_WORKFLOW_ACTIVITIES)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflow_activities (
    activity_id   bigint GENERATED ALWAYS AS IDENTITY,
    workflow_id   bigint       NOT NULL,
    static_id     varchar(50)  NOT NULL,
    name          varchar(100) NOT NULL,
    type          varchar(50)  NOT NULL,
    state         varchar(20)  NOT NULL,
    error_message varchar(4000),
    start_time    timestamp,
    end_time      timestamp,
    retry_count   integer      NOT NULL DEFAULT 0,
    due_on        timestamp,
    CONSTRAINT workflow_activities_pk PRIMARY KEY (activity_id),
    CONSTRAINT workflow_activities_wf_fk FOREIGN KEY (workflow_id)
        REFERENCES workflow_instances (workflow_id) ON DELETE CASCADE,
    CONSTRAINT workflow_activities_state_ck
        CHECK (state IN ('WAITING', 'COMPLETED', 'TERMINATED', 'FAULTED'))
);

-- ---------------------------------------------------------------------------
-- 15. workflow_variables (new; replaces APEX_WORKFLOW_VARIABLES)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflow_variables (
    variable_id   bigint GENERATED ALWAYS AS IDENTITY,
    workflow_id   bigint       NOT NULL,
    static_id     varchar(50)  NOT NULL,
    label         varchar(100),
    variable_type varchar(20)  NOT NULL,
    data_type     varchar(20),
    value         varchar(4000),
    CONSTRAINT workflow_variables_pk PRIMARY KEY (variable_id),
    CONSTRAINT workflow_variables_uk UNIQUE (workflow_id, static_id),
    CONSTRAINT workflow_variables_wf_fk FOREIGN KEY (workflow_id)
        REFERENCES workflow_instances (workflow_id) ON DELETE CASCADE,
    CONSTRAINT workflow_variables_type_ck CHECK (variable_type IN ('VARIABLE', 'PARAMETER'))
);

-- ---------------------------------------------------------------------------
-- 16. workflow_audit (new; replaces APEX_WORKFLOW_AUDIT)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflow_audit (
    audit_id    bigint GENERATED ALWAYS AS IDENTITY,
    workflow_id bigint      NOT NULL,
    activity_id bigint,
    action      varchar(50) NOT NULL,
    display_msg varchar(4000),
    created_by  varchar(100),
    created_on  timestamp   NOT NULL DEFAULT now(),
    CONSTRAINT workflow_audit_pk PRIMARY KEY (audit_id),
    CONSTRAINT workflow_audit_wf_fk FOREIGN KEY (workflow_id)
        REFERENCES workflow_instances (workflow_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------------
-- 17. tasks (new; replaces APEX_TASKS / apex_approval.get_tasks)
--     request_id has no foreign key (W10). workflow_id has no ON DELETE
--     CASCADE: the purge deletes tasks explicitly.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tasks (
    task_id         bigint GENERATED ALWAYS AS IDENTITY,
    workflow_id     bigint,
    activity_id     bigint,
    task_def_name   varchar(100) NOT NULL DEFAULT 'Request Approval',
    task_type       varchar(20)  NOT NULL DEFAULT 'APPROVAL',
    subject         varchar(400),
    request_id      bigint,
    initiator       varchar(100),
    actual_owner    varchar(100),
    priority        integer      NOT NULL DEFAULT 3,
    due_on          timestamp,
    state           varchar(20)  NOT NULL DEFAULT 'UNASSIGNED',
    outcome         varchar(20),
    created_on      timestamp    NOT NULL DEFAULT now(),
    last_updated_on timestamp    NOT NULL DEFAULT now(),
    CONSTRAINT tasks_pk PRIMARY KEY (task_id),
    CONSTRAINT tasks_wf_fk FOREIGN KEY (workflow_id) REFERENCES workflow_instances (workflow_id),
    CONSTRAINT tasks_priority_ck CHECK (priority BETWEEN 1 AND 5),
    CONSTRAINT tasks_state_ck
        CHECK (state IN ('UNASSIGNED', 'ASSIGNED', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT tasks_outcome_ck CHECK (outcome IN ('APPROVED', 'REJECTED'))
);

-- ---------------------------------------------------------------------------
-- 18. task_parameters (new; replaces APEX_TASK_PARAMETERS)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS task_parameters (
    task_id         bigint       NOT NULL,
    param_static_id varchar(50)  NOT NULL,
    param_label     varchar(100),
    param_value     varchar(4000),
    is_visible      boolean      NOT NULL DEFAULT true,
    is_updatable    boolean      NOT NULL DEFAULT false,
    CONSTRAINT task_parameters_pk PRIMARY KEY (task_id, param_static_id),
    CONSTRAINT task_parameters_task_fk FOREIGN KEY (task_id)
        REFERENCES tasks (task_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------------
-- 19. task_comments (new; replaces APEX_TASK_COMMENTS)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS task_comments (
    comment_id bigint GENERATED ALWAYS AS IDENTITY,
    task_id    bigint        NOT NULL,
    text       varchar(4000) NOT NULL,
    created_by varchar(100),
    created_on timestamp     NOT NULL DEFAULT now(),
    CONSTRAINT task_comments_pk PRIMARY KEY (comment_id),
    CONSTRAINT task_comments_task_fk FOREIGN KEY (task_id)
        REFERENCES tasks (task_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------------
-- 20. task_history (new; replaces apex_approval.get_task_history)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS task_history (
    history_id      bigint GENERATED ALWAYS AS IDENTITY,
    task_id         bigint      NOT NULL,
    event_type      varchar(50) NOT NULL,
    display_msg     varchar(4000),
    event_creator   varchar(100),
    event_timestamp timestamp   NOT NULL DEFAULT now(),
    CONSTRAINT task_history_pk PRIMARY KEY (history_id),
    CONSTRAINT task_history_task_fk FOREIGN KEY (task_id)
        REFERENCES tasks (task_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------------
-- Indexes. The first block mirrors the standard HR indexes; the second covers
-- the foreign keys and filters of the new tables.
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS countr_reg_ix          ON countries (region_id);
CREATE INDEX IF NOT EXISTS loc_city_ix            ON locations (city);
CREATE INDEX IF NOT EXISTS loc_state_province_ix  ON locations (state_province);
CREATE INDEX IF NOT EXISTS loc_country_ix         ON locations (country_id);
CREATE INDEX IF NOT EXISTS dept_location_ix       ON departments (location_id);
CREATE INDEX IF NOT EXISTS dept_manager_ix        ON departments (manager_id);
CREATE INDEX IF NOT EXISTS emp_department_ix      ON employees (department_id);
CREATE INDEX IF NOT EXISTS emp_job_ix             ON employees (job_id);
CREATE INDEX IF NOT EXISTS emp_manager_ix         ON employees (manager_id);
CREATE INDEX IF NOT EXISTS emp_name_ix            ON employees (last_name, first_name);
CREATE INDEX IF NOT EXISTS jhist_job_ix           ON job_history (job_id);
CREATE INDEX IF NOT EXISTS jhist_employee_ix      ON job_history (employee_id);
CREATE INDEX IF NOT EXISTS jhist_department_ix    ON job_history (department_id);

CREATE INDEX IF NOT EXISTS requests_employee_ix        ON requests (employee_id);
CREATE INDEX IF NOT EXISTS requests_status_ix          ON requests (status);
CREATE INDEX IF NOT EXISTS requests_dates_ix           ON requests (start_date, end_date);
CREATE INDEX IF NOT EXISTS workflow_instances_req_ix   ON workflow_instances (request_id);
CREATE INDEX IF NOT EXISTS workflow_instances_state_ix ON workflow_instances (state);
CREATE INDEX IF NOT EXISTS workflow_activities_wf_ix   ON workflow_activities (workflow_id);
CREATE INDEX IF NOT EXISTS workflow_audit_wf_ix        ON workflow_audit (workflow_id);
CREATE INDEX IF NOT EXISTS tasks_workflow_ix           ON tasks (workflow_id);
CREATE INDEX IF NOT EXISTS tasks_request_ix            ON tasks (request_id);
CREATE INDEX IF NOT EXISTS tasks_state_ix              ON tasks (state);
CREATE INDEX IF NOT EXISTS tasks_owner_ix              ON tasks (actual_owner);
CREATE INDEX IF NOT EXISTS task_comments_task_ix       ON task_comments (task_id);
CREATE INDEX IF NOT EXISTS task_history_task_ix        ON task_history (task_id);
