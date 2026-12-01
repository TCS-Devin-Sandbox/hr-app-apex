-- ASSUMPTION: A2, A10, A13. Target runtime storage, not reconstructed Oracle tables.
-- APEX: f101 Application ACL, export/f101/readable/application/shared_components/acl_roles.yaml:1
CREATE TABLE app_users (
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
CREATE TABLE request_transitions (
    transition_id      bigint GENERATED ALWAYS AS IDENTITY,
    from_status        varchar(20),
    to_status          varchar(20)  NOT NULL,
    trigger_type       varchar(20)  NOT NULL,
    required_role      varchar(20),
    guard              varchar(30) NOT NULL,
    CONSTRAINT request_status_transitions_pk PRIMARY KEY (transition_id),
    CONSTRAINT request_status_transitions_trigger_ck
        CHECK (trigger_type IN ('USER', 'WORKFLOW', 'TASK'))
);

CREATE UNIQUE INDEX request_transitions_lookup ON request_transitions (from_status, to_status, trigger_type)
    WHERE from_status IS NOT NULL;
CREATE UNIQUE INDEX request_transitions_initial ON request_transitions (to_status, trigger_type)
    WHERE from_status IS NULL;

-- APEX: f101 P16 Save Only and Submit Request, export/f101/readable/application/pages/p00016.yaml:599–671,743–813,897–919
-- APEX: f101 Request Workflow active 1.3, export/f101/readable/application/shared_components/workflows.yaml:450–819
-- ASSUMPTION: A1, A2, A8, A10, A17. EMPLOYEE is the minimum authenticated role; MANAGER covers named approvers.
INSERT INTO request_transitions (from_status, to_status, trigger_type, required_role, guard) VALUES
    (NULL, 'Draft', 'USER', 'EMPLOYEE', 'SAVE'),
    ('Draft', 'Draft', 'USER', 'EMPLOYEE', 'SAVE'),
    (NULL, 'Submitted', 'WORKFLOW', 'EMPLOYEE', 'SUBMIT'),
    ('Draft', 'Submitted', 'WORKFLOW', 'EMPLOYEE', 'SUBMIT'),
    ('Submitted', 'Approved', 'WORKFLOW', NULL, 'SHORT_REQUEST'),
    ('Submitted', 'Under Review', 'WORKFLOW', NULL, 'LONG_REQUEST'),
    ('Under Review', 'Approved', 'TASK', 'MANAGER', 'APPROVED_OUTCOME'),
    ('Under Review', 'Rejected', 'TASK', 'MANAGER', 'REJECTED_OUTCOME');

CREATE TABLE request_transition_history (
    history_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id bigint NOT NULL,
    transition_id bigint NOT NULL REFERENCES request_transitions (transition_id),
    actor varchar(100) NOT NULL,
    changed_on timestamp NOT NULL,
    comment text
);
CREATE INDEX request_transition_history_lookup ON request_transition_history (request_id, history_id);

-- ASSUMPTION: A4. Keep initial UPDATED null; maintain it when the request changes.
-- APEX: f101 P16 Updated, export/f101/readable/application/pages/p00016.yaml:577–585
CREATE FUNCTION requests_set_updated() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated := CURRENT_TIMESTAMP(0);
    RETURN NEW;
END
$$;
CREATE TRIGGER requests_bu_updated BEFORE UPDATE ON requests
    FOR EACH ROW EXECUTE FUNCTION requests_set_updated();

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
    application_id    integer NOT NULL DEFAULT 101,
    is_development    boolean NOT NULL DEFAULT false,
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
    CONSTRAINT tasks_wf_fk FOREIGN KEY (workflow_id) REFERENCES workflow_instances (workflow_id) ON DELETE CASCADE,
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
