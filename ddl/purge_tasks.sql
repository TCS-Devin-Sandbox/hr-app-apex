-- =============================================================================
-- Port of sql/purge_tasks.sql (legacy file is kept unchanged).
--
-- Legacy statement                                   Replacement
-- -------------------------------------------------  -------------------------
-- apex_workflow.remove_development_instances(        DELETE of every row of the
--     p_application_id => 101);                      task_* tables, tasks, the
--   removes the workflow instances of app 101         workflow_* tables and
--   started on an "In Development" workflow          workflow_instances (step 1)
--   version, together with their tasks
-- delete from requests;                              DELETE FROM requests (step 2)
-- commit;                                            COMMIT of the transaction
--
-- Difference to the legacy script (DISCOVERY.md section 8, assumption T9):
-- the target runs one workflow version only (f101 1.3) and has no
-- "development instance" concept, so step 1 removes ALL workflow and task
-- rows. Legacy left the instances of the Active version behind, pointing at
-- deleted requests; the target does not keep such orphans.
--
-- Identity sequences are not reset: the legacy script does not reset anything
-- either, so new requests keep counting up after a purge.
--
-- How it runs: manually with psql
--     psql -v ON_ERROR_STOP=1 -f ddl/purge_tasks.sql
-- and, from Phase 2 on, as a Spring @Scheduled task in the backend that
-- executes these same statements in one transaction (the Java code is not
-- part of Phase 1). See ddl/README.md, assumption P1-5, for the scheduling
-- default.
-- =============================================================================
BEGIN;

-- step 1: apex_workflow.remove_development_instances(p_application_id => 101)
DELETE FROM task_history;
DELETE FROM task_comments;
DELETE FROM task_parameters;
DELETE FROM tasks;
DELETE FROM workflow_audit;
DELETE FROM workflow_variables;
DELETE FROM workflow_activities;
DELETE FROM workflow_instances;

-- step 2: delete from requests
DELETE FROM requests;

-- step 3: commit
COMMIT;
