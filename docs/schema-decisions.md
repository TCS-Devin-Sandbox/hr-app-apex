# Phase 1 schema decisions

Every table and view below is **proposed**. The Oracle DDL and row data are absent from the exports. The Phase 2 Flyway V1 migration must copy [`ddl/schema.sql`](../ddl/schema.sql) byte for byte. Record later changes in an approved decision row.

## Tables

P-numbers below refer to f101 page YAML under `export/f101/readable/application/pages/`. The SQL carries repository paths and line numbers for each table and column.

| Table | Status | Reconstructed | Additive | Conversion and source |
|---|---|---|---|---|
| `regions` | proposed | yes | no | Read-only lookup. Integer ID and unconstrained `varchar` name from P5:895–901. The join key is the proposed primary key. |
| `countries` | proposed | yes | no | Preserve the text return key and display name in `export/f101/readable/application/shared_components/lovs.yaml:63–71`. Use `varchar` without padding or an unevidenced maximum. The region foreign key follows P5:901. |
| `locations` | proposed | yes | no | P14:170–587 supplies the generated integer ID candidate, character limits, required city, country lookup and optional coordinates. Coordinates use `numeric` with no forced scale. |
| `departments` | proposed | yes | no | P13:170–357 supplies the generated integer ID candidate, name length and optional manager and location LOVs. The manager foreign key is added after `employees` exists. |
| `jobs` | proposed | yes | no | Use the P8 Job Titles key and title limits (P8:720–803) and configured salary range from P9:449–455. Salaries are `numeric` with no forced scale. |
| `employees` | proposed | yes | no | Use an integer identity and limits from the P3 Employee Form (P3:170–778). Keep `first_name`, `salary` and `department_id` nullable under A20; other proposed required flags are unchanged. P3:435–471 displays hire dates with no time. Salary and commission are `numeric` with no forced scale. The job, manager and department references follow the P3 LOVs and P5 joins (P5:898,1301–1306). |
| `job_history` | proposed | yes | no | P5:616–629 and P8:1118–1129 supply five columns and relationship keys. The report masks in P5:792,827 show date-only history. Keep one stored row per history record. The primary key, field requiredness and date interval constraint await source DDL. |
| `requests` | proposed | yes | no | P16:170–585 supplies the bigint identity candidate, employee reference, date-only leave period, required reason, default `Draft` and second-resolution audit timestamps. Use unbounded `varchar` for reason and status since source lengths are absent. The reason LOV allows extra values (P16:409–413). No range, reason or status check is evidenced by the form. |

**ASSUMPTION A3/A4** · The forms and return keys support the proposed primary and foreign keys. No exported Oracle constraint names, secondary index names, sequences or trigger definitions were found. PostgreSQL uses its default names and sequences for generated form keys because the source start values and increments are unknown. When importing explicit IDs, use `OVERRIDING SYSTEM VALUE` and realign the associated identity sequence afterward. An Oracle `DATE` with a time display becomes `timestamp(0) without time zone`. Unspecified precision and scale stay open for decimal fields. No evidenced field uses `CLOB`.

**ASSUMPTION A20** · The f101 P3 Employee Form requires `FIRST_NAME`, `SALARY` and `DEPARTMENT_ID` (`export/f101/readable/application/pages/p00003.yaml:220,584,764`). The f101 P22 Quick Edit grid marks all three optional and offers an explicit null department (`export/f101/readable/application/pages/p00022.yaml:284,618,763–769`); it allows add/update on `EMPLOYEES` through automatic row DML (same file:90–95,126–138,839–851). Keep the columns nullable in PostgreSQL and enforce requiredness only in the P3 application port. The department foreign key still validates non-null IDs. Owner decision: approve the page-specific requiredness.

**ASSUMPTION A4** · On insert, `requests.created` defaults to the start time of the current transaction via `CURRENT_TIMESTAMP(0)`, stored in the session time zone at second precision to match P16:524. `created` and `updated` remain nullable for imported rows. The export supplies display masks and no evidence of a write rule for `updated` (P16:524–585). Confirm audit ownership in Phase 2 before any automatic update logic.

**ASSUMPTION A14** · The seed contains fictional local records. P1's fixed year windows and `SYSDATE` (P1:270,845) can produce sparse charts on the demo data. When that SQL is ported, use `now()` or `current_date` according to the expression.

## Views

