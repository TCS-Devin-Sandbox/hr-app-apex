-- APEX: export/f101/readable/application/pages/p00007.yaml:4272–4378
ALTER TABLE tasks DROP CONSTRAINT tasks_state_ck;
ALTER TABLE tasks ALTER COLUMN state TYPE varchar(30);
ALTER TABLE tasks ADD CONSTRAINT tasks_state_ck
    CHECK (state IN ('UNASSIGNED', 'ASSIGNED', 'INFORMATION_REQUESTED', 'COMPLETED', 'CANCELLED'));

CREATE TABLE task_potential_owner_overrides (
    task_id bigint NOT NULL REFERENCES tasks (task_id) ON DELETE CASCADE,
    username varchar(100) NOT NULL,
    is_eligible boolean NOT NULL,
    PRIMARY KEY (task_id, username)
);