| View and output | Status | Rule and source |
|---|---|---|
| `job_details_view.job_id`, `job_title` | proposed | A5. One row per job, including unstaffed jobs. Read both fields directly from `jobs` (P8:629–631,720,775 and P9:449–455). |
| `job_details_view.current_employees` | proposed | A5. Count employee rows whose current job ID matches, using zero for no matches (P8:90–101,830). |
| `job_details_view.past_employees` | proposed | A5. Count matching history assignments, including repeat assignments for the same employee, using zero for no matches (P8:877,1118–1129). |
| `job_details_view.min_salary` | proposed | A5. Use the configured job minimum salary, as shown in the P9 Min chart (P8:924, P9:452). |
| `job_details_view.avg_salary` | proposed | A5. Average non-null current employee salaries per job ID and return NULL when there are none (P8:974, P9:287–294). |
| `job_details_view.max_salary` | proposed | A5. Use the configured job maximum salary, as shown in the P9 Max chart (P8:1024, P9:453). |
| `emp_hierarchy_view.employee_id`, `manager_id`, `job_title` | proposed | A18. One row per employee joined to the job by job ID. Pass through employee and manager IDs, including NULL managers as roots. Use the job title for the tooltip (P4:93–107, P5:1295–1302). |
| `emp_hierarchy_view.employee_name` | proposed | A18. Concatenate first name, one space, and last name, treating NULL text as empty for Oracle concatenation parity (P4:99, P5:1291–1294). P4 controls traversal and sibling ordering. |

## Inherited assumptions for the next phases

| ID | Working assumption and source |
|---|---|
| A1 | Use f101 as baseline and preserve the recorded f102 differences. `export/f101/readable/application/f101.yaml:1` and `export/f102/readable/application/f102.yaml:1`. |
| A2 | Preserve the export's ACL role names and named participants as separate inputs until the owner approves a target role mapping. `export/f101/readable/application/shared_components/acl_roles.yaml:1` and `export/f101/readable/application/shared_components/task_definitions.yaml:97–150`. |
| A7, A19 | Use the f101 page authentication flags as the baseline. Treat Quick Edit operations as authenticated per P22:135–138, with the intended salary-write permission still open (P2:23 and P22:23,592–624,839–864). |
| A8 | Use f101's active 1.3 workflow and its inclusive duration calculation. f102 active 1.1 uses an exclusive duration comparison. See `export/f101/readable/application/shared_components/workflows.yaml:450–455,529–538` and `export/f102/readable/application/shared_components/workflows.yaml:450–455,529–538`. |
| A10 | Keep the named approvers `HR_DEV`, `HR_ADMIN`, and `ALICE` as source evidence. Account provisioning awaits a decision. `export/f101/readable/application/shared_components/task_definitions.yaml:97–150`. |
| A11 | Treat the purge as a manual reset pending the scheduling decision. `sql/purge_tasks.sql:1–9`. |
| A12, A13 | Keep the APEX task and workflow operations as Phase 2 requirements pending parity decisions. Proposed Phase 2 storage must preserve engine ownership, application ID and development state for the purge. See P7:2090–2095,4093,4194,4383 and P19:218,2117,2143,2169,2195. |
| A17 | ASSUMPTION: use `N` for the port pending owner approval; a request initiator cannot complete their own approval task. The Request Approval task definition specifies `N` in both apps (`export/f101/readable/application/shared_components/task_definitions.yaml:10`, `export/f102/readable/application/shared_components/task_definitions.yaml:10`), also exported as `p_initiator_can_complete=>false` in `export/f101/f101.sql:171` and `export/f102/f102.sql:171`. Manual Approval sets `Yes` in both workflows (`export/f101/readable/application/shared_components/workflows.yaml:206,615`, `export/f102/readable/application/shared_components/workflows.yaml:206,614`); the effective APEX runtime behavior has not been verified. Phase 1 does not implement this rule. |

## Job to port

Exact source ([`sql/purge_tasks.sql:1–9`](../sql/purge_tasks.sql)):

```sql
begin
    apex_workflow.remove_development_instances(
        p_application_id => 101
    );

    delete from requests;

    commit;
end;
```

Proposed PostgreSQL translation (A11, A13). Phase 2 must supply `workflow_instances` with `application_id` and an `is_development` flag reflecting the workflow version's development state, plus dependent foreign keys that cascade only the engine records owned by the deleted instance. Requests are independent of instance ownership. Deleting all requests must preserve active instances and instances belonging to other applications, along with their engine records.

```sql
BEGIN;

DELETE FROM workflow_instances
WHERE application_id = 101 AND is_development;

DELETE FROM requests;

COMMIT;
```

The Phase 1 check runs the statements in a single transaction with the two demo requests and temporary engine fixtures, then replaces `COMMIT` with `ROLLBACK`. Phase 2 owns the actual job, engine tables, logging, and schedule configuration. The export defines no schedule.
