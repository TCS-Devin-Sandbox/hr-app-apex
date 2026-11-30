# DISCOVERY — Oracle APEX HR app (f101 / f102)

Phase 0 of the modernization of the APEX "HR APP" to React + TypeScript (`frontend/`), Java Spring Boot (`backend/`) and PostgreSQL (`ddl/`). This document is analysis only: no application code is added and no legacy file (`export/`, `sql/`) is changed.

## 1. Scope, sources and method

| Source | Content | Role |
|---|---|---|
| `export/f101/f101.sql` (30,335 lines, APEX 24.1.7) | full install script of application 101 | **primary application** |
| `export/f101/readable/application/` | readable YAML: `f101.yaml`, `page_groups.yaml`, `pages/pNNNNN.yaml` (22 pages), `shared_components/*.yaml`, `supporting_objects/` | primary, used for all line references |
| `export/f102/f102.sql` (29,002 lines, APEX 24.1.0), `export/f102/readable/application/` | application 102 (19 pages) | **variant**: differences are documented in section 9, never merged |
| `export/f101.zip`, `export/f102.zip` | original archives | untouched |
| `sql/purge_tasks.sql` | maintenance script | documented in section 8 |
| `README.md` | says the app is "built on the Oracle HR sample schema" | basis for the inferred DDL |

Method: four analysis slices (DB objects and SQL, HR data pages, request/workflow pages, shared components and workflow) were merged and checked against the files. The page list (section 3), the component census (section 13) and both code appendices are generated mechanically from the YAML, and every SQL/PL/SQL/JavaScript block quoted in this document was compared with the export text.

Legend used throughout:

| Mark | Meaning |
|---|---|
| **EXP** / [V] | stated in the export |
| **HR** | taken from the standard Oracle HR sample schema; not present in the export |
| **INF** / [I] | inferred from usage or from documented APEX behaviour; every inference that drives a design decision is listed in section 11 |
| `pNN` | `export/f101/readable/application/pages/p000NN.yaml` |

## 2. Summary

| Topic | Finding |
|---|---|
| Application | "HR APP", parsing schema `HR`, Universal Theme 42, PWA enabled, authentication scheme "Oracle APEX Accounts" in both apps |
| Pages | f101: 22 pages (0, 1-11, 13-19, 21, 22, 9999). f102: 19 pages (no 9, 10, 22) |
| Business areas | dashboard (1), employees (2, 3, 4, 5, 22), departments (6, 13), locations (11, 14), job titles (8, 9), drill-down (10), leave requests (15, 16, 17), approval tasks (21, 7), workflow console (18, 19), login (9999) |
| Workflow | one workflow "Request Workflow" that sets `REQUESTS.STATUS` and creates one approval task for requests longer than one day; f101 active version 1.3, f102 active version 1.1 (different threshold) |
| Security in the export | no page has an authorization scheme or page group. f101: 16 public pages, write components guarded by the built-in "Must Not Be Public User". f102: every page except Login requires authentication. "Admin Auth Scheme" hides two menu entries only; "User Auth Scheme" is unused |
| DDL | **none in either export** (no tables, views, sequences, triggers, packages, seed data; `supporting_objects` is an empty definition in f101 and absent in f102). All DDL in section 6 is inferred |
| Custom database code | none available: the only custom function referenced, `validate_token`, has no source |
| Hand-written logic | SQL queries of reports/charts, 6 workflow SQL/PL/SQL blocks, one PL/SQL process on page 5, the page 16 workflow start, and the APEX-generated task/workflow console code on pages 7, 18, 19, 21 (section 7, Appendix A) |

## 3. Page list

Generated from the YAML of both apps. "Page group" and "Page authorization scheme" are `none` for every page; the group "Administration" exists in `page_groups.yaml` but is not assigned. No page has computations or page-level JavaScript/CSS. Details per page are in section 13.

| Id | Name | Alias | Page mode | Page group | Page authorization scheme | Authentication f101 | Authentication f102 | Main regions (type) | Items | Buttons | Validations | Computations | Processes | Dynamic actions | Branches |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Global Page | — | — | none | none | n/a (global page) | n/a (global page) | — | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | Home | HOME | Normal | none | none | Page Is Public | Page Requires Authentication | Employees Distribution by Department (Chart); Salary Growth Over the Years by Department (Chart); Employees Distribution by Job Title (Chart); KPI Cards (Cards); Salary Distribution by Department (Chart); Employees by Hire Date (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2 | Employees | EMPLOYEES | Normal | none | none | Page Is Public | Page Requires Authentication | Employees (Interactive Report) | 0 | 1 | 0 | 0 | 0 | 1 | 0 |
| 3 | Employee Form | EMPLOYEE-FORM | Modal Dialog (Drawer) | none | none | Page Requires Authentication | Page Requires Authentication | Employee Form (Form); Buttons (Static Content) | 11 | 4 | 0 | 0 | 3 | 1 | 0 |
| 4 | Employee Hierarchy | EMPLOYEE-HIERARCHY | Normal | none | none | Page Is Public | Page Requires Authentication | Hierarchy (Tree) | 0 | 2 | 0 | 0 | 0 | 2 | 0 |
| 5 | Employee Details | EMPLOYEE-DETAILS | Normal, template Left Side Column | none | none | Page Is Public | Page Requires Authentication | Employee (Static Content); Details (Classic Report); Region Display Selector (Region Display Selector); Job History (Classic Report); Department (Classic Report); Hierarchy (Tree) | 3 | 1 | 0 | 0 | 1 | 1 | 0 |
| 6 | Departments | DEPARTMENTS | Normal, template Left Side Column | none | none | Page Is Public | Page Requires Authentication | Search Results (Cards); Search (Faceted Search); Button Bar (Static Content) | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| 7 | Task Details | — | Modal Dialog (Drawer) | none | none | Page Requires Authentication | Page Requires Authentication | Subject (Dynamic Content); Overview (Classic Report); Details (Classic Report); Edit Task (Static Content); Delegate (Static Content); Priority (Static Content); Due (Static Content); Request Information (Static Content); Submit Information (Static Content); Invite Participant (Static Content); Remove Participant (Static Content); Cancel Task (Static Content); Edit Parameters (Static Content); Comments (Classic Report); History (Static Content); History (Classic Report); Buttons (Static Content) | 14 | 25 | 2 | 0 | 16 | 13 | 1 |
| 8 | Job Titles | JOB-TITLES | Normal | none | none | Page Is Public | Page Requires Authentication | Region Display Selector (Region Display Selector); Current Employees (Interactive Grid); Job Titles (Interactive Grid); Past Employees (Interactive Grid) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 9 | Charts | CHARTS | Normal | none | none | Page Is Public | **page absent** | Percentage of Employees by Job Title (Chart); Average Salary by Job Title (Chart); Salary Range for Each Job (Chart); Minimum and Maximum Salary for Each Job Title (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 10 | Employee Drill Down | EMPLOYEE-DRILL-DOWN | Modal Dialog | none | none | Page Is Public | **page absent** | Employee Drill Down (Interactive Report) | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| 11 | Locations | LOCATIONS | Normal, template Left Side Column | none | none | Page Is Public | Page Requires Authentication | Locations (Map); Search (Faceted Search); Button Bar (Static Content) | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| 13 | Department Form | DEPARTMENT-FORM | Modal Dialog | none | none | Page Is Public | Page Requires Authentication | Department Form (Form); Buttons (Static Content) | 4 | 4 | 0 | 0 | 3 | 1 | 0 |
| 14 | Location Form | LOCATION-FORM | Modal Dialog | none | none | Page Is Public | Page Requires Authentication | Location Form (Form); Buttons (Static Content) | 8 | 4 | 0 | 0 | 3 | 1 | 0 |
| 15 | Requests | REQUESTS | Normal | none | none | Page Is Public | Page Requires Authentication | Requests (Interactive Report) | 0 | 1 | 0 | 0 | 0 | 1 | 0 |
| 16 | Request Form | REQUEST-FORM | Modal Dialog | none | none | Page Is Public | Page Requires Authentication | Request Form (Form); Buttons (Static Content) | 8 | 6 | 0 | 0 | 4 | 1 | 0 |
| 17 | Calendar | CALENDAR | Normal | none | none | Page Is Public | Page Requires Authentication | Calendar (Calendar) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 18 | Workflows | WORKFLOWS | Normal | none | none | Page Requires Authentication | Page Requires Authentication | Initiated by Me - Smart Filters (Smart Filters); My Workflows  - Report (Content Row) | 2 | 0 | 0 | 0 | 0 | 1 | 0 |
| 19 | Workflow Form | — | Modal Dialog (Drawer) | none | none | Page Requires Authentication | Page Requires Authentication | Subject (Content Row); Activities (Content Row); Activity Audit (Comments); Variables (Content Row); Edit Variable (Static Content); Parameters (Content Row); History (Comments); Workflow Diagram (Workflow Diagram); Buttons (Static Content) | 6 | 8 | 0 | 0 | 6 | 6 | 0 |
| 21 | Tasks | TASKS | Normal | none | none | Page Requires Authentication | Page Requires Authentication | My Tasks - Smart Filters (Smart Filters); My Tasks - Report (Cards) | 3 | 0 | 0 | 0 | 0 | 6 | 0 |
| 22 | Quick Edit | QUICK-EDIT | Normal | none | none | Page Is Public | **page absent** | Quick Edit (Interactive Grid) | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| 9999 | Login Page | LOGIN | Normal, template Login | none | none | Page Is Public | Page Is Public | HR APP (Static Content) | 3 | 1 | 0 | 0 | 4 | 0 | 0 |

## 4. Workflow and task definitions

Sources: `shared_components/workflows.yaml`, `shared_components/task_definitions.yaml`, page 16 process "Request Workflow". Full attribute tables and verbatim code are in section 14 and Appendix A.

### 4.1 Versions found

| App | Version | State | Switch "More than 1 day ?" | Human task subject | Used for the target |
|---|---|---|---|---|---|
| f101 | Version 1.3 | **Active** | `HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1` | `&REQUEST_SUBJECT.` | **yes, this is the version to port** |
| f101 | Version 1.4 | In Development | same as 1.3 | same as 1.3 | no (identical to 1.3 apart from ids) |
| f102 | Version 1.1 | **Active** (in f102) | `WHERE request_id = :request_id AND trunc(end_date) - trunc(start_date) > 1;` | `Request from &EMPLOYEE.` | no, documented variant |
| f102 | Version 1.2 | In Development | same as f101 1.3 | same as f101 1.3 | no |

All four versions have the same nine activities, the same variable `TASK_OUTCOME` (VARCHAR2), the same parameters `REQUEST_SUBJECT` (VARCHAR2, required) and `REQUEST_ID` (NUMBER, required), and the same participants (`HR_ADMIN` = Workflow Administrator, `ALICE` = Workflow Owner).

### 4.2 Request status values and transitions (f101 active version 1.3)

`REQUESTS.STATUS` takes five values, written with exactly this spelling: `Draft`, `Submitted`, `Under Review`, `Approved`, `Rejected`. `Draft` is the default of item `P16_STATUS`; the other four are written only by the workflow.

```mermaid
stateDiagram-v2
    [*] --> Draft : page 16 "Save Only" (INSERT)
    Draft --> Draft : "Save Only" (UPDATE)
    [*] --> Submitted : page 16 "Submit Request" (INSERT-BEFORE-SUBMIT)
    Draft --> Submitted : "Submit Request" (UPDATE-BEFORE-SUBMIT)
    Submitted --> Approved : inclusive days <= 1, or dates missing (automatic)
    Submitted --> UnderReview : inclusive days > 1
    UnderReview --> Approved : task outcome = APPROVED
    UnderReview --> Rejected : task outcome <> APPROVED
    Approved --> [*]
    Rejected --> [*]
    UnderReview : Under Review
```

- `Submitted` is transient: the workflow moves on in the same run, so a stored request is normally `Draft`, `Under Review`, `Approved` or `Rejected`.
- Inclusive days = `trunc(end_date) - trunc(start_date) + 1` (calendar days, weekends included). One day, or an end date before the start date, is auto-approved without a task.
- A request can be deleted on page 16 in any status; the workflow instance and task are not touched.
- The form offers "Save Only" and "Submit Request" only when the request is new or `Draft`.

### 4.3 Workflow activities (f101 active version 1.3)

```mermaid
flowchart TD
    S([Start]) --> A["Request Submitted<br/>UPDATE requests SET status = 'Submitted'"]
    A --> B{"More than 1 day ?<br/>rows returned?"}
    B -- FALSE --> E["Request Approved<br/>status = 'Approved'"]
    B -- TRUE --> C["Request Under Review<br/>status = 'Under Review'"]
    C --> D[/"Manual Approval<br/>human task 'Request Approval'<br/>outcome -> TASK_OUTCOME"/]
    D --> F{"Approved ?<br/>TASK_OUTCOME"}
    F -- "= APPROVED" --> E
    F -- "<> APPROVED" --> G["Request Rejected<br/>status = 'Rejected'"]
    E --> Z([End: Completed])
    G --> Z
```

| Seq | Activity (static id) | Type | Behaviour | Next |
|---|---|---|---|---|
| 10 | Start (`start`) | Workflow Start | | Request Submitted |
| 20 | Request Submitted (`request_submitted`) | Execute Code | `UPDATE requests SET status = 'Submitted' WHERE request_id = :REQUEST_ID;` | More than 1 day ? |
| 30 | More than 1 day ? (`more_than_one_day`) | Switch, True False Check, "Rows Returned" | query in 4.1 | TRUE: Request Under Review. FALSE: Request Approved |
| 40 | Request Under Review (`request_under_reivew`, typo in the export) | Execute Code | status `Under Review` | Manual Approval |
| 50 | Manual Approval (`manual_approval`) | Human Task - Create | task definition "Request Approval", subject `&REQUEST_SUBJECT.`, initiator can complete = true, outcome stored in `TASK_OUTCOME`, task parameters Employee, Reason, Start Date, End Date from the additional-data query | Approved ? |
| 60 | Approved ? (`approved`) | Switch, Check Workflow Variable | compares `TASK_OUTCOME` with `APPROVED` | equal: Request Approved. not equal: Request Rejected |
| 70 | Request Approved (`request_approved`) | Execute Code | status `Approved` | End |
| 80 | Request Rejected (`request_rejected`) | Execute Code | status `Rejected` | End |
| 90 | End (`end`) | Workflow End | end state Completed | |

There are no parallel approvals, escalations, deadlines, timers, expiry or notifications. The workflow is started only by page 16 (process "Request Workflow", condition `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`), with `REQUEST_ID` = `P16_REQUEST_ID` and `REQUEST_SUBJECT` = `'[' || request_id || '] ' || reason || ' requested by ' || first_name || ' ' || last_name`.

### 4.4 Task definition "Request Approval"

| Attribute | Value |
|---|---|
| Static id, type | `REQUEST_APPROVAL`, Approval Task (outcomes `APPROVED` / `REJECTED` [I]) |
| Priority, deadline, expiration | 3-Medium, none, none |
| Initiator can complete | `N` in the task definition, overridden to **true** by the workflow activity |
| Details page | page 7 (`P7_TASK_ID`) |
| Actions source | table `HR.REQUESTS`, primary key `REQUEST_ID`; no task actions defined |
| Parameters | `EMPLOYEE`, `REASON`, `START_DATE`, `END_DATE` (String, required, visible, not updatable) |
| Potential Owner | f101: `HR_DEV`, `HR_ADMIN`, `ALICE`. f102: `HR_ADMIN`, `ALICE` |
| Business Administrator | f101: `HR_DEV`, `HR_ADMIN`, `ALICE`. f102: `HR_ADMIN`, `ALICE` |

Task life cycle provided by the APEX engine and used by pages 21 and 7 [I]: Unassigned → (claim) Assigned → (approve / reject) Completed; release returns it to Unassigned; cancel ends it as Cancelled. Approve and Reject on page 21 claim automatically (`p_autoclaim => true`).

## 5. Roles and permissions

### 5.1 What the export defines

| Element | Definition | Where it is used |
|---|---|---|
| ACL role "Admin Role" (`ADMIN_ROLE`) | `acl_roles.yaml` | only through "Admin Auth Scheme" |
| ACL role "User Role" (`USER_ROLE`) | `acl_roles.yaml` | only through "User Auth Scheme" |
| "Admin Auth Scheme" | Is In Role or Group: `Admin Role` | navigation menu entries "Tasks" (page 21) and "Workflows" (page 18) only |
| "User Auth Scheme" | Is In Role or Group: `Admin Role,User Role` | **not used anywhere** |
| "Must Not Be Public User" (APEX built-in) | passes for any logged-in user | f101 only, 19 references on write components: p02 1, p03 3, p13 3, p14 3, p15 1, p16 5, p22 3 (grid add, update, delete) |
| Workflow participants | `HR_ADMIN` Workflow Administrator, `ALICE` Workflow Owner | workflow console, pages 18 and 19 |
| Task participants | Potential Owner and Business Administrator: `HR_DEV` (f101 only), `HR_ADMIN`, `ALICE` | task list and task details, pages 21 and 7 |
| Users and role assignments | APEX workspace accounts and ACL assignments | **not in the export** |

The export has no manager concept (the approver is not derived from `EMPLOYEES.MANAGER_ID`) and no link between a login user and an `EMPLOYEES` row.

### 5.2 Mapping to the target roles

| Target role | Export elements mapped to it | Meaning in the target |
|---|---|---|
| **ADMIN** | ACL "Admin Role"; Workflow Administrator and Workflow Owner; task Business Administrator; also a task Potential Owner | everything a MANAGER can do, plus the workflow console (pages 18, 19) and the administrative task operations (change priority, change due date, cancel task, delegate any task) |
| **MANAGER** | task Potential Owner (the approvers) | everything an EMPLOYEE can do, plus the task list and task details: claim, release, approve, reject, delegate own task, comment |
| **EMPLOYEE** | ACL "User Role"; any authenticated user ("Must Not Be Public User") | all HR data pages and request pages, read and write, exactly as any logged-in user in the legacy app |
| (anonymous) | f101 public pages | not kept: the target requires login for every route except the login page (assumption S1) |

Seed users for development (passwords come from environment variables with documented dev defaults, never committed secrets):

| Username | Role | Origin |
|---|---|---|
| `hr_admin` | ADMIN | `HR_ADMIN`: workflow administrator, potential owner, business administrator |
| `alice` | MANAGER | `ALICE`: potential owner (her workflow-owner and business-administrator rights are not kept, assumption S5) |
| `hr_dev` | MANAGER | `HR_DEV`: potential owner in f101 |
| `employee` | EMPLOYEE | new: stands for any other APEX account |

Participants become role-based in the target: every MANAGER and ADMIN is a potential owner of every "Request Approval" task; it is still one task, and the first user who acts decides.

### 5.3 Page / action permission matrix

Legacy columns describe f101 as exported. Target columns are binding for phases 2 and 3. "yes*" marks a deliberate difference from the legacy behaviour that is recorded in section 11.

| Page / action | Legacy f101 anonymous | Legacy f101 any logged-in user | Target EMPLOYEE | Target MANAGER | Target ADMIN |
|---|---|---|---|---|---|
| 9999 Login | yes | yes | yes | yes | yes |
| 1 Home dashboard; 10 drill-down | yes | yes | yes | yes | yes |
| 2 Employees list; 5 details; 4 hierarchy | yes | yes | yes | yes | yes |
| 3 Employee form: create, update, delete | no (page needs login) | yes | yes | yes | yes |
| 22 Quick Edit: view grid | yes | yes | yes | yes | yes |
| 22 Quick Edit: add, update, delete rows | no | yes | yes | yes | yes |
| 6 Departments; 11 Locations; 8 Job Titles; 9 Charts (read) | yes | yes | yes | yes | yes |
| 13 Department form: open | yes (Cancel only) | yes | yes | yes | yes |
| 13 Department form: create, update, delete | no | yes | yes | yes | yes |
| 14 Location form: open | yes (Cancel only) | yes | yes | yes | yes |
| 14 Location form: create, update, delete | no | yes | yes | yes | yes |
| 15 Requests list (all requests, no owner filter); 17 Calendar | yes | yes | yes | yes | yes |
| 16 Request form: open | yes (Cancel only) | yes | yes | yes | yes |
| 16 Save Only, Submit Request (new or `Draft`), for any employee | no | yes | yes | yes | yes |
| 16 Delete (any status) | no | yes | yes | yes | yes |
| Menu entry "Tasks" | no | only with Admin Role | no | yes* (S4) | yes |
| 21 Tasks page by URL | no | yes; list holds only tasks the engine returns for the user | yes, empty list | yes | yes |
| 21 / 7 see a task | no | potential or actual owner, business administrator | no | yes | yes |
| 21 / 7 claim, approve, reject, release, comment | no | potential or actual owner | no | yes | yes |
| 7 delegate | no | actual owner or business administrator | no | own task | any task |
| 7 change priority, change due date, cancel task | no | business administrator | no | no* (S5) | yes |
| 7 request / submit information, invite / remove participant, renew, edit parameter | no | per engine rules | not ported (T8) | not ported | not ported |
| Menu entry "Workflows" | no | only with Admin Role | no | no | yes |
| 18 Workflows list; 19 Workflow details | no | page opens; rows only for workflow administrator or owner | no (403 from the API) | no* (S5) | yes |
| 19 suspend, resume, terminate, retry, update variable | no | workflow administrator (owner per engine rules) | no | no | yes |
| `sql/purge_tasks.sql` equivalent | database script only | database script only | no | no | database script only |

## 6. Database objects

No DDL exists in the export (checked: neither `.sql` file contains `create table`, `create view`, `create sequence`, `create trigger`, `create or replace` or `.nextval`). The tables below are therefore the standard Oracle HR sample schema (**HR**), confirmed where possible by item data types, maximum lengths and required flags in the export (**EXP**), plus objects inferred from usage (**INF**). The sub-section "What exists in the export vs. what must be inferred" states for each object which of the three applies. The PostgreSQL mapping is fixed in section 12.1.
### What exists in the export vs. what must be inferred

| Object | Kind | DDL in export? | Basis for the target DDL |
|---|---|---|---|
| EMPLOYEES, DEPARTMENTS, JOBS, JOB_HISTORY, LOCATIONS, COUNTRIES, REGIONS | tables | No | Standard Oracle HR sample schema (`hr_cre.sql`), cross-checked with item data types / max lengths in the export |
| LOCATIONS.LATITUDE, LOCATIONS.LONGITUDE | extra columns (not in standard HR) | No | p11 map query + p14 form items (NUMBER) |
| REQUESTS | table (custom) | No | p15/p16/p17 columns and items, workflow SQL, task definition (`table-owner: HR, table-name: REQUESTS, primary-key-column: REQUEST_ID`) |
| EMP_HIERARCHY_VIEW | view (custom) | No | p04 tree query column list |
| JOB_DETAILS_VIEW | view (custom) | No | p08 interactive grid column list |
| `validate_token` | custom function (sentry of the non-current `JWT` authentication scheme) | No - source missing | `authentications.yaml`, `f101.sql` l.15961-15975 |
| Sequences / identity / triggers for EMPLOYEE_ID, DEPARTMENT_ID, LOCATION_ID, REQUEST_ID; audit trigger for REQUESTS.CREATED/UPDATED | unknown | No - not referenced | inferred necessity (see "Sequences and triggers" below) |
| APEX runtime tables behind workflows/tasks (`APEX_TASKS`, `APEX_WORKFLOW_*` ...) | APEX dictionary views / APIs | n/a (APEX engine) | must be replaced by own tables in the target (section 12.1) |

### Tables

Legend for "Source": **HR** = type/constraint taken from the standard Oracle HR sample schema (not present in the export); **EXP** = confirmed by the export (item `data-type`, `maximum-length`, `value-required`, primary-key flag); **INF** = inferred from usage only.

#### EMPLOYEES (standard HR; DML target of p03 form and p22 interactive grid)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| EMPLOYEE_ID | NUMBER(6) | NN | PK | HR + EXP (NUMBER, primary-key: true) | p01-p05, p08, p10, p16, p17, p22; LOVs MANAGERS, EMPLOYEES; workflow SQL |
| FIRST_NAME | VARCHAR2(20) | null (HR) | | HR + EXP (max 20). p03 marks it *required* (UI only); p22/p08 not required | p02, p03, p05, p08, p10, p16, p17, p22, LOVs, workflow |
| LAST_NAME | VARCHAR2(25) | NN | | HR + EXP (max 25, required) | same |
| EMAIL | VARCHAR2(25) | NN | UK `EMP_EMAIL_UK` (HR) | HR + EXP (max 25, required) | p02, p03, p05, p08, p10, p22 |
| PHONE_NUMBER | VARCHAR2(20) | null | | HR + EXP (max 20) | p02, p03, p05, p10, p22 |
| HIRE_DATE | DATE | NN | | HR + EXP (DATE, required) | p01, p02, p03, p05, p08, p10, p22 |
| JOB_ID | VARCHAR2(10) | NN | FK -> JOBS.JOB_ID | HR + EXP (VARCHAR2, required, LOV JOBS) | p01-p03, p05, p08-p10, p22 |
| SALARY | NUMBER(8,2) | null (HR; CHECK `salary > 0` `EMP_SALARY_MIN`) | | HR + EXP (NUMBER; p03 required) | p01-p03, p05, p08-p10, p22 |
| COMMISSION_PCT | NUMBER(2,2) | null | | HR + EXP (NUMBER) | p02, p03, p05, p10, p22 |
| MANAGER_ID | NUMBER(6) | null | FK -> EMPLOYEES.EMPLOYEE_ID (self) | HR + EXP (NUMBER, LOV MANAGERS) | p02-p05, p10, p22 |
| DEPARTMENT_ID | NUMBER(4) | null (HR) | FK -> DEPARTMENTS.DEPARTMENT_ID | HR + EXP (NUMBER; p03 required, p22 not required) | p01-p03, p05, p10, p22 |

#### DEPARTMENTS (standard HR; DML target of p13 form)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| DEPARTMENT_ID | NUMBER(4) | NN | PK | HR + EXP (NUMBER, PK) | p01, p05, p06, p13; LOV DEPARTMENTS |
| DEPARTMENT_NAME | VARCHAR2(30) | NN | | HR + EXP (max 30, required) | p01, p05, p06, p11, p13 |
| MANAGER_ID | NUMBER(6) | null | FK -> EMPLOYEES.EMPLOYEE_ID | HR + EXP (NUMBER, LOV MANAGERS) | p05, p06, p13 |
| LOCATION_ID | NUMBER(4) | null | FK -> LOCATIONS.LOCATION_ID | HR + EXP (NUMBER, LOV LOCATIONS) | p05, p06, p11, p13 |

#### JOBS (standard HR; read-only in the app)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| JOB_ID | VARCHAR2(10) | NN | PK | HR + EXP (p08 max 10) | p01, p05, p08, p09; LOV JOBS |
| JOB_TITLE | VARCHAR2(35) | NN | | HR + EXP (p08 max 35) | p01, p05, p09; LOV JOBS; EMP_HIERARCHY_VIEW |
| MIN_SALARY | NUMBER(6) | null | | HR | p09 (f101 only) |
| MAX_SALARY | NUMBER(6) | null | | HR | p09 (f101 only) |

#### JOB_HISTORY (standard HR; read-only in the app)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| EMPLOYEE_ID | NUMBER(6) | NN | PK part 1; FK -> EMPLOYEES | HR | p05 (Job History), p08 (Past Employees) |
| START_DATE | DATE | NN | PK part 2 | HR + EXP (DATE) | p05, p08 |
| END_DATE | DATE | NN | CHECK `end_date > start_date` (HR) | HR + EXP (DATE) | p05, p08 |
| JOB_ID | VARCHAR2(10) | NN | FK -> JOBS | HR | p05, p08 |
| DEPARTMENT_ID | NUMBER(4) | null | FK -> DEPARTMENTS | HR | p05 (inner join: history rows with NULL department are not shown) |

#### LOCATIONS (standard HR + 2 extra columns; DML target of p14 form)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| LOCATION_ID | NUMBER(4) | NN | PK | HR + EXP (NUMBER, PK) | p05, p06, p11, p14; LOV LOCATIONS |
| STREET_ADDRESS | VARCHAR2(40) | null | | HR + EXP (max 40) | p05, p06, p11, p14, LOV |
| POSTAL_CODE | VARCHAR2(12) | null | | HR + EXP (max 12) | same |
| CITY | VARCHAR2(30) | NN | | HR + EXP (max 30, required) | same |
| STATE_PROVINCE | VARCHAR2(25) | null | | HR + EXP (max 25) | same |
| COUNTRY_ID | CHAR(2) | null | FK -> COUNTRIES.COUNTRY_ID | HR + EXP (VARCHAR2, LOV COUNTRIES) | p05, p06, p11, p14, LOV |
| LATITUDE | NUMBER (precision unknown) | null | | **INF - not in standard HR** (EXP: NUMBER item) | p11 map layer (`latitude-column`), p14 `P14_LATITUDE` |
| LONGITUDE | NUMBER (precision unknown) | null | | **INF - not in standard HR** (EXP: NUMBER item) | p11 map layer (`longitude-column`), p14 `P14_LONGITUDE` |

#### COUNTRIES (standard HR; read-only)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| COUNTRY_ID | CHAR(2) | NN | PK | HR | p05, p06; LOV COUNTRIES (return) |
| COUNTRY_NAME | VARCHAR2(40) (some HR versions VARCHAR2(60)) | null | | HR | p05; LOV COUNTRIES (display); named in the p06 search column list although the p06 query does not select it |
| REGION_ID | NUMBER | null | FK -> REGIONS.REGION_ID | HR | p05, p06 joins |

#### REGIONS (standard HR; read-only)

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| REGION_ID | NUMBER | NN | PK | HR | p05, p06 joins |
| REGION_NAME | VARCHAR2(25) | null | | HR | p05, p06 |

#### REQUESTS (custom, NOT part of standard HR; no DDL anywhere - fully inferred)

Used by: p15 (IR on table REQUESTS), p16 (Form on table REQUESTS, insert/update/delete), p17 (calendar SQL), workflow `Request Workflow` (4 `UPDATE requests SET status = ...` activities, switch query, task additional-data query), task definition `Request Approval` (`table-owner: HR`, `table-name: REQUESTS`, `primary-key-column: REQUEST_ID`), page-16 workflow parameter query, `sql/purge_tasks.sql` (`delete from requests`).

| Column | Oracle type | Null? | Key | Source | Seen in |
|---|---|---|---|---|---|
| REQUEST_ID | NUMBER | NN | PK | EXP (`P16_REQUEST_ID` NUMBER primary-key: true; Display Only => value generated by the DB: identity column or sequence+trigger, INF) | p15, p16, p17, workflow, task definition |
| EMPLOYEE_ID | NUMBER (NUMBER(6) to match EMPLOYEES) | NN (INF from required item + inner joins) | FK -> EMPLOYEES.EMPLOYEE_ID (INF; joined in p17, workflow, f102 p15) | EXP (NUMBER, required, LOV EMPLOYEES) | p15, p16, p17, workflow |
| START_DATE | DATE | NN (INF: required item) | | EXP (DATE, required, mask `YYYY-MM-DD`) | p15, p16, p17, workflow |
| END_DATE | DATE | NN (INF: required item) | | EXP (DATE, required, mask `YYYY-MM-DD`) | p15, p16, p17, workflow |
| REASON | VARCHAR2(n), n unknown (>= 19 for `Medical Appointment`) | NN (INF: required item) | | EXP (VARCHAR2, required, static LOV: `Maternity Leave`, `Medical Appointment`, `Sick Leave`, `Vacation`) | p15, p16, p17, workflow |
| STATUS | VARCHAR2(n), n unknown (>= 12 for `Under Review`) | INF NN | | EXP (VARCHAR2, Display Only, default static `Draft`). Values observed: `Draft` (item default), `Submitted`, `Under Review`, `Approved`, `Rejected` (workflow updates) | p15, p16, p17, workflow |
| CREATED | DATE | unknown | | EXP (`P16_CREATED` DATE, Display Only, mask `YYYY-MM-DD HH24:MI:SS`; f101 p15 column "Created") - no page logic sets it => DB default/trigger (INF) | p15 (f101 only), p16 |
| UPDATED | DATE | unknown | | EXP (`P16_UPDATED` DATE, Display Only, mask `YYYY-MM-DD HH24:MI:SS`; f101 p15 column "Updated" with mask `SINCE`) - no page logic sets it => DB trigger (INF) | p15 (f101 only), p16 |

No check constraints are evidenced (no `end_date >= start_date` validation exists in the app either).

### Views, sequences, triggers, custom code

#### Views (custom, definitions missing - must be recreated)

| View | Columns used (type) | Seen in | Recommended inferred definition |
|---|---|---|---|
| `EMP_HIERARCHY_VIEW` (referenced as `"#OWNER#"."EMP_HIERARCHY_VIEW"`) | `EMPLOYEE_ID`, `EMPLOYEE_NAME`, `MANAGER_ID`, `JOB_TITLE` | p04 tree (`start with MANAGER_ID is null connect by prior EMPLOYEE_ID = MANAGER_ID order siblings by EMPLOYEE_NAME`) | `select e.employee_id, e.first_name \|\| ' ' \|\| e.last_name as employee_name, e.manager_id, j.job_title from employees e join jobs j on j.job_id = e.job_id` (same expression p05 uses for its own hierarchy) |
| `JOB_DETAILS_VIEW` | `JOB_ID` VARCHAR2 (PK of the grid), `JOB_TITLE` VARCHAR2, `CURRENT_EMPLOYEES` NUMBER, `PAST_EMPLOYEES` NUMBER, `MIN_SALARY` NUMBER, `AVG_SALARY` NUMBER, `MAX_SALARY` NUMBER | p08 master interactive grid "Job Titles" (details: employees by `JOB_ID`, job_history by `JOB_ID`) | one row per JOBS row; `CURRENT_EMPLOYEES` = count of EMPLOYEES with that job_id; `PAST_EMPLOYEES` = count of JOB_HISTORY rows with that job_id; `MIN/AVG/MAX_SALARY` = aggregates of current employees' SALARY (assumption D7) |

The standard HR view `EMP_DETAILS_VIEW` is not referenced anywhere.

#### Functions / packages

| Object | Kind | Referenced in | Source available? |
|---|---|---|---|
| `validate_token` | custom DB function used as *sentry function* of authentication scheme `JWT` (`type: Custom`, `enable-legacy-authentication-attributes: false`, `switch-in-session: true`, invalid session -> Login Page) | `shared_components/authentications.yaml` (both apps), `f101.sql` l.15961-15975 (`p_attribute_01=>'validate_token'`) | **No - missing.** `JWT` is not the current scheme (current = `Oracle APEX Accounts`, id 6719389803641859, in both apps) |

No other custom package, procedure or function is referenced; all remaining PL/SQL calls are APEX built-ins (see "APEX dictionary views and APEX APIs referenced" below). Standard HR ships procedures `SECURE_DML` and `ADD_JOB_HISTORY`; neither is referenced by the export.

#### Sequences and triggers

None are referenced by the export. Inferred needs:

| Need | Why | Standard HR equivalent |
|---|---|---|
| Generated EMPLOYEES.EMPLOYEE_ID | p03 PK item is Display Only and the Create button is shown only when it is NULL; DML process has `return-primary-key(s)-after-insert: true`. (p22 grid additionally lets the user type EMPLOYEE_ID in a Number Field.) | sequence `EMPLOYEES_SEQ` (no trigger in standard HR) |
| Generated DEPARTMENTS.DEPARTMENT_ID | p13, same pattern | `DEPARTMENTS_SEQ` (start 280, increment 10) |
| Generated LOCATIONS.LOCATION_ID | p14, same pattern | `LOCATIONS_SEQ` (start 3300, increment 100) |
| Generated REQUESTS.REQUEST_ID | p16, same pattern; workflow start needs the new id right after insert | none (custom) |
| REQUESTS.CREATED / UPDATED maintenance | displayed, never set by the app | none (custom) |
| Standard HR triggers `UPDATE_JOB_HISTORY` (after update of job_id/department_id on EMPLOYEES -> `add_job_history`) and `SECURE_EMPLOYEES` (shipped disabled) | part of the standard schema, not evidenced by the export | see assumption D10 |

### APEX dictionary views and APEX APIs referenced (engine objects to be replaced)

| Object | Kind | Columns / members used | Seen in |
|---|---|---|---|
| `APEX_TASKS` | dictionary view | `task_id`, `priority`, `due_on`, `previous_task_id` | p07 (`P7_NEW_PRIORITY` and `P7_NEW_DUE_DATE` source queries, Comments query, server-side condition of `P7_ALL_COMMENTS`/`P7_ALL_HISTORY`) |
| `APEX_TASK_PARAMETERS` | dictionary view | `param_label`, `param_value`, `param_static_id`, `task_id`, `is_visible`, `is_updatable` | p07 Details region, `P7_PARAMETER` LOV |
| `APEX_TASK_COMMENTS` | dictionary view | `created_by`, `text`, `created_on`, `task_id` | p07 Comments |
| `APEX_WORKFLOW_ACTIVITIES` | dictionary view | `activity_id`, `type`, `name`, `state`, `error_message`, `due_on`, `retry_count`, `start_time`, `end_time`, `workflow_id` | p19 Activities |
| `APEX_WORKFLOW_AUDIT` | dictionary view | `created_by`, `created_on`, `action`, `display_msg`, `workflow_id`, `current_activity_id`, `audit_id` | p19 Activity Audit, History |
| `APEX_WORKFLOW_VARIABLES` | dictionary view | `static_id`, `label`, `display_value`, `workflow_id`, `variable_type` (`VARIABLE`/`PARAMETER`); template also references `&VALUE.` | p19 Variables, Parameters |
| `apex_approval.get_tasks(p_context => 'MY_TASKS' \| 'SINGLE_TASK', p_task_id)` | pipelined table function | `task_id`, `subject`, `task_def_name`, `task_type`, `created_on`, `created_ago_hours`, `initiator`, `actual_owner`, `priority`, `priority_level`, `due_on`, `due_in`, `due_in_hours`, `due_code`, `state_code`, `outcome`, `is_completed`, `details_app_name`, `details_link_target`, `badge_text`, `badge_css_classes` | p21 (select *), p07 Subject + Overview |
| `apex_approval.get_task_history(p_task_id, p_include_all)` | table function | `event_type`, `event_timestamp`, `event_creator`, `display_msg` | p07 History |
| `apex_approval.get_task_delegates(p_task_id)` | table function | `disp`, `val` | p07 `P7_NEW_OWNER`, `P7_POTENTIAL_OWNER` LOVs |
| `apex_approval.get_lov_priority / get_lov_type / get_lov_state` | table functions | `disp`, `val`, `insert_order` | LOVs `UNIFIED_TASK_LIST.LOV.PRIORITY/TYPE/STATE` |
| `apex_approval.is_allowed(p_task_id, p_operation)` with constants `c_task_op_claim, _approve, _reject, _release, _delegate, _set_priority, _set_due_date, _request_info, _submit_info, _add_owner, _remove_owner, _cancel, _renew, _set_params` | function | boolean | p07 region/button server-side conditions |
| `apex_approval.claim_task`, `approve_task(p_autoclaim => true)`, `reject_task(p_autoclaim => true)`, `add_task_comment(p_task_id, p_text)` | procedures | | p21 dynamic actions, p07 Add Comment |
| Declarative "Human Task - Manage" process types: Claim, Approve, Reject, Release, Delegate, Set Priority, Set Due Date, Request Information, Submit Information, Invite Participant, Remove Participant, Cancel, Renew, Update Parameter | native processes | | p07 |
| `apex_workflow.get_workflows(p_context => 'ADMIN_WORKFLOWS' \| 'SINGLE_WORKFLOW', p_workflow_id)` | table function | `workflow_id`, `workflow_def_name`, `workflow_def_app_name`, `title`, `initiator`, `state_code`, `created_on`, `created_ago`, `created_ago_hours`, `last_updated_on`, `badge_text`, `badge_state` | p18, p19 |
| `apex_workflow.get_lov_workflow_state` | table function | `disp`, `val`, `insert_order` | LOV `WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE` |
| `apex_workflow.is_allowed(p_instance_id, p_operation)` with `c_workflow$_op_suspend, _resume, _terminate, _retry, _update_var` | function | | p19 |
| `apex_workflow.update_variables`, types `t_workflow_parameters`, `t_workflow_parameter(static_id, string_value)` | procedure / types | | p19 process Update Variable |
| Declarative "Workflow" process types: Start (p16), Suspend, Resume, Terminate, Retry (p19) | native processes | | p16, p19 |
| `apex_workflow.remove_development_instances(p_application_id => 101)` | procedure | | `sql/purge_tasks.sql` |
| `APEX_AUTHENTICATION.LOGIN`, `.SEND_LOGIN_USERNAME_COOKIE`, `.get_login_username_cookie`, `.persistent_cookies_enabled` | package | | p9999 |
| `apex_application.g_print_success_message` | package variable | | p07 process Set Success Message |
| `apex_string.get_initials`, SQL `ora_hash(created_by,45)` | functions | | p07 Comments |
| Oracle-specific SQL constructs to port | | `CONNECT BY` / `START WITH` / `connect_by_isleaf` / `order siblings by` (p04, p05, p07, p01 year generator `dual connect by level <= 10`), `NVL`, `NVL2`, `MEDIAN`, `months_between`, `add_months`, `trunc(sysdate,'YEAR')`, `to_char(..., 'FML999G999G999G990')`, analytic `SUM() OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`, `HAVING` without `GROUP BY` (workflow switch), `ROW_NUMBER() OVER` | p01, p04, p05, p06, p07, p11, workflow |


## 7. Embedded PL/SQL and JavaScript

All embedded code is quoted verbatim, with file and line range, in Appendix A (f101) and Appendix B (f102 differences). Count of snippets per file:

| File (f101) | SQL | PL/SQL | JavaScript | HTML / template | jQuery selector |
|---|---|---|---|---|---|
| `pages/p00001.yaml` | 10 | 0 | 0 | 0 | 0 |
| `pages/p00002.yaml` | 1 | 0 | 0 | 0 | 0 |
| `pages/p00004.yaml` | 1 | 0 | 0 | 0 | 0 |
| `pages/p00005.yaml` | 4 | 1 | 0 | 0 | 0 |
| `pages/p00006.yaml` | 3 | 0 | 0 | 1 | 0 |
| `pages/p00007.yaml` | 11 | 26 | 0 | 2 | 0 |
| `pages/p00008.yaml` | 2 | 0 | 0 | 0 | 0 |
| `pages/p00009.yaml` | 5 | 0 | 0 | 0 | 0 |
| `pages/p00010.yaml` | 1 | 0 | 0 | 0 | 0 |
| `pages/p00011.yaml` | 1 | 0 | 0 | 1 | 0 |
| `pages/p00016.yaml` | 1 | 5 | 0 | 0 | 0 |
| `pages/p00017.yaml` | 1 | 0 | 0 | 1 | 0 |
| `pages/p00018.yaml` | 3 | 0 | 0 | 1 | 0 |
| `pages/p00019.yaml` | 6 | 6 | 5 | 2 | 2 |
| `pages/p00021.yaml` | 3 | 6 | 7 | 1 | 4 |
| `pages/p09999.yaml` | 0 | 3 | 0 | 0 | 0 |
| `shared_components/workflows.yaml` | 4 | 8 | 0 | 0 | 0 |
| `shared_components/lovs.yaml` | 7 | 0 | 0 | 0 | 0 |

Code that carries business behaviour and must be ported (everything else is declarative APEX or APEX-generated console code):

| Location | Kind | Purpose |
|---|---|---|
| `workflows.yaml`, activities Request Submitted, Request Under Review, Request Approved, Request Rejected | PL/SQL | `UPDATE requests SET status = ...` |
| `workflows.yaml`, activity "More than 1 day ?" | SQL | auto-approval switch (section 4) |
| `workflows.yaml`, activity Manual Approval, additional data | SQL | values of the four task parameters |
| p16 process "Request Workflow" | PL/SQL expression + SQL | start condition and request subject |
| p16 buttons | PL/SQL expressions | `:P16_REQUEST_ID IS NULL`, `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'` |
| p05 process before header | PL/SQL | `SELECT ... INTO` of first and last name for the page title (no `NO_DATA_FOUND` handler) |
| p01, p09 chart and card queries | SQL | dashboard KPIs and charts, with hard-coded department ids and year |
| p02, p04, p05, p06, p08, p10, p11, p15 (f102), p17 region queries and where clauses | SQL | lists, hierarchy (`CONNECT BY`), cards, map, calendar |
| `lovs.yaml` MANAGERS, EMPLOYEES, LOCATIONS | SQL | select lists |
| p21 dynamic actions Claim, Approve, Reject | PL/SQL + JavaScript | `apex_approval.claim_task`, `approve_task`, `reject_task` (auto-claim) and success messages |
| p07 dynamic action "Add Comment", process "Set Success Message", button and region conditions | PL/SQL | `apex_approval.add_task_comment`, `apex_application.g_print_success_message`, `apex_approval.is_allowed(...)` per operation |
| p19 process "Update Variable", button conditions | PL/SQL | `apex_workflow.update_variables`, `apex_workflow.is_allowed(...)` |
| p19 dynamic actions (Activity Audit, Edit Variable, enable/disable button) | JavaScript expressions | read `data-*` attributes, compare new and current value |
| p9999 processes | PL/SQL | `apex_authentication.login`, username cookie |
| `authentications.yaml`, scheme JWT | reference only | sentry function `validate_token`, **source not in the repository** |

Oracle-specific constructs that need a PostgreSQL rewrite: `CONNECT BY` / `START WITH` / `connect_by_isleaf` / `ORDER SIBLINGS BY` (recursive CTE), `dual CONNECT BY level <= 10` (`generate_series`), `NVL`, `NVL2`, `MEDIAN` (`percentile_cont(0.5)`), `months_between`, `add_months`, `trunc(sysdate,'YEAR')`, `trunc(date)`, `to_char(..., 'FML999G999G999G990')`, `HAVING` without `GROUP BY`, `ora_hash`, date subtraction returning days.

## 8. `sql/purge_tasks.sql`

```sql
begin
    apex_workflow.remove_development_instances(
        p_application_id => 101
    );
    
    delete from requests;
    
    commit;
end;
```

| Aspect | Finding |
|---|---|
| Purpose | manual maintenance script for the demo environment; nothing in the application calls it |
| Step 1 | `apex_workflow.remove_development_instances(p_application_id => 101)` removes the workflow instances of application 101 that were started on an "In Development" workflow version (in f101: version 1.4), together with their tasks [I] |
| Step 2 | `delete from requests` removes **all** rows of `REQUESTS`, whatever their status |
| Step 3 | `commit` |
| Limits | hard-coded to application 101 (it does nothing for f102's instances); instances of the Active version and their tasks are not removed, so they can point at deleted requests [I] |
| Target | not an application feature. Phase 1 supplies an equivalent developer script under `ddl/` that deletes all workflow and task rows and all requests; it is never run automatically (assumption T9). The legacy script stays unchanged |

## 9. f101 versus f102

f101 is the application that is ported. f102 looks like an earlier snapshot of the same app (older APEX patch, lower workflow version numbers, fewer pages) [I]. Its differences are recorded here and are **not** merged into the target.

| Area | f101 | f102 |
|---|---|---|
| Export | APEX 24.1.7, id offset 14291308611129798 | APEX 24.1.0, id offset 8254011293271162. `f102.sql` header says `APPLICATION 101 - HR APP` and `p_default_application_id=>101`; its alias default is `HR-APP101` while `f102.yaml` says `id: 102`, alias `HR-APP102` |
| Session | rejoin sessions: Enabled for All Sessions | Disabled |
| Authentication schemes | No Authentication, Oracle APEX Accounts (current), JWT | Oracle APEX Accounts (current), JWT (no "No Authentication") |
| Supporting objects | empty definition present | folder absent |
| Pages | 22 | 19: pages 9 (Charts), 10 (Employee Drill Down), 22 (Quick Edit) absent, with their menu and breadcrumb entries |
| Page authentication | pages 1, 2, 4, 5, 6, 8, 11, 13, 14, 15, 16, 17 are **public**; 3, 7, 18, 19, 21 require authentication | **all** pages except 9999 require authentication |
| Component authorization | `Must Not Be Public User` on p02 EDIT column, p03/p13/p14 DELETE/SAVE/CREATE, p15 CREATE, p16 all submit buttons; p02 CREATE has condition "User is Authenticated" | none of these (not needed since pages require login) |
| p01 Home | department donut and job pie select the id and link to page 10; job pie `ORDER BY 3 ASC` | no ids, no drill-down links; `ORDER BY 2 ASC` |
| p15 Requests | IR on table REQUESTS; columns include Employee (LOV EMPLOYEES), Created, Updated (SINCE) | IR on SQL `requests r JOIN employees e` selecting request_id, employee_id, start_date, end_date, reason, status; EMPLOYEE_ID shown as number "Employee Id"; no Created/Updated |
| LOV EMPLOYEES | `first_name \|\| ' ' \|\| last_name`, sort by NAME | `employee_id \|\| ' - ' \|\| first_name \|\| ' ' \|\| last_name`, sort by ID |
| Task definition participants | HR_DEV, HR_ADMIN, ALICE (potential owner + business admin) | HR_ADMIN, ALICE |
| Workflow versions | 1.3 Active, 1.4 In Development (identical) | 1.1 Active, 1.2 In Development |
| Active workflow switch "More than 1 day ?" | `HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1` (inclusive days > 1, i.e. review from 2 days) | v1.1: `WHERE request_id = :request_id AND trunc(end_date) - trunc(start_date) > 1` (date difference > 1, i.e. review only from 3 inclusive days; 1- and 2-day requests auto-approve). v1.2 (dev) equals f101 |
| Active workflow human-task subject | `&REQUEST_SUBJECT.` | v1.1: `Request from &EMPLOYEE.`; v1.2 equals f101 |
| Cosmetics | Delete buttons `t-Button--danger` (p03, p13, p14), p16 Delete `u-danger`, `enable-meta-tags: false` on public pages | absent |
| Pages 7, 18, 19, 21, 9999, page groups, ACL roles, authorization schemes | identical | identical |

Additional differences: f102 has no "No Authentication" scheme; `f102.sql` still carries `p_default_application_id=>101` and alias `HR-APP101` while `f102.yaml` says id 102 and alias `HR-APP102`; the f102 navigation menu and breadcrumb have no Charts and Quick Edit entries. Pages 7, 18, 19, 21, 9999, `authorizations.yaml`, `acl_roles.yaml`, `build_options.yaml`, `plugins.yaml`, `app_static_files.yaml`, `page_groups.yaml` and the navigation bar are identical.

## 10. Legacy quirks to port faithfully

1. Workflow auto-approves when the inclusive day count is <= 1 (f101 active v1.3); also for end_date < start_date because no validation exists. Status sequence: `Draft` -> `Submitted` -> (`Under Review` -> task) -> `Approved` / `Rejected`. Any task outcome other than `APPROVED` rejects.
2. "Save Only" keeps status `Draft` (no workflow); "Submit Request" saves and starts the workflow; a submitted request can no longer be edited but can still be deleted; deletion does not touch the workflow/task.
3. `P16_EMPLOYEE_ID` is a free choice among all employees; requests list (p15) and calendar (p17) are unfiltered; calendar hides `Draft` and `Rejected`.
4. Task definition says initiator cannot complete; the workflow activity overrides with `initiator-can-complete: true`.
5. Task/workflow participants are hard-coded APEX user names (`HR_DEV`, `HR_ADMIN`, `ALICE`).
6. Home KPIs and charts contain hard-coded department ids (30, 50, 60, 80, 100), year 2014 and `count > 2`; KPI "Departments" counts distinct department ids of employees.
7. LOV `MANAGERS` lists all employees.
8. p06: order-by clause STATE_PROVINCE defined but not offered in the select list; search column list names COUNTRY_NAME which is not in the query; cards show COUNTRY_ID not the country name. p06/p11 use inner joins (departments without location / locations without department are invisible). No Create entry points for departments and locations.
9. p10 filter excludes employees with NULL department.
10. Public pages 13, 14, 16, 22 expose forms read-only to anonymous users (DML buttons / grid editing hidden by `Must Not Be Public User`); page 3 requires login.
11. Tasks/Workflows menu entries need `Admin Role`, but pages 18/21/7/19 themselves only need authentication; `User Auth Scheme` and page group `Administration` are unused.
12. p19 DA `Cancel Edit Variable` targets non-existent item `P48_NEW_VALUE`; activity static id typo `request_under_reivew`.
13. p05 before-header SELECT INTO has no NO_DATA_FOUND handler.
14. `sql/purge_tasks.sql` deletes all REQUESTS rows and removes development workflow instances of app 101.
15. The workflow initiator is the session user, not the employee selected in `P16_EMPLOYEE_ID`; the task definition forbids completion by the initiator, the workflow activity allows it, and the activity wins.
16. p21: `P21_SHOW_EXPIRED` refreshes the list but is not passed to `apex_approval.get_tasks`, so it has no effect; Approve and Reject are shown for every approval task whatever its state.
17. p17: the calendar hides `Draft` and `Rejected` requests; `Approved` is green, the rest gray.
18. p01 "Salary Growth": the year generator yields the ten years before the current year (the current year is excluded) and the value is a running total of today's salaries by hire year.

## 11. Assumptions & ambiguities

Every point where the export is silent or contradictory, with the assumption that later phases must follow. Ids are stable; later phases reference them.

### 11.1 Data model

| Id | Ambiguity | Assumption |
|---|---|---|
| D1 | No DDL and no seed data in either export | PostgreSQL schema = standard Oracle HR sample schema (7 tables with their standard keys and constraints) plus the inferred objects of section 6 |
| D2 | Seed data unknown. p01 hard-codes `>= 2014` and the last ten years, which only gives useful charts with recent hire dates | Seed the standard HR rows (107 employees, 27 departments, 19 jobs, 23 locations, 25 countries, regions, 10 job history rows) with the hire dates of the current Oracle `db-sample-schemas` HR release (2011-2018). Synthetic data, documented in phase 1 |
| D3 | `REQUESTS` has no DDL | Columns as in section 6: `request_id` generated PK, `employee_id` NOT NULL FK, `start_date`, `end_date` DATE NOT NULL, `reason` VARCHAR(50) NOT NULL, `status` VARCHAR(20) NOT NULL default `Draft`, `created`, `updated`. **No** check constraint on `end_date >= start_date`, on `reason` or on `status` (the legacy app has no such validation and the auto-approval of end < start must survive) |
| D4 | `REQUESTS.CREATED` / `UPDATED` are shown but never set by a page | `created` = insert time, `updated` = time of insert and of every later update including workflow status changes; both maintained by the database (default and trigger) |
| D5 | Primary keys of the four DML forms are display-only; no sequence is referenced | Sequences: employees continue after the highest seeded id (207), departments step 10 from 280, locations step 100 from 3300 (standard HR sequences), requests from 1. Quick Edit (p22) may send an explicit `employee_id`; when it is empty the sequence is used |
| D6 | `EMP_HIERARCHY_VIEW` definition missing | `employee_id`, `first_name || ' ' || last_name AS employee_name`, `manager_id`, `job_title` from employees join jobs (same expression as the inline hierarchy query of p05) |
| D7 | `JOB_DETAILS_VIEW` definition missing | one row per job: `job_id`, `job_title`, `current_employees` = count of employees, `past_employees` = count of `job_history` rows, `min_salary`, `avg_salary`, `max_salary` = aggregates of the current employees' salary (left join: jobs without employees show 0 and NULL). An `AVG_SALARY` column cannot come from `JOBS`, so `JOBS.MIN_SALARY/MAX_SALARY` are not used here |
| D8 | `LOCATIONS.LATITUDE` / `LONGITUDE` are not standard HR; precision and values unknown | nullable `NUMERIC(9,6)`, seeded with approximate coordinates of the standard HR cities; no range validation (the form has none) |
| D9 | Column sizes not confirmed by the export (`COUNTRY_NAME`, `REASON`, `STATUS`) | standard HR sizes; `country_name` VARCHAR(60); `reason` VARCHAR(50); `status` VARCHAR(20) |
| D10 | Standard HR trigger `UPDATE_JOB_HISTORY` and procedures `ADD_JOB_HISTORY`, `SECURE_DML` are not evidenced | not ported; `JOB_HISTORY` is seed-only and read-only as in the pages. Risk: the live demo database may have the trigger enabled |
| D11 | Standard HR check and unique constraints (`EMP_EMAIL_UK`, `EMP_SALARY_MIN`, `JHIST_DATE_INTERVAL`) are not evidenced | kept, because they belong to the schema the README names; a violation is returned as an error message as APEX would show the ORA error |
| D12 | Deleting a row that other rows reference (employee with reports, department with employees, employee with requests) | no cascade; the foreign key error is returned to the user (HTTP 409), as the legacy DML would fail with ORA-02292 |
| D13 | `validate_token` has no source | not ported; documented only |

### 11.2 Workflow and tasks

| Id | Ambiguity | Assumption |
|---|---|---|
| W1 | Which workflow version to port | f101 Version 1.3 (Active). Version 1.4 is identical; f102 Version 1.1 is a documented variant |
| W2 | Auto-approval threshold differs between f101 and f102 | f101 rule: manual approval only when `end_date - start_date + 1 > 1`; otherwise `Approved` without a task |
| W3 | End date before start date, or missing dates | no validation is added; the request is auto-approved (legacy quirk) |
| W4 | "Initiator can complete": N in the task definition, true in the workflow activity | the activity wins: the submitting user may approve the request if their role allows approving |
| W5 | Outcome values are not listed | `APPROVED` and `REJECTED`; anything other than `APPROVED` leads to `Rejected` |
| W6 | Effect of cancelling a task (page 7) on the workflow is engine behaviour | the task becomes Cancelled, the workflow instance stays Active and waits at "Manual Approval", the request stays `Under Review`; an ADMIN can terminate the instance |
| W7 | Effect of terminating or suspending a workflow instance | terminate: instance Terminated, its open task Cancelled, request status unchanged. Suspend: task actions are refused until resume. Retry is offered only for a Faulted instance |
| W8 | Several potential owners | one task per request; first user to approve or reject decides; no quorum |
| W9 | One analysis slice stated that editing a request restarts the workflow while an earlier task is open | Not reachable: both Submit buttons and both Save buttons have the condition "new, or status `Draft`". The API refuses update and submit for a request that is not `Draft` (HTTP 409); one workflow instance per request |
| W10 | Deleting a submitted request | allowed in any status; the workflow instance and task rows stay (no foreign key from workflow/task tables to `requests`) |
| W11 | Meaning of `apex_approval.get_tasks('MY_TASKS')` and `is_allowed` | section 5.3: MANAGER and ADMIN see all "Request Approval" tasks; EMPLOYEE sees none. Approve/reject from the list claim automatically; approve/reject of a task that is not open returns an error |
| W12 | Meaning of `apex_workflow.get_workflows('ADMIN_WORKFLOWS')` | all instances, for ADMIN only |
| W13 | Values of the APEX-supplied LOVs (task priority, type, state; workflow state) are not in the export | APEX 24.1 values: priority 1-Urgent, 2-High, 3-Medium, 4-Low, 5-Lowest; task states Unassigned, Assigned, Completed, Cancelled (Info Requested, Expired, Errored are never produced); workflow states Active, Completed, Suspended, Terminated, Faulted |
| W14 | Trailing semicolons in the f102 v1.1 switch query and in the additional-data query | irrelevant for the target; the queries are ported by meaning |
| W15 | Task parameters Start Date / End Date are strings in the NLS-dependent format `DS` | stored as text in ISO format `YYYY-MM-DD` |

### 11.3 Security

| Id | Ambiguity | Assumption |
|---|---|---|
| S1 | f101 makes 16 pages public (anonymous read, including salaries); f102 requires login everywhere | the target requires login for every route except `/login` (f102 behaviour). Reason: the requested roles are ADMIN, MANAGER, EMPLOYEE and none is anonymous. Deliberate deviation from f101; all f101 write rules ("Must Not Be Public User") are then satisfied by every role |
| S2 | No role check on HR data or requests in the export; "User Auth Scheme" is unused | ported faithfully: every role may read and write employees, departments, locations and requests (section 5.3). Restricting writes to ADMIN/MANAGER would be an improvement, so it is **not** done; flagged for the reviewers |
| S3 | ACL role assignments and users are not in the export | table `app_users` with one role per user; seed users of section 5.2 |
| S4 | "Tasks" menu entry needs Admin Role although the approvers are named users whose ACL roles are unknown | menu entry visible to MANAGER and ADMIN, so that approvers can reach their tasks; "Workflows" entry visible to ADMIN only |
| S5 | `ALICE` is Workflow Owner and Business Administrator; `HR_DEV` is Business Administrator | participant lists collapse into roles: business-administrator and workflow rights belong to ADMIN only; `alice` and `hr_dev` are MANAGER |
| S6 | Pages 18, 19, 21, 7 have no page authorization; the engine filters the data | routes `/tasks` and `/tasks/:id` open for every role (EMPLOYEE gets an empty list); `/workflows` API returns 403 for non-ADMIN and the route is hidden |
| S7 | Current scheme is APEX accounts; a JWT scheme exists but is not current | username/password login against `app_users` (BCrypt hash), user name case-insensitive, stateless JWT issued by the backend; signing secret and seed passwords from environment variables with documented dev defaults |
| S8 | No link between a login user and an employee | none is added; the request form keeps the free choice among all employees and the lists keep showing all requests |
| S9 | "Remember username" cookie of page 9999 | checkbox kept; the user name is stored in browser local storage |
| S10 | Session state protection, checksums, rejoin sessions | APEX mechanisms without a target equivalent; not ported |

### 11.4 User interface

| Id | Ambiguity | Assumption |
|---|---|---|
| U1 | Interactive Report / Interactive Grid end-user features (saved reports, pivot, control break, flashback, subscriptions, PDF/Excel) | ported: search, column sort, column filter, pagination, CSV download. The rest is out of scope |
| U2 | No Create entry point for departments (p06) and locations (p11) although forms 13 and 14 have a CREATE button | create endpoints and form mode exist, routes `/departments/new` and `/locations/new` work, but no Create button is added to pages 6 and 11 |
| U3 | p06 defines an order-by on `STATE_PROVINCE` that the select list does not offer; the search lists `COUNTRY_NAME`, which the query does not return | only "Department Name" is offered; search covers the columns of the query |
| U4 | Delete confirmation text `&APP_TEXT$DELETE_MSG!RAW.` and success messages are not defined in the export | APEX default texts: "Would you like to perform this delete action?"; success message "Action Processed." |
| U5 | Format masks: application default `DS`, explicit masks `YYYY-MM-DD`, `SINCE`, `FML999G999G999G990` | API sends ISO-8601; UI uses the explicit mask where defined, otherwise en-US short date; `FML` = `$` with thousands separators; `SINCE` = relative time |
| U6 | Lost-update protection of forms ("Row Values") | the API returns a checksum of the row with each record and requires it on update and delete; mismatch gives HTTP 409 |
| U7 | p05 with an unknown employee id raises `NO_DATA_FOUND` | HTTP 404 and a not-found page |
| U8 | p19 defects: "Cancel Edit Variable" sets non-existent item `P48_NEW_VALUE`; the Edit link uses `&VALUE!ATTR.`, which the query does not return | cancel closes the popup; the popup is pre-filled with the variable's display value. Listed as legacy defects that are not reproduced |
| U9 | p07 keeps the dialog open for request `SAVE` although no SAVE button exists; Claim has no success message | ignored; claim reloads the drawer without a message |
| U10 | Maps (p11) use the APEX map region with Oracle base maps | an open map component with OpenStreetMap tiles; points, tooltip and click-to-edit as in the export |
| U11 | PWA install entry, "Built with APEX" footer, theme roller options | not ported |
| U12 | Workflow diagram region of p19 | a static diagram of the nine activities with the instance's activity states |

### 11.5 Target scope

| Id | Ambiguity | Assumption |
|---|---|---|
| T1 | f101 or f102 as the base | f101 in every case of difference, except S1 |
| T2 | Pages 9, 10, 22 exist only in f101 | ported |
| T3 | Dead configuration: "User Auth Scheme", page group "Administration", build option "Commented Out", authentication schemes "No Authentication" and "JWT" | not ported |
| T4 | APEX engine tables behind tasks and workflows have no schema in the export | own tables (section 12.1) exposing the columns that pages 7, 18, 19, 21 read |
| T5 | Workflow execution model | the workflow runs synchronously in the transaction of the submit request and of the approve/reject request; each activity is recorded in `workflow_activities` and `workflow_audit` |
| T6 | `Submitted` is transient | still written and audited, then overwritten in the same transaction |
| T7 | Hard-coded values on p01 (departments 30, 50, 60, 80, 100; year 2014; count > 2) | ported as they are |
| T8 | Task operations request information, submit information, invite participant, remove participant, renew, edit parameter | not ported. Renew needs an expired task (no expiration policy), edit parameter needs an updatable parameter (none), participants are role-based (S5), and the information exchange has no counterpart in the request flow. The buttons are omitted |
| T9 | `sql/purge_tasks.sql` | equivalent developer script in `ddl/`, run manually only |

## 12. Target design decisions

Binding for phases 1 to 4. A later phase that has to deviate records it in its own "Assumptions" section with a reference to the id used here.

### 12.1 PostgreSQL table list

Type mapping: `NUMBER(p)` → `integer` (`bigint` for generated ids of new tables), `NUMBER(p,s)` → `numeric(p,s)`, `VARCHAR2(n)` → `varchar(n)`, `CHAR(2)` → `char(2)`, `DATE` without time semantics → `date`, `DATE` with time (`created`, `updated`) → `timestamp`. Names are lower case.

| # | Object | Kind | Origin | Columns (PostgreSQL) |
|---|---|---|---|---|
| 1 | `regions` | table | HR | `region_id` integer PK, `region_name` varchar(25) |
| 2 | `countries` | table | HR | `country_id` char(2) PK, `country_name` varchar(60), `region_id` integer FK regions |
| 3 | `locations` | table | HR + INF | `location_id` integer PK (sequence `locations_seq`), `street_address` varchar(40), `postal_code` varchar(12), `city` varchar(30) NOT NULL, `state_province` varchar(25), `country_id` char(2) FK countries, `latitude` numeric(9,6), `longitude` numeric(9,6) |
| 4 | `departments` | table | HR | `department_id` integer PK (sequence `departments_seq`), `department_name` varchar(30) NOT NULL, `manager_id` integer FK employees, `location_id` integer FK locations |
| 5 | `jobs` | table | HR | `job_id` varchar(10) PK, `job_title` varchar(35) NOT NULL, `min_salary` integer, `max_salary` integer |
| 6 | `employees` | table | HR | `employee_id` integer PK (sequence `employees_seq`), `first_name` varchar(20), `last_name` varchar(25) NOT NULL, `email` varchar(25) NOT NULL UNIQUE, `phone_number` varchar(20), `hire_date` date NOT NULL, `job_id` varchar(10) NOT NULL FK jobs, `salary` numeric(8,2) CHECK (> 0), `commission_pct` numeric(2,2), `manager_id` integer FK employees, `department_id` integer FK departments |
| 7 | `job_history` | table | HR | `employee_id` integer FK employees, `start_date` date, `end_date` date NOT NULL CHECK (> start_date), `job_id` varchar(10) NOT NULL FK jobs, `department_id` integer FK departments, PK (`employee_id`, `start_date`) |
| 8 | `requests` | table | INF (D3, D4) | `request_id` bigint PK (sequence `requests_seq`), `employee_id` integer NOT NULL FK employees, `start_date` date NOT NULL, `end_date` date NOT NULL, `reason` varchar(50) NOT NULL, `status` varchar(20) NOT NULL DEFAULT 'Draft', `created` timestamp NOT NULL DEFAULT now, `updated` timestamp NOT NULL (trigger) |
| 9 | `emp_hierarchy_view` | view | INF (D6) | `employee_id`, `employee_name`, `manager_id`, `job_title` |
| 10 | `job_details_view` | view | INF (D7) | `job_id`, `job_title`, `current_employees`, `past_employees`, `min_salary`, `avg_salary`, `max_salary` |
| 11 | `app_users` | table | new (S3, S7) | `user_id` bigint PK, `username` varchar(100) NOT NULL UNIQUE (stored upper case), `password_hash` varchar(100) NOT NULL, `role` varchar(20) NOT NULL CHECK in (`ADMIN`, `MANAGER`, `EMPLOYEE`), `enabled` boolean NOT NULL |
| 12 | `workflow_instances` | table | new (T4), replaces `apex_workflow.get_workflows` | `workflow_id` bigint PK, `workflow_def_name` varchar(100) (`Request Workflow`), `workflow_version` varchar(20) (`1.3`), `title` varchar(400), `initiator` varchar(100), `state` varchar(20) (`ACTIVE`, `COMPLETED`, `SUSPENDED`, `TERMINATED`, `FAULTED`), `request_id` bigint (no FK, W10), `created_on` timestamp, `last_updated_on` timestamp |
| 13 | `workflow_activities` | table | new, replaces `APEX_WORKFLOW_ACTIVITIES` | `activity_id` bigint PK, `workflow_id` FK, `static_id` varchar(50), `name` varchar(100), `type` varchar(50), `state` varchar(20) (`WAITING`, `COMPLETED`, `TERMINATED`, `FAULTED`), `error_message` varchar(4000), `start_time`, `end_time` timestamp, `retry_count` integer, `due_on` timestamp |
| 14 | `workflow_variables` | table | new, replaces `APEX_WORKFLOW_VARIABLES` | `variable_id` bigint PK, `workflow_id` FK, `static_id` varchar(50), `label` varchar(100), `variable_type` varchar(20) (`VARIABLE`, `PARAMETER`), `data_type` varchar(20), `value` varchar(4000) |
| 15 | `workflow_audit` | table | new, replaces `APEX_WORKFLOW_AUDIT` | `audit_id` bigint PK, `workflow_id` FK, `activity_id` bigint NULL, `action` varchar(50), `display_msg` varchar(4000), `created_by` varchar(100), `created_on` timestamp |
| 16 | `tasks` | table | new, replaces `APEX_TASKS` / `apex_approval.get_tasks` | `task_id` bigint PK, `workflow_id` bigint FK, `activity_id` bigint, `task_def_name` varchar(100) (`Request Approval`), `task_type` varchar(20) (`APPROVAL`), `subject` varchar(400), `request_id` bigint (no FK), `initiator` varchar(100), `actual_owner` varchar(100), `priority` integer DEFAULT 3, `due_on` timestamp, `state` varchar(20) (`UNASSIGNED`, `ASSIGNED`, `COMPLETED`, `CANCELLED`), `outcome` varchar(20) (`APPROVED`, `REJECTED`), `created_on`, `last_updated_on` timestamp |
| 17 | `task_parameters` | table | new, replaces `APEX_TASK_PARAMETERS` | `task_id` FK, `param_static_id` varchar(50), `param_label` varchar(100), `param_value` varchar(4000), `is_visible` boolean, `is_updatable` boolean, PK (`task_id`, `param_static_id`) |
| 18 | `task_comments` | table | new, replaces `APEX_TASK_COMMENTS` | `comment_id` bigint PK, `task_id` FK, `text` varchar(4000), `created_by` varchar(100), `created_on` timestamp |
| 19 | `task_history` | table | new, replaces `apex_approval.get_task_history` | `history_id` bigint PK, `task_id` FK, `event_type` varchar(50), `display_msg` varchar(4000), `event_creator` varchar(100), `event_timestamp` timestamp |

Not created: tables for task participants and ACL roles (role-based, S5), any object for `validate_token`, `UPDATE_JOB_HISTORY` (D10), `EMP_DETAILS_VIEW` (unused).

### 12.2 Request status values

| Value stored in `requests.status` | Set by | Editable | On calendar |
|---|---|---|---|
| `Draft` | create / save without submit | yes | no |
| `Submitted` | workflow activity "Request Submitted" (transient) | no | yes, gray |
| `Under Review` | workflow, when inclusive days > 1 | no | yes, gray |
| `Approved` | workflow, automatic (inclusive days <= 1) or task outcome `APPROVED` | no | yes, green |
| `Rejected` | workflow, task outcome other than `APPROVED` | no | no |

The strings are stored and returned exactly as written (mixed case, space in `Under Review`). Request reasons are the four static values `Maternity Leave`, `Medical Appointment`, `Sick Leave`, `Vacation`. Related fixed values: task state and outcome, workflow state and activity state as listed in 12.1; task priority 1 to 5 with labels of W13.

### 12.3 Role mapping

As defined in section 5.2 and 5.3: `ADMIN` ← "Admin Role" + workflow administrator/owner + task business administrator; `MANAGER` ← task potential owner; `EMPLOYEE` ← "User Role" / any authenticated user. One role per user; the roles are ordered (ADMIN includes MANAGER includes EMPLOYEE). Every API except login requires authentication (S1). Seed users `hr_admin` (ADMIN), `alice` (MANAGER), `hr_dev` (MANAGER), `employee` (EMPLOYEE).

### 12.4 API resource list

Base path `/api`. JSON, ISO-8601 dates, JWT bearer token. "all" = every authenticated role.

| Resource | Methods | Roles | Legacy origin |
|---|---|---|---|
| `/api/auth/login` | POST | public | p9999 |
| `/api/auth/me` | GET | all | `&APP_USER.`, menu visibility |
| `/api/dashboard/kpis`, `/api/dashboard/employees-by-department`, `/api/dashboard/employees-by-hire-year`, `/api/dashboard/employees-by-job`, `/api/dashboard/salary-growth`, `/api/dashboard/salary-distribution` | GET | all | p01 regions |
| `/api/employees` | GET (search, sort, filter, page; filters `departmentId`, `jobId` for p10), POST | all | p02, p10, p03, p22 |
| `/api/employees/{id}` | GET, PUT, DELETE | all | p03, p05 details |
| `/api/employees/batch` | POST (created, updated, deleted rows of the grid) | all | p22 |
| `/api/employees/hierarchy` | GET (whole tree) | all | p04 |
| `/api/employees/{id}/hierarchy`, `/api/employees/{id}/department`, `/api/employees/{id}/job-history` | GET | all | p05 regions |
| `/api/departments` | GET (facets, search, order), POST | all | p06, p13 |
| `/api/departments/{id}` | GET, PUT, DELETE | all | p13 |
| `/api/locations` | GET (map rows with facets), POST | all | p11, p14 |
| `/api/locations/{id}` | GET, PUT, DELETE | all | p14 |
| `/api/jobs` | GET (`job_details_view`) | all | p08 |
| `/api/jobs/{id}/current-employees`, `/api/jobs/{id}/past-employees` | GET | all | p08 detail grids |
| `/api/charts/employees-by-job`, `/api/charts/average-salary-by-job`, `/api/charts/salary-range-by-job` | GET | all | p09 |
| `/api/lovs/{name}` with `managers`, `employees`, `departments`, `jobs`, `locations`, `countries`, `request-reasons`, `task-priorities`, `task-states`, `workflow-states` | GET | all | `lovs.yaml`, inline LOVs |
| `/api/requests` | GET, POST (`submit=true|false`) | all | p15, p16 INSERT / INSERT-BEFORE-SUBMIT |
| `/api/requests/{id}` | GET, PUT (`submit=true|false`, only `Draft`), DELETE (any status) | all | p16 |
| `/api/calendar` | GET (`start`, `end`) | all | p17 |
| `/api/tasks` | GET (filters, sort) | all; rows only for MANAGER, ADMIN | p21 |
| `/api/tasks/{id}` | GET (overview, parameters, allowed operations) | MANAGER, ADMIN | p07 |
| `/api/tasks/{id}/claim`, `/release`, `/approve`, `/reject`, `/delegate` | POST | MANAGER, ADMIN | p21, p07 |
| `/api/tasks/{id}/priority`, `/due-date`, `/cancel` | POST | ADMIN | p07 |
| `/api/tasks/{id}/comments` | GET, POST | MANAGER, ADMIN | p07 |
| `/api/tasks/{id}/history` | GET | MANAGER, ADMIN | p07 |
| `/api/tasks/{id}/delegates` | GET | MANAGER, ADMIN | p07 `get_task_delegates` |
| `/api/workflows` | GET (filters, sort) | ADMIN | p18 |
| `/api/workflows/{id}` | GET (subject, activities, variables, parameters, history) | ADMIN | p19 |
| `/api/workflows/{id}/activities/{activityId}/audit` | GET | ADMIN | p19 Activity Audit |
| `/api/workflows/{id}/suspend`, `/resume`, `/terminate`, `/retry` | POST | ADMIN | p19 |
| `/api/workflows/{id}/variables/{staticId}` | PUT | ADMIN | p19 Update Variable |

Errors: 400 validation (required, max length), 401 not logged in, 403 role, 404 unknown id, 409 lost update, foreign-key conflict, or operation not allowed in the current state.

### 12.5 Page → React route list

| APEX page | Name | React route | Presentation | Roles |
|---|---|---|---|---|
| 0 | Global Page | application shell (side menu, top bar with user name and Sign Out, breadcrumb) | layout | all |
| 9999 | Login Page | `/login` | page | public |
| 1 | Home | `/` | page | all |
| 10 | Employee Drill Down | `/drill-down?departmentId=` or `?jobId=` | modal over Home | all |
| 2 | Employees | `/employees` | page | all |
| 3 | Employee Form | `/employees/new`, `/employees/:id/edit` | drawer over Employees | all |
| 5 | Employee Details | `/employees/:id` | page | all |
| 4 | Employee Hierarchy | `/employees/hierarchy` | page | all |
| 22 | Quick Edit | `/employees/quick-edit` | page | all |
| 6 | Departments | `/departments` | page | all |
| 13 | Department Form | `/departments/:id/edit` (`/departments/new` without a button, U2) | modal over Departments | all |
| 11 | Locations | `/locations` | page | all |
| 14 | Location Form | `/locations/:id/edit` (`/locations/new` without a button, U2) | modal over Locations | all |
| 8 | Job Titles | `/jobs` | page | all |
| 9 | Charts | `/jobs/charts` | page | all |
| 15 | Requests | `/requests` | page | all |
| 16 | Request Form | `/requests/new`, `/requests/:id` | modal over Requests | all |
| 17 | Calendar | `/requests/calendar` | page | all |
| 21 | Tasks | `/tasks` | page; menu entry for MANAGER, ADMIN | all |
| 7 | Task Details | `/tasks/:id` | drawer over Tasks | MANAGER, ADMIN |
| 18 | Workflows | `/workflows` | page; menu entry for ADMIN | ADMIN |
| 19 | Workflow Form | `/workflows/:id` | drawer over Workflows | ADMIN |

Navigation menu of the target (from `lists.yaml`): Home; Employees › Hierarchy, Quick Edit; Departments › Locations; Job Titles › Charts; Requests › Calendar, Tasks (MANAGER, ADMIN), Workflows (ADMIN). Breadcrumbs follow `breadcrumbs.yaml`.

## 13. Detailed page inventory

One sub-section per page of f101 in page order, each with regions and their type, source SQL, items, buttons, validations, computations, processes, dynamic actions, branches, authorization and the f102 difference. Facts that hold for every page:

- No page has a page group, a page-level authorization scheme, a computation, or page-level JavaScript/CSS.
- Validations and a branch exist only on page 7.
- Page access protection is "Arguments Must Have Checksum", form auto-complete is off.
- Pages 7, 18, 19, 21 and 9999 are identical in f101 and f102.

A mechanically generated census of every component follows the prose descriptions.

### Page 0 — Global Page
`p00000.yaml` contains only `id: 0` and `name: Global Page`. No regions, items, buttons, processes or dynamic actions. Identical in f101 and f102.


### Page 1 — Home (dashboard)
No items, buttons, processes, dynamic actions. Six regions, all in BODY, no breadcrumb region:

| Seq | Region | Type | Details |
|---|---|---|---|
| 10 | KPI Cards | Cards (template Cards Container, grid, auto columns, pagination Scroll) | title=`TITLE`, body=`VALUE`, icon class column=`ICON` (position Start); `LINK` column selected but unused (no card action) |
| 20 | Employees Distribution by Department | Chart: Donut, height 300, "other" threshold 0.04, value Decimal 0 dp, legend shown | label=`DEPARTMENT_NAME`, value=`TOTAL_EMPLOYEES`; **slice link -> page 10 with `P10_DEPARTMENT_ID=&DEPARTMENT_ID.`** |
| 30 | Employees by Hire Date | Chart: Area, vertical, not stacked, height 300, legend hidden, x-axis title `Year`, y Decimal 0 dp | label=`YEAR`, value=`TOTAL_EMPLOYEES` |
| 40 | Employees Distribution by Job Title | Chart: Pie, height 300, "other" threshold 0.05, legend shown | label=`JOB_TITLE`, value=`TOTAL_EMPLOYEES`; **slice link -> page 10 with `P10_JOB_ID=&JOB_ID.`** |
| 50 | `Salary Growth Over the Years by Department ` (name has a trailing space) | Chart: Area, vertical, **stacked**, height 300, fill gaps / render gap as zero, sort Label Ascending, legend shown, x title `Year` | 5 hard-coded series (below); series-name=`DEPARTMENT_NAME`, label=`YEAR`, value=`CUMULATIVE_SALARY` |
| 60 | Salary Distribution by Department | Chart: Range (series type Bar Range), horizontal, height 300, legend hidden, y title `Salary ($)` | label=`DEPARTMENT_NAME`, low=`MIN_SALARY`, high=`MAX_SALARY` (median/average selected but not mapped) |

KPI Cards (`export/f101/readable/application/pages/p00001.yaml`):
```sql
SELECT
    'Total Employees' AS title,
    to_char(count(*)) AS value,
    'fa fa-users'     AS icon,
    NULL              AS link
FROM
    employees
UNION ALL
SELECT
    'Departments',
    to_char(COUNT(DISTINCT department_id)),
    'fa fa-building-o',
    NULL
FROM
    employees
UNION ALL
SELECT
    'Average Salary',
    to_char(
        round(
            avg(salary),
            0
        ),
        'FML999G999G999G990'
    ),
    'fa fa-money-bag',
    NULL
FROM
    employees
UNION ALL
SELECT
    'New Hires This Year',
    to_char(count(*)),
    'fa fa-briefcase',
    NULL
FROM
    employees
WHERE
    EXTRACT(YEAR FROM hire_date) = EXTRACT(YEAR FROM sysdate)
```
Quirk: "Departments" counts distinct `department_id` **in EMPLOYEES** (departments with at least one employee), not rows of DEPARTMENTS.

Employees Distribution by Department (f101):
```sql
SELECT
    d.department_name,
    d.department_id,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN departments d ON e.department_id = d.department_id
GROUP BY
    d.department_name,
    d.department_id
```
Employees Distribution by Job Title (f101):
```sql
SELECT
    j.job_title,
    j.job_id,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN jobs j ON e.job_id = j.job_id
GROUP BY
    j.job_title,
    j.job_id
ORDER BY
    3 ASC
```
Employees by Hire Date (note hard-coded `>= 2014` and the trailing `;` in the source):
```sql
select
    extract(year from e.hire_date) as year,
    count(distinct e.employee_id)  as total_employees
from
    employees e
group by
    extract(year from e.hire_date)
having
    extract(year from e.hire_date) >= 2014
order by
    year asc;
```
Salary Distribution by Department (only departments with more than 2 employees):
```sql
select
    d.department_name,
    min(e.salary)           as min_salary,
    max(e.salary)           as max_salary,
    round(median(e.salary)) as median_salary,
    round(avg(e.salary))    as average_salary
from employees e
     join departments d 
       on d.department_id = e.department_id
group by
    d.department_name
having 
    count(employee_id) > 2
order by
    d.department_name asc
```
Salary Growth: five series with identical SQL except the final filter. Series (execution sequence -> department id): Finance (10 -> `100`), IT (20 -> `60`), Purchasing (30 -> `30`), Shipping (40 -> `50`), Sales (50 -> `80`). Shipping series verbatim:
```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 50 -- Shipping
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```
(other series end with `x.department_id = 80 -- Sales`, `= 60 -- IT`, `= 30 -- Purchasing`, `= 100 -- Finance`.)
Semantics/quirks: the year generator is `add_months(trunc(sysdate,'YEAR'), -12*level+1)` for level 1..10 -> months offset -11, -23, ... i.e. February of (current year-1) ... (current year-10): **the current year is excluded; 10 years ending last year**. "Salary growth" is the running total of current salaries of employees grouped by hire year (not historical payroll).

**f102 diff (page 1):** authentication `Page Requires Authentication`; the two distribution queries do not select/group by the id column (`d.department_id` / `j.job_id` removed; job query orders by `2 ASC`) and **neither chart has a link** (page 10 does not exist in f102). Everything else identical.


### Page 2 — Employees (Interactive Report)
Regions: `Breadcrumb` (Title Bar, shared breadcrumb) and `Employees` — Interactive Report, SQL:
```sql
select
    employee_id,
    first_name,
    last_name,
    hire_date,
    department_id,
    job_id,
    salary,
    commission_pct,
    manager_id,
    email,
    phone_number,
    null as edit,
    null as details
from
    employees
order by
    employee_id asc
```
IR settings: link column excluded; pagination `Row Ranges X to Y` bottom-right; search bar (search field, finder drop-down, reports select list; no rows-per-page selector); Actions menu with filter, select columns, rows per page, sort, control break, highlight, compute, aggregate, chart, group by, pivot, flashback, save report (no save public), reset, help, download (CSV, HTML, Excel, PDF, send as e-mail), subscription; heading fixed to page; no-data message `No data found.` Default saved report "Primary Report" (alias 70451) displays, in order: `EDIT:DETAILS:EMPLOYEE_ID:FIRST_NAME:LAST_NAME:EMAIL:DEPARTMENT_ID:JOB_ID:HIRE_DATE:SALARY` (`f101.sql` `create_worksheet_rpt`), no default sort beyond the SQL order.

| Column | Seq | Type | Heading | Format / LOV / link | Security |
|---|---|---|---|---|---|
| EDIT | 10 | Link | Edit | -> page 3, `P3_EMPLOYEE_ID=#EMPLOYEE_ID#`; text `<span role="img" aria-label="Edit" class="fa fa-edit" title="Edit"></span>` | **f101: `Must Not Be Public User`**; f102: none |
| DETAILS | 20 | Link | Details | -> page 5, `P5_EMPLOYEE_ID=#EMPLOYEE_ID#`; text `<span role="img" aria-label="Details" class="fa fa-glasses" title="Details"></span>` | – |
| EMPLOYEE_ID | 40 | Plain Text (PK) | Employee ID | – | – |
| FIRST_NAME | 50 | Plain Text | First Name | – | – |
| LAST_NAME | 60 | Plain Text | Last Name | – | – |
| HIRE_DATE | 70 | Plain Text | Hire Date | `YYYY-MM-DD` | – |
| DEPARTMENT_ID | 80 | Plain Text (LOV) | Department | LOV DEPARTMENTS | – |
| JOB_ID | 90 | Plain Text (LOV) | Job | LOV JOBS | – |
| MANAGER_ID | 100 | Plain Text (LOV) | Manager | LOV MANAGERS | – (not in default report) |
| SALARY | 110 | Plain Text | Salary | `FML999G999G999G999G990D00` | – |
| COMMISSION_PCT | 120 | Plain Text | Commission % | `999990D00` | – (not in default report) |
| EMAIL | 130 | Plain Text | Email | – | – |
| PHONE_NUMBER | 140 | Plain Text | Phone Number | – | – (not in default report) |

Button `CREATE` (label Create, hot, in Employees region): redirect to page 3 clearing cache of page 3 (`f?p=&APP_ID.:3:&APP_SESSION.::&DEBUG.:3::`). **f101 server-side condition: `User is Authenticated (not public)`**; f102: no condition.
Dynamic action `Edit Report - Dialog Closed`: event Dialog Closed on region Employees -> action Refresh region Employees.
No items, processes, validations, branches.
**f102 diff:** authentication required; EDIT column without authorization; CREATE without condition (redundant there because the page already requires login).


### Page 3 — Employee Form (modal drawer)
Regions: `Employee Form` (Form on table `EMPLOYEES`, operations Add/Update/Delete Row, lost-update detection `Row Values`), `Buttons` (static, Buttons Container).

| Item | Seq | Type | Label | Column / data type | Required | Max length | Notes |
|---|---|---|---|---|---|---|---|
| P3_EMPLOYEE_ID | 10 | Display Only (sent on submit) | Employee Id | EMPLOYEE_ID NUMBER, **primary key** | – | – | Checksum required (session level). Not editable: PK must be generated by the DB on insert (`return-primary-key(s)-after-insert: true`) |
| P3_FIRST_NAME | 20 | Text Field | First Name | FIRST_NAME VARCHAR2 | **yes** | 20 | |
| P3_LAST_NAME | 30 | Text Field | Last Name | LAST_NAME VARCHAR2 | yes | 25 | |
| P3_DEPARTMENT_ID | 40 | Select List | Department | DEPARTMENT_ID NUMBER | **yes** | – | LOV DEPARTMENTS, null option shown, extra values shown |
| P3_JOB_ID | 50 | Select List | Job | JOB_ID VARCHAR2 | yes | – | LOV JOBS, null option |
| P3_HIRE_DATE | 70 | Date Picker (popup, no time) | Hire Date | HIRE_DATE DATE | yes | 255 | format `YYYY-MM-DD`, no min/max |
| P3_SALARY | 80 | Number Field | Salary | SALARY NUMBER | **yes** | 255 | format `FML999G999G999G999G990D00`; no min/max |
| P3_COMMISSION_PCT | 90 | Number Field | Commission % | COMMISSION_PCT NUMBER | no | 255 | no min/max |
| P3_EMAIL | 100 | Text Field (subtype Text, not Email) | Email | EMAIL VARCHAR2 | yes | 25 | no format validation |
| P3_PHONE_NUMBER | 110 | Text Field | Phone Number | PHONE_NUMBER VARCHAR2 | no | 20 | |
| P3_MANAGER_ID | 120 | Select List | Manager | MANAGER_ID NUMBER | no | – | LOV MANAGERS, null option |

No text trimming/case change on any text item.

| Button | Label | Action | Condition | Authorization (f101) | Notes |
|---|---|---|---|---|---|
| CANCEL (seq 10) | Cancel | Defined by Dynamic Action | – | – | DA `Cancel Dialog` (Click -> Cancel Dialog) |
| DELETE (20) | Delete | Submit Page, DB action SQL DELETE, **validations not executed** | `P3_EMPLOYEE_ID` is NOT NULL | Must Not Be Public User | confirmation `&APP_TEXT$DELETE_MSG!RAW.`, style Danger; f101 adds CSS `t-Button--danger` |
| SAVE (30) | Apply Changes | Submit Page, SQL UPDATE, validations executed, hot | `P3_EMPLOYEE_ID` is NOT NULL | Must Not Be Public User | |
| CREATE (40) | Create | Submit Page, SQL INSERT, validations executed, hot | `P3_EMPLOYEE_ID` is NULL | Must Not Be Public User | |

Processes: (1) `Initialize form Employee Form` — Form Initialization, Before Header. (2) `Process form Employee Form` — Automatic Row Processing (DML), Processing seq 10, target = region source, prevent lost updates, lock row, return PK after insert, errors inline in notification. (3) `Close Dialog` — Processing seq 50, condition `Request is contained in Value` = `CREATE,SAVE,DELETE`, show success messages. No validations/computations/branches; no custom success message text.
Reached from: p2 CREATE button (cache cleared) and p2 EDIT link. On close, p2 refreshes its report.
**f102 diff:** the three submit buttons have **no** authorization scheme (page already requires authentication in both apps) and DELETE lacks `t-Button--danger`. Otherwise identical.


### Page 4 — Employee Hierarchy
Regions: `Breadcrumb`; `Hierarchy` — Tree, SQL:
```sql
select case when connect_by_isleaf = 1 then 0
            when level = 1             then 1
            else                           -1
       end as status, 
       level, 
       "EMPLOYEE_NAME" as title, 
       'fa fa-user' as icon, 
       "EMPLOYEE_ID" as value, 
       job_title as tooltip, 
       null as link 
from "#OWNER#"."EMP_HIERARCHY_VIEW"
start with "MANAGER_ID" is null
connect by prior "EMPLOYEE_ID" = "MANAGER_ID"
order siblings by "EMPLOYEE_NAME"
```
Tree settings: label `TITLE`, value `VALUE`, status `STATUS`, level `LEVEL`, hierarchy "Not Computed", tooltip column `TOOLTIP` (job title), icon column `ICON`, single click activates node link -> **page 5 with `P5_EMPLOYEE_ID=&VALUE.`**. Roots = employees with NULL manager; siblings ordered by name. STATUS: leaf=0, root=1 (expanded), other=-1 (collapsed).
Buttons (in Hierarchy region): `EXPAND_ALL` "Expand All" (seq 10), `CONTRACT_ALL` "Collapse All" (seq 20), both "Defined by Dynamic Action". Dynamic actions: `EXPAND_ALL` (Click -> Expand Tree on Hierarchy), `CONTRACT_ALL` (Click -> Collapse Tree on Hierarchy).
No items/processes. **f102 diff:** authentication only.


### Page 5 — Employee Details
Page template Left Side Column. Title/breadcrumb use `&P5_FIRST_NAME. &P5_LAST_NAME.`.

| Region | Type | Position | Source |
|---|---|---|---|
| Employee | Static Content (no content; container) | left column (REGION_POSITION_02), seq 10 | – |
| Details | Classic Report, report template `Contextual Info`, sub-region of Employee | – | table `EMPLOYEES`, where `employee_id = :P5_EMPLOYEE_ID`, 15 rows |
| Breadcrumb | Breadcrumb (Title Bar, css `has-header-actions`) | REGION_POSITION_01 | shared breadcrumb |
| Region Display Selector | mode View Single Region (tabs), icons shown, no "Show All", remember selection By User | BODY seq 40 | tabs = Department, Hierarchy, Job History |
| Department | Classic Report, template `Value Attribute Pairs - Column`, no pagination, icon fa-building-o | BODY seq 50 | SQL below; submits P5_EMPLOYEE_ID |
| Hierarchy | Tree, static id `hierarchy_tree`, icon fa-tree-org | BODY seq 60 | SQL below |
| Job History | Classic Report (Standard), 15 rows, icon fa-suitcase, columns not sortable | BODY seq 70 | SQL below; submits P5_EMPLOYEE_ID |

Details columns (seq: heading): 10 Employee Id, 20 First Name, 30 Last Name, 40 Email, 50 Department (LOV DEPARTMENTS), 60 Job (LOV JOBS), 70 Hire Date (`YYYY-MM-DD`), 80 Salary (`FML999G999G999G999G990D00`), 100 Phone Number, 120 Manager (LOV MANAGERS), COMMISSION_PCT **Hidden**.

Department (note trailing `;` in source):
```sql
SELECT
    d.department_id,
    d.department_name,
    d.manager_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    c.country_name,
    r.region_name
FROM
         employees e
    JOIN departments d ON d.department_id = e.department_id
    JOIN locations   l ON l.location_id = d.location_id
    JOIN countries   c ON c.country_id = l.country_id
    JOIN regions     r ON r.region_id = c.region_id
WHERE
    e.employee_id = :P5_EMPLOYEE_ID;
```
Headings: Department Id, Department Name, Department Manager (LOV MANAGERS), Street Address, Postal Code, City, State Province, Country Name, Region Name. Inner joins: an employee whose department has no location shows no row.

Job History (display order: Start Date, End Date (`YYYY-MM-DD`), Years, Job, Department):
```sql
SELECT
    j.job_title,
    d.department_name,
    h.start_date,
    h.end_date,
    round(months_between(h.end_date, h.start_date) / 12,
          1) AS years
FROM
         job_history h
    JOIN departments d ON d.department_id = h.department_id
    JOIN jobs        j ON j.job_id = h.job_id
WHERE
    h.employee_id = :p5_employee_id
ORDER BY
    h.start_date DESC
```
Hierarchy (management chain from the employee up to the top):
```sql
SELECT
    x.employee_id,
    x.employee_name || ' (' || x.job_title || ')' as employee_name,
    x.manager_id,
    x.job_title,
    x.icon,
    ROW_NUMBER()
    OVER(
        ORDER BY
            x.hierarchy_level DESC
    ) AS hierarchy_level
FROM
    (
        SELECT
            e.first_name
            || ' '
            || e.last_name AS employee_name,
            e.employee_id,
            e.manager_id,
            j.job_title,
            level          AS hierarchy_level,
            'fa fa-user'   AS icon
        FROM
                 employees e
            JOIN jobs j ON e.job_id = j.job_id
        START WITH
            e.employee_id = :P5_EMPLOYEE_ID
        CONNECT BY
            e.employee_id = PRIOR e.manager_id
    ) x
```
Tree settings: hierarchy "Computed with SQL", node id `EMPLOYEE_ID`, parent key `MANAGER_ID`, start tree with "Value is NULL" (top manager is the root, selected employee is the deepest node), label `EMPLOYEE_NAME` ("First Last (Job Title)"), tooltip `JOB_TITLE`, icon column `ICON`; node click -> **page 5 with `P5_EMPLOYEE_ID=&EMPLOYEE_ID.`**.

Items (all Hidden, value protected, no parent region, source Null "only when current value in session state is null"): `P5_EMPLOYEE_ID` (seq 10), `P5_FIRST_NAME` (20), `P5_LAST_NAME` (30).
Button `Up` (label "Navigate Up", icon button fa-arrow-up, in Breadcrumb region): redirect to page 2.
Dynamic action `Expand Tree`: Page Load -> Expand Tree on region Hierarchy.
Process `Select First and Last Name` — Execute Code, Before Header, seq 10, no condition:
```sql
BEGIN
    SELECT
        FIRST_NAME,
        LAST_NAME
    INTO
        :P5_FIRST_NAME,
        :P5_LAST_NAME
    FROM
        EMPLOYEES
    WHERE
        EMPLOYEE_ID = :P5_EMPLOYEE_ID;
END;
```
Quirk: unknown/NULL `P5_EMPLOYEE_ID` raises `NO_DATA_FOUND` (page error). No edit capability on this page. Reached from p2 Details link, p4 tree, p5 tree.
**f102 diff:** authentication only.


### Page 6 — Departments (faceted search + cards)
Page template Left Side Column.

| Region | Type | Position | Notes |
|---|---|---|---|
| Breadcrumb | Breadcrumb | REGION_POSITION_01 | |
| Search | Faceted Search filtering `Search Results` | left column | no batching, total row count shown, current facets shown in `#active_facets`, charts in dialog (top 10) |
| Button Bar | Static Content, HTML `<div id="active_facets"></div>` | BODY seq 10 | hosts RESET button |
| Search Results | Cards, layout Horizontal (Row), PK `DEPARTMENT_ID`, icon class `fa-building-o` (Start) | BODY seq 20 | title=`TITLE`, subtitle=`SUBTITLE`, body=`BODY`, secondary body=`SECONDARY_BODY`; **Full Card action -> page 13 with `P13_DEPARTMENT_ID=&DEPARTMENT_ID.`** |

```sql
SELECT
    d.department_id,
    d.department_name,
    d.manager_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    c.country_id,
    r.region_name,
    d.department_name as title,
    l.city || nvl2(l.state_province, ', ' || l.state_province, null) as subtitle,
    l.street_address || nvl2(l.postal_code, ', ' || l.postal_code, null) as body,
    c.country_id || ', ' || r.region_name as secondary_body
FROM
         departments d
    JOIN locations l ON d.location_id = l.location_id
    JOIN countries c ON c.country_id = l.country_id
    JOIN regions   r ON r.region_id = c.region_id;
```
Order-by item `P6_ORDER_BY` (Select List in the cards region's ORDER_BY_ITEM slot, label "Order By", required, no null option, default static `DEPARTMENT_NAME`). Region order-by definitions: key `DEPARTMENT_NAME` -> `"DEPARTMENT_NAME" asc`, key `STATE_PROVINCE` -> `"STATE_PROVINCE" asc`; but the item's static LOV is only `STATIC2:Department Name;DEPARTMENT_NAME` (State Province not selectable).

Facets (display seq): `P6_SEARCH` (10, Search, Row Search, input at top; columns `DEPARTMENT_NAME,STREET_ADDRESS,POSTAL_CODE,CITY,STATE_PROVINCE,COUNTRY_ID,COUNTRY_NAME,REGION_NAME` — `COUNTRY_NAME` is not in the query), `P6_CITY` (20, City), `P6_STATE_PROVINCE` (30, State Province), `P6_COUNTRY_ID` (50, Country — shows the 2-letter id), `P6_REGION_NAME` (60, Region). All four are Checkbox Groups over distinct values, ascending, no null option, counts computed and shown, zero-count entries hidden, sorted by top counts, max 7 entries displayed, not collapsible. (The YAML lists the same five again under `filters:` with identical sources.)
Button `RESET` (label Reset): redirect to page 6 with clear-cache `RR,6`.
No dynamic actions, no processes: **no "Create department" button exists anywhere** (page 13 is reachable only via a card = edit), and there is no Dialog Closed refresh.
Quirk: inner joins hide departments without a location (and locations without country/region).
**f102 diff:** authentication only.


### Page 7 — Task Details (identical in f101 and f102)

File `export/f101/readable/application/pages/p00007.yaml`. Modal drawer; duplicate submissions **not** allowed ("No - Prevent page from being re-posted"); reached from the task definition's details URL (page 21 card title) with `P7_TASK_ID` and clear-cache `RP,7`.

#### Regions

| Seq | Region | Type | Parent / slot | Source | Server-side condition |
|---|---|---|---|---|---|
| 60 | Subject | Dynamic Content (PL/SQL function body returning CLOB) | BODY | below | none |
| 80 | Overview | Classic Report, template "Value Attribute Pairs - Column" | BODY | below | none |
| 90 | Edit Task | Static Content, Buttons Container | BODY | | none |
| 100 | Delegate | Static Content, Inline Popup, `data-parent-element="#OPEN_DELEGATE_DIALOG"` | Edit Task | | `apex_approval.is_allowed (p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_op_delegate )` |
| 110 | Priority | Inline Popup (`#OPEN_PRIORITY_DIALOG`) | Edit Task | | `… c_task_op_set_priority` |
| 120 | Due | Inline Popup (`#OPEN_DUE_DIALOG`) | Edit Task | | `… c_task_op_set_due_date` |
| 130 | Request Information | Inline Popup | Edit Task | | `… c_task_op_request_info` |
| 140 | Submit Information | Inline Popup | Edit Task | | `… c_task_op_submit_info` |
| 150 | Invite Participant | Inline Popup | Edit Task | | `… c_task_op_add_owner` |
| 160 | Remove Participant | Inline Popup (`#OPEN_REMOVE_PARTICIPANT_DIALOG`) | Edit Task | | `… c_task_op_remove_owner` |
| 170 | Cancel Task | Inline Popup (`#OPEN_CANCEL_TASK_DIALOG`), HTML `<p>Do you really want to cancel this task?</p><p>This will mark the task as no longer needed.</p>` | Edit Task | | `… c_task_op_cancel` |
| 170 | Details | Classic Report, template "Value Attribute Pairs - Row", region template Content Block | BODY | below | none |
| 180 | Edit Parameters | Inline Popup (`#OPEN_EDIT_PARAMETERS_DIALOG`) | Details | | `… c_task_op_set_params` |
| 190 | Comments | Classic Report, report template Comments | BODY | below | none |
| 200 | History | Static Content, Collapsible | BODY | | none |
| 20 | History (inner) | Classic Report, 20 rows | History | below | none |
| 210 | Buttons | Static Content, Buttons Container | REGION_POSITION_03 | | none |

All `is_allowed` conditions have the form:

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_delegate )
```

Subject:

```sql
declare
    l_result clob;
begin
    select to_clob(replace(replace(replace('
            <div class="a-CardView has-title has-badge">
              <div class="a-CardView-header">
                <div class="a-CardView-headerBody">
                  <h3 class="a-CardView-title">#SUBJECT#</h3>
                </div>
                <div class="a-CardView-badge #BADGE_CSS_CLASSES#" title="#BADGE_TEXT#">
                  <span class="a-CardView-badgeValue">#BADGE_TEXT#</span>
                </div>
              </div>
            </div>',
           '#SUBJECT#'          , subject          ),
           '#BADGE_TEXT#'       , badge_text       ),
           '#BADGE_CSS_CLASSES#', badge_css_classes) )
      into l_result
      from table ( apex_approval.get_tasks (
                       p_context => 'SINGLE_TASK',
                       p_task_id => :P7_TASK_ID ) );
    return l_result;
exception
    when no_data_found then
        return l_result;
end;
```

Overview (headings Category, Initiated [`SINCE`], Initiator, Owner, Priority, Due [`SINCE`], Outcome):

```sql
select task_def_name        as category,
       created_on           as initiated,
       initiator            as initiator,
       actual_owner         as owner,
       priority_level       as priority,
       due_on               as due,
       outcome
  from table ( apex_approval.get_tasks (
                   p_context => 'SINGLE_TASK',
                   p_task_id => :P7_TASK_ID ) )
```

Details (for this app: "1. Employee", "2. Reason", "3. Start Date", "4. End Date"):

```sql
select param_label,
       param_value
  from apex_task_parameters
 where task_id = :P7_TASK_ID
   and is_visible = 'Y';
```

Comments (comment date format `SINCE`):

```sql
select apex_string.get_initials(created_by) as user_icon,
       'u-color-'||ora_hash(created_by,45)  as icon_modifier,
       created_by                           as user_name,
       text                                 as comment_text,
       created_on                           as comment_date,
       null                                 as comment_modifiers,
       null                                 as actions,
       null                                 as attribute_1,
       null                                 as attribute_2,
       null                                 as attribute_3,
       null                                 as attribute_4,
       case when task_id != :P7_TASK_ID
           then 'u-warning'
           else null
       end                                  as column_css_class
  from apex_task_comments
 where nvl(:P7_ALL_COMMENTS, 'N') = 'N' and task_id = :P7_TASK_ID
    or nvl(:P7_ALL_COMMENTS, 'N') = 'Y' and task_id in ( 
                       select task_id 
                         from apex_tasks
                      connect by prior previous_task_id = task_id
                        start with task_id = :P7_TASK_ID )
```

History (headings Event, [timestamp, `SINCE`], User, Message):

```sql
select event_type,
       event_timestamp,
       event_creator,
       display_msg
  from table ( apex_approval.get_task_history (
                   p_task_id     => :P7_TASK_ID,
                   p_include_all => :P7_ALL_HISTORY ) )
```

#### Items

| Item | Type | Region | Label | Details |
|---|---|---|---|---|
| P7_TASK_ID | Hidden, value protected | page | | checksum required (session level) |
| P7_SUCCESS_MESSAGE | Hidden, value protected | page | | "Restricted - May not be set from browser" |
| P7_NEW_OWNER | Select List | Delegate | New Owner | LOV `select disp, val from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )`; no null value |
| P7_NEW_PRIORITY | Radio Group, 1 column | Priority | New Priority | LOV `UNIFIED_TASK_LIST.LOV.PRIORITY`; source `select priority from apex_tasks where task_id = :P7_TASK_ID` |
| P7_NEW_DUE_DATE | Date Picker, inline, with time, 5-minute increment, month/year picker, clear button | Due | New Due Date | format `YYYY-MM-DD HH24:MI`; source `select to_char(due_on, 'YYYY-MM-DD HH24:MI') from apex_tasks where task_id = :P7_TASK_ID`, always replacing session state |
| P7_REQUEST_TEXT | Textarea, max 4000 | Request Information | Message | |
| P7_SUBMIT_TEXT | Textarea, max 4000 | Submit Information | Message | |
| P7_NEW_POTENTIAL_OWNER | Text Field, max 100 | Invite Participant | New Potential Owner | required template; free text user name |
| P7_POTENTIAL_OWNER | Select List | Remove Participant | Potential Owner | same LOV query as P7_NEW_OWNER (`get_task_delegates`) |
| P7_PARAMETER | Select List | Edit Parameters | Parameter | LOV `select param_label, param_static_id from apex_task_parameters where task_id = :P7_TASK_ID and is_updatable = 'Y'` |
| P7_NEW_VALUE | Text Field, max 100 | Edit Parameters | New Value | required template |
| P7_ALL_COMMENTS | Checkbox Y/N, default N | Comments | Include comments from expired tasks | rendered only when `select task_id from apex_tasks where task_id = :P7_TASK_ID and previous_task_id is not null` returns rows |
| P7_COMMENT_TEXT | Textarea, max 2000 | Comments | Comment | |
| P7_ALL_HISTORY | Checkbox Y/N, default N | History | Include history from expired tasks | same rows-returned condition |

#### Buttons

Each `OPEN_*` button has a static id equal to its name and opens the matching inline popup through a dynamic action; each is rendered only when `apex_approval.is_allowed` returns true for the listed operation.

| Button | Label | Region / slot | Action | Condition (operation constant) |
|---|---|---|---|---|
| RELEASE | Release | Edit Task / PREVIOUS, seq 10 | Submit Page | `c_task_op_release` |
| OPEN_DELEGATE_DIALOG | Delegate | Edit Task, seq 20 | Dynamic Action | `c_task_op_delegate` |
| OPEN_PRIORITY_DIALOG | Change Priority | Edit Task, seq 30 | Dynamic Action | `c_task_op_set_priority` |
| OPEN_DUE_DIALOG | Change Due Date | Edit Task, seq 40 | Dynamic Action | `c_task_op_set_due_date` |
| OPEN_REQUEST_INFORMATION_DIALOG | Request Information | Edit Task, seq 50 | Dynamic Action | `c_task_op_request_info` |
| OPEN_SUBMIT_INFORMATION_DIALOG | Submit Information | Edit Task, seq 60 | Dynamic Action | `c_task_op_submit_info` |
| OPEN_INVITE_PARTICIPANT_DIALOG | Invite Participant | Edit Task, seq 70 | Dynamic Action | `c_task_op_add_owner` |
| OPEN_REMOVE_PARTICIPANT_DIALOG | Remove Participant | Edit Task, seq 80 | Dynamic Action | `c_task_op_remove_owner` |
| OPEN_CANCEL_TASK_DIALOG | Cancel Task | Edit Task, seq 90 | Dynamic Action | `c_task_op_cancel` |
| RENEW | Renew Task | Edit Task, seq 100 | Submit Page | `c_task_op_renew` |
| OPEN_EDIT_PARAMETERS_DIALOG | Edit | Details, seq 110 | Dynamic Action | `c_task_op_set_params` |
| DELEGATE | Delegate | Delegate / EDIT, hot | Submit Page | none (region is conditional) |
| SET_PRIORITY | Change Priority | Priority / EDIT, hot | Submit Page | none |
| SET_DUE | Change Due Date | Due / EDIT, hot | Submit Page | none |
| REQUEST_INFORMATION | Request Information | Request Information / EDIT, hot | Submit Page | none |
| SUBMIT_INFORMATION | Submit Information | Submit Information / EDIT, hot | Submit Page | none |
| INVITE_PARTICIPANT | Invite Participant | Invite Participant / EDIT, hot | Submit Page | none |
| REMOVE_PARTICIPANT | Remove Participant | Remove Participant / EDIT, hot | Submit Page | none |
| CANCEL_TASK | Cancel Task | Cancel Task / EDIT, hot | Submit Page | none |
| UPDATE_PARAMETER | Apply Changes | Edit Parameters / EDIT, hot | Submit Page | none |
| ADD_COMMENT | Add Comment | Comments / EDIT, seq 30 | Dynamic Action | none |
| CANCEL | Cancel | Buttons / CLOSE | Dynamic Action, no validations | none |
| CLAIM | Claim Task | Buttons / CREATE, seq 10, hot | Submit Page | `c_task_op_claim` |
| REJECT | Reject | Buttons / CREATE, seq 30 | Submit Page | `c_task_op_reject` |
| APPROVE | Approve | Buttons / CREATE, seq 40, hot | Submit Page | `c_task_op_approve` |

#### Validations

| Seq | Name | Type | Error message | When button pressed |
|---|---|---|---|---|
| 10 | New Potential Owner | Item is NOT NULL `P7_NEW_POTENTIAL_OWNER` | "Please provide a new potential owner" (inline with field) | INVITE_PARTICIPANT |
| 20 | New Value | Item is NOT NULL `P7_NEW_VALUE` | "Please provide a new parameter value" (inline with field) | UPDATE_PARAMETER |

#### Processes (point Processing; all "Human Task - Manage" on `P7_TASK_ID` unless noted; error message `#SQLERRM_TEXT#`)

| Seq | Name | Operation | Extra item | Success message | When button pressed |
|---|---|---|---|---|---|
| 10 | Claim | Claim | | none | CLAIM |
| 20 | Approve | Approve | | Task approved | APPROVE |
| 30 | Reject | Reject | | Task rejected | REJECT |
| 40 | Release | Release | | Task released - can now be claimed by others | RELEASE |
| 50 | Delegate | Delegate | to user `P7_NEW_OWNER` | Task delegated to &P7_NEW_OWNER!HTML. | DELEGATE |
| 60 | Change Priority | Set Priority | `P7_NEW_PRIORITY` | Task priority changed | SET_PRIORITY |
| 70 | Change Due Date | Set Due Date | `P7_NEW_DUE_DATE` | Task due date updated | SET_DUE |
| 80 | Request Information | Request Information | comment `&P7_REQUEST_TEXT.` | Information requested | REQUEST_INFORMATION |
| 90 | Submit Information | Submit Information | comment `&P7_SUBMIT_TEXT.` | Information submitted | SUBMIT_INFORMATION |
| 100 | Invite Participant | Invite Participant | to user `P7_NEW_POTENTIAL_OWNER` | Participant &P7_NEW_POTENTIAL_OWNER!HTML. added to task as potential owner | INVITE_PARTICIPANT |
| 110 | Remove Participant | Remove Participant (exported as "Remove Participaint") | user `P7_POTENTIAL_OWNER` | Participant &P7_POTENTIAL_OWNER!HTML. removed from task. | REMOVE_PARTICIPANT |
| 120 | Cancel Task | Cancel | | Task canceled | CANCEL_TASK |
| 130 | Renew Task | Renew | renewed task id written back to `P7_TASK_ID` | Task renewed | RENEW |
| 140 | Update Parameter | Update Parameter | `P7_PARAMETER`, `P7_NEW_VALUE` | Parameter updated | UPDATE_PARAMETER |
| 150 | Set Success Message | Execute Code | | | always |
| 160 | Close Dialog | Close Dialog, show success messages; success message `&P7_SUCCESS_MESSAGE.` | | | Request is NOT contained in `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE` |

```sql
:P7_SUCCESS_MESSAGE := apex_application.g_print_success_message;
```

Result: Approve, Reject, Release, Delegate, Request Information, Submit Information and Cancel Task close the drawer and hand the success message to page 21 (shown by its "Show Success Message" dynamic action); Claim, priority, due date, participant, renew and parameter changes keep the drawer open and reload it through the branch.

#### Branch

"Reload Dialog", After Processing, seq 10, redirect to the same page: `f?p=&APP_ID.:&APP_PAGE_ID.:&APP_SESSION.::&DEBUG.::P7_TASK_ID:&P7_TASK_ID.&success_msg=#SUCCESS_MSG#`.

#### Dynamic actions

| Name | Event | Actions |
|---|---|---|
| Delegate / Change Priority / Change Due Date / Request Information / Submit Information / Invite Participant / Remove Participant / Open Cancel Task Dialog / Edit Parameters (seq 10–90) | Click on the matching `OPEN_*` button | Open Region (the matching inline popup) |
| Refresh - Comments | Change of `P7_ALL_COMMENTS` | Refresh Comments |
| Refresh - History | Change of `P7_ALL_HISTORY` | Refresh History report |
| Add Comment (seq 210) | Click ADD_COMMENT, client condition "Item is not null" `P7_COMMENT_TEXT` | 1 Execute Server-side Code (submits `P7_TASK_ID`, `P7_COMMENT_TEXT`); 2 Refresh Comments; 3 Clear `P7_COMMENT_TEXT`; 4 Set Focus `P7_COMMENT_TEXT`; 5 Refresh History |
| Cancel (seq 220) | Click CANCEL | Cancel Dialog |

```sql
apex_approval.add_task_comment(
    p_task_id => :P7_TASK_ID,
    p_text    => :P7_COMMENT_TEXT);
```

No custom JavaScript on this page.

#### Quirks

- The Close Dialog exclusion list contains `SAVE`, but no button named SAVE exists.
- Claim has no success message.
- "Remove Participant" uses the delegates list (`get_task_delegates`) as its LOV.
- All four task parameters are not updatable, so the "Edit" parameter popup has an empty Parameter list for this task definition.
- Comment and history "include expired" checkboxes appear only for renewed tasks.


### Page 8 — Job Titles (master–detail interactive grids, read-only)
| Region | Type | Source | Notes |
|---|---|---|---|
| Breadcrumb | Breadcrumb | shared | |
| Job Titles (seq 20) | Interactive Grid, **edit disabled**, select first row, default 10 rows per page (`p_rows_per_page=>10`) | view `JOB_DETAILS_VIEW` | master |
| Region Display Selector (seq 30) | View Single Region tabs, remember By User | – | tabs: Current Employees (fa-user-check), Past Employees (fa-user-x) |
| Current Employees (seq 40) | Interactive Grid, edit disabled, detail of Job Titles via `JOB_ID`, pagination Scroll | SQL below | |
| Past Employees (seq 50) | Interactive Grid, edit disabled, detail of Job Titles via `JOB_ID` | SQL below | |

All grids: toolbar with search column selection, search field, actions menu, reset (save button listed but editing is off); downloads CSV/HTML/XLSX/PDF.
Job Titles columns (display seq): Job Title `JOB_TITLE` (10, VARCHAR2 35), Job Code `JOB_ID` (20, PK, VARCHAR2 10), Current Employees `CURRENT_EMPLOYEES` (40), Past Employees `PAST_EMPLOYEES` (50), Min Salary (60), Avg Salary (70), Max Salary (80) — salaries with `FML999G999G999G999G990D00`.
Current Employees:
```sql
SELECT
    e.employee_id,
    e.first_name,
    e.last_name,
    e.email,
    e.job_id,
    e.salary,
    e.hire_date
FROM
    employees e
```
Columns: Employee ID, First Name, Last Name, Email, JOB_ID (hidden, master column), Salary (`FML999G999G999G999G990D00`), Hire Date (`YYYY-MM-DD`).
Past Employees:
```sql
SELECT
    e.employee_id,
    e.first_name,
    e.last_name,
    e.email,
    h.job_id,
    h.start_date,
    h.end_date
FROM
         job_history h
    JOIN employees e ON e.employee_id = h.employee_id
```
Columns: Employee ID (flagged PK although an employee can have several history rows per job), First Name, Last Name, Email, JOB_ID (hidden, master column), Start Date, End Date (`YYYY-MM-DD`).
No items, buttons, dynamic actions, processes, links. **f102 diff:** authentication only.


### Page 9 — Charts (f101 only; absent in f102)
Breadcrumb + four chart regions (BODY, seq 10–40), no items/buttons/processes/links.

| Seq | Region | Chart | Mapping |
|---|---|---|---|
| 10 | Percentage of Employees by Job Title | Pie, other threshold 0.04, labels shown | label `Job Title`, value `Employee Count` |
| 20 | Average Salary by Job Title | Bar, horizontal, not stacked, labels shown, y Decimal 0 dp | label `Job Title`, value `Average Salary` |
| 30 | Salary Range for Each Job | Line, vertical; series `Min` (value `Min Salary`) and `Max` (value `Max Salary`), solid lines | label `Job Title` |
| 40 | Minimum and Maximum Salary for Each Job Title | Range / Bar Range, horizontal | label `Job Title`, low `Min Salary`, high `Max Salary` |

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    COUNT(E.EMPLOYEE_ID) AS "Employee Count"
FROM 
    EMPLOYEES E
JOIN 
    JOBS J ON E.JOB_ID = J.JOB_ID
GROUP BY 
    J.JOB_TITLE
```
```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    AVG(E.SALARY) AS "Average Salary"
FROM 
    EMPLOYEES E
JOIN 
    JOBS J ON E.JOB_ID = J.JOB_ID
GROUP BY 
    J.JOB_TITLE
```
Regions 30 (both series) and 40 use:
```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM 
    JOBS J
```
(min/max come from the JOBS table's salary band, not from actual employee salaries.)


### Page 10 — Employee Drill Down (f101 only; modal dialog)
Region `Employee Drill Down`: Interactive Report on table `EMPLOYEES` with where clause
```sql
DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID) AND JOB_ID = NVL(:P10_JOB_ID, JOB_ID) 
```
Search bar on, **Actions menu off**, pagination Row Ranges X to Y; default report (alias 157458) shows 10 rows per page and columns `FIRST_NAME:LAST_NAME:DEPARTMENT_ID:JOB_ID:HIRE_DATE:EMAIL`. Columns: First Name, Last Name, Department (LOV DEPARTMENTS), Job (LOV JOBS), Email, Hire Date (`YYYY-MM-DD`); Hidden: EMPLOYEE_ID (PK), SALARY, COMMISSION_PCT, PHONE_NUMBER, MANAGER_ID. No link column.
Items: `P10_DEPARTMENT_ID`, `P10_JOB_ID` — Hidden, value protected, source "Always, replacing any existing value in session state" (null source, so each is reset unless passed in the URL).
No buttons, dynamic actions or processes. Called only from the two page-1 charts (one parameter at a time). Quirk: `DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID)` excludes employees whose `DEPARTMENT_ID` is NULL when drilling by job.


### Page 11 — Locations (faceted search + map)
Page template Left Side Column. Regions: `Breadcrumb`; `Search` (Faceted Search on `Locations`, same settings as p6); `Button Bar` (static `<div id="active_facets"></div>`); `Locations` — **Map** region (height 640, default background, zoom+compass navigation at end, rectangle zoom, scale bar, infinite map, initial position based on results, legend shown at end, metric units, lazy loading):
```sql
SELECT
    d.department_name,
    l.location_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    l.country_id,
    l.latitude,
    l.longitude,
    l.street_address
    || nvl2(l.postal_code, ', ' || l.postal_code, NULL)
    || ', '
    || l.city
    || nvl2(l.state_province, ', ' || l.state_province, NULL) AS tooltip
FROM
         locations l
    JOIN departments d ON d.location_id = l.location_id
```
Layer `Locations`: Points from `LONGITUDE`/`LATITUDE`, PK `LOCATION_ID`, SVG default shape scale 2, fill `#ff2d55`, no clustering, tooltip column `TOOLTIP`; **point click -> page 14 with `P14_LOCATION_ID=&LOCATION_ID.`**.
Facets (seq): `P11_SEARCH` (10, Row Search over `STREET_ADDRESS,POSTAL_CODE,CITY,STATE_PROVINCE,COUNTRY_ID`), `P11_DEPARTMENT_NAME` (20, Department), `P11_CITY` (30), `P11_STATE_PROVINCE` (40), `P11_COUNTRY_ID` (50, Country) — checkbox groups with the same options as p6.
Button `RESET`: redirect to page 11, clear-cache `RR,11`. No items, DAs, processes.
Quirks: only locations that have at least one department are shown (inner join), one row per department so a location with several departments yields duplicate points with the same `LOCATION_ID`; **no "Create location" button** (page 14 reachable only from a map point = edit); no refresh after the dialog closes.
**f102 diff:** authentication only.


### Page 13 — Department Form (modal)
Regions: `Department Form` (Form on table `DEPARTMENTS`, Add/Update/Delete, lost update `Row Values`), `Buttons` (static).

| Item | Seq | Type | Label | Column | Required | Max length | LOV |
|---|---|---|---|---|---|---|---|
| P13_DEPARTMENT_ID | 10 | Display Only (sent on submit) | Department ID | DEPARTMENT_ID NUMBER, PK | – | – | – |
| P13_DEPARTMENT_NAME | 20 | Text Field | Department Name | DEPARTMENT_NAME VARCHAR2 | **yes** | 30 | – |
| P13_MANAGER_ID | 30 | Select List | Manager | MANAGER_ID NUMBER | no | – | MANAGERS, null option |
| P13_LOCATION_ID | 50 | Select List | Location | LOCATION_ID NUMBER | no | – | LOCATIONS, null option |

LOV `LOCATIONS` (`export/f101/readable/application/shared_components/lovs.yaml`):
```sql
select 
       l.street_address
       || nvl2(l.postal_code, ', ' || l.postal_code, null)
       || ', ' || l.city
       || nvl2(l.state_province, ', ' || l.state_province, null)
       || ', ' || l.country_id
       as display_value,
       l.location_id as return_value
from locations l;
```
Buttons, dynamic action and processes are the same pattern as page 3: CANCEL (DA `Cancel Dialog`); DELETE (Submit, SQL DELETE, no validations, confirm `&APP_TEXT$DELETE_MSG!RAW.` Danger, condition `P13_DEPARTMENT_ID` NOT NULL); SAVE "Apply Changes" (SQL UPDATE, condition NOT NULL); CREATE "Create" (SQL INSERT, condition `P13_DEPARTMENT_ID` IS NULL). f101: DELETE/SAVE/CREATE carry `Must Not Be Public User`. Processes: `Initialize form Department Form` (Before Header), `Process form Department Form` (DML, prevent lost updates, lock row, return PK after insert), `Close Dialog` (seq 50, request in `CREATE,SAVE,DELETE`, show success messages).
Reached only from p6 card click. A CREATE path exists on the form but nothing links to it without an id. Because the page is public in f101, an anonymous user can open the form but (inferred from the button authorization) gets only the Cancel button.
**f102 diff:** page requires authentication; the three buttons have no authorization; DELETE lacks `t-Button--danger`.


### Page 14 — Location Form (modal)
Regions: `Location Form` (Form on table `LOCATIONS`, Add/Update/Delete, lost update `Row Values`), `Buttons`.

| Item | Seq | Type | Label | Column | Required | Max length | LOV |
|---|---|---|---|---|---|---|---|
| P14_LOCATION_ID | 10 | Display Only (sent on submit) | Location ID | LOCATION_ID NUMBER, PK | – | – | – |
| P14_STREET_ADDRESS | 20 | Text Field | Street Address | STREET_ADDRESS VARCHAR2 | no | 40 | – |
| P14_CITY | 30 | Text Field | City | CITY VARCHAR2 | **yes** | 30 | – |
| P14_POSTAL_CODE | 40 | Text Field | Postal Code | POSTAL_CODE VARCHAR2 | no | 12 | – |
| P14_COUNTRY_ID | 50 | Select List | Country | COUNTRY_ID VARCHAR2 | no | – | COUNTRIES (id -> name), null option |
| P14_STATE_PROVINCE | 60 | Text Field | State Province | STATE_PROVINCE VARCHAR2 | no | 25 | – |
| P14_LATITUDE | 80 | Number Field | Latitude | LATITUDE NUMBER | no | 255 | no min/max/format |
| P14_LONGITUDE | 90 | Number Field | Longitude | LONGITUDE NUMBER | no | 255 | no min/max/format |

Buttons / dynamic action / processes: identical pattern to page 13 with `P14_LOCATION_ID` (`Initialize form Location Form`, `Process form Location Form`, `Close Dialog` on `CREATE,SAVE,DELETE`). f101 buttons carry `Must Not Be Public User`.
Reached only from p11 map point. **f102 diff:** same three differences as page 13.


### Page 15 — Requests

#### f101

| Aspect | Value |
|---|---|
| File | `export/f101/readable/application/pages/p00015.yaml` |
| Regions | "Requests" (Interactive Report, slot BODY, seq 10); "Breadcrumb" (Breadcrumb, slot REGION_POSITION_01, template Title Bar) |
| Source | Table / View `REQUESTS` (parsing schema), no ROWID |
| Row link | "Link to Custom Target": page 16, clear-cache `RP`, `P16_REQUEST_ID = #REQUEST_ID#`; icon `fa fa-edit`, title "Edit" |
| Items, validations, computations, processes, branches | none |

IR columns:

| Column | Heading | Type | Seq | Format |
|---|---|---|---|---|
| REQUEST_ID (PK) | Request ID | Plain Text | 0 | |
| STATUS | Status | Plain Text | 10 | |
| EMPLOYEE_ID | Employee | Plain Text (based on LOV `EMPLOYEES`), filter by named LOV exact match | 20 | |
| REASON | Reason | Plain Text | 30 | |
| START_DATE | Start Date | Plain Text | 40 | `YYYY-MM-DD` |
| END_DATE | End Date | Plain Text | 50 | `YYYY-MM-DD` |
| CREATED | Created | Plain Text | 60 | none |
| UPDATED | Updated | Plain Text | 70 | `SINCE` |

LOV `EMPLOYEES` (f101): `SELECT employee_id as id, first_name || ' ' || last_name as name FROM employees`, return ID, display NAME, default sort NAME.

IR settings: pagination "Row Ranges X to Y" bottom right; search bar with search field, finder drop-down, saved-reports select list, no rows-per-page selector; actions menu with filter, select columns, rows per page, sort, control break, highlight, compute, aggregate, chart, group by, pivot, flashback, save report (not public), reset, help, download (CSV, HTML, Excel, PDF, send as e-mail), subscription; heading fixed to page; no icon/detail view; no-data message "No data found."

Default saved report "Primary Report" (alias 80024, from `f101.sql`): displayed columns `REQUEST_ID:STATUS:EMPLOYEE_ID:REASON:APXWS_CC_001:START_DATE:END_DATE:UPDATED` (CREATED hidden); sort `REQUEST_ID DESC`; computed column `APXWS_CC_001` labelled "Days" = `D - C + 1` where C = START_DATE and D = END_DATE; row highlights on STATUS: `Under Review` background `#fff5ce`, `Rejected` `#ffd6d2`, `Approved` `#d0f1cc`.

Button:

| Button | Label | Position | Action | Authorization |
|---|---|---|---|---|
| CREATE | Create | right of IR search bar, hot | Redirect to page 16, clear-cache 16 (`f?p=&APP_ID.:16:&APP_SESSION.::&DEBUG.:16::`) | Must Not Be Public User |

Dynamic action "Edit Report - Dialog Closed": event Dialog Closed on region Requests → Refresh region Requests.

#### Links

To page 16 (create, and edit per row). From: navigation menu, breadcrumb.

#### f102 differences (page 15)

| Aspect | f101 | f102 |
|---|---|---|
| Authentication | Page Is Public | Page Requires Authentication |
| `enable-meta-tags: false` attribute | present | absent |
| Region source | Table `REQUESTS` | SQL Query (below) |
| EMPLOYEE_ID column | "Employee", LOV-based text, seq 20, left aligned | "Employee Id", Plain Text number, seq 90, right aligned |
| CREATED, UPDATED columns | present | absent |
| Default report columns | `REQUEST_ID:STATUS:EMPLOYEE_ID:REASON:APXWS_CC_001:START_DATE:END_DATE:UPDATED` | `REQUEST_ID:STATUS:REASON:START_DATE:END_DATE:APXWS_CC_001` |
| CREATE button authorization | Must Not Be Public User | none |
| Same in both | sort `REQUEST_ID DESC`, "Days" computation `D - C + 1`, three status highlights and colours, row link, dynamic action | |

f102 region SQL (`export/f102/readable/application/pages/p00015.yaml`):

```sql
SELECT
    r.request_id,
    r.employee_id,
    r.start_date,
    r.end_date,
    r.reason,
    r.status
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
```

The join only filters out requests without a matching employee; no employee column is selected.


### Page 16 — Request Form

File `export/f101/readable/application/pages/p00016.yaml`. Modal dialog, warn-on-unsaved-changes true, duplicate submissions allowed, reload-on-submit "Only for Success".

#### Regions

| Region | Type | Source | Notes |
|---|---|---|---|
| Request Form (seq 10, BODY) | Form | Table `REQUESTS` | edit enabled: Add Row, Update Row, Delete Row; lost-update type Row Values |
| Buttons (seq 20, REGION_POSITION_03) | Static Content, template Buttons Container | | |

#### Items (all in region Request Form, session storage per request)

| Item | Type | Label | Seq | Column | Required | Details |
|---|---|---|---|---|---|---|
| P16_REQUEST_ID | Display Only | Request ID | 10 | REQUEST_ID (NUMBER, primary key) | no | sent on submit; session-state protection "Checksum Required - Session Level" |
| P16_STATUS | Display Only | Status | 20 | STATUS (VARCHAR2) | no | default static `Draft`; sent on submit |
| P16_EMPLOYEE_ID | Select List | Employee | 30 | EMPLOYEE_ID (NUMBER) | yes | shared LOV `EMPLOYEES`, null value shown, extra values shown |
| P16_REASON | Select List | Reason | 40 | REASON (VARCHAR2) | yes | static LOV `STATIC:Maternity Leave;Maternity Leave,Medical Appointment;Medical Appointment,Sick Leave;Sick Leave,Vacation;Vacation` |
| P16_START_DATE | Date Picker (popup, no time) | Start Date | 50 | START_DATE (DATE) | yes | format `YYYY-MM-DD`, max length 255, no min/max date |
| P16_END_DATE | Date Picker (popup, no time) | End Date | 60 | END_DATE (DATE) | yes | format `YYYY-MM-DD`, max length 255, no min/max date |
| P16_CREATED | Display Only | Created | 80 | CREATED (DATE) | no | format `YYYY-MM-DD HH24:MI:SS`; sent on submit |
| P16_UPDATED | Display Only | Updated | 90 | UPDATED (DATE) | no | format `YYYY-MM-DD HH24:MI:SS`; sent on submit |

#### Buttons (region Buttons)

| Button name | Label | Slot / seq | Action | DB action | Server-side condition | Authorization (f101) | Other |
|---|---|---|---|---|---|---|---|
| CANCEL | Cancel | CLOSE / 10 | Defined by Dynamic Action | | none | none | |
| DELETE | Delete | DELETE / 20 | Submit Page, validations not executed | SQL DELETE | Item is NOT NULL: `P16_REQUEST_ID` | Must Not Be Public User | confirmation `&APP_TEXT$DELETE_MSG!RAW.`, style Danger; CSS class `u-danger` |
| INSERT | Save Only | NEXT / 50 | Submit Page | SQL INSERT | `:P16_REQUEST_ID IS NULL` | Must Not Be Public User | |
| INSERT-BEFORE-SUBMIT | Submit Request | NEXT / 60, hot | Submit Page | SQL INSERT | `:P16_REQUEST_ID IS NULL` | Must Not Be Public User | |
| UPDATE | Save Only | NEXT / 80 | Submit Page | SQL UPDATE | `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'` | Must Not Be Public User | |
| UPDATE-BEFORE-SUBMIT | Submit Request | NEXT / 90, hot | Submit Page | SQL UPDATE | `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'` | Must Not Be Public User | |

#### Validations, computations, branches

None declared. The only validation is "value required" on Employee, Reason, Start Date, End Date. There is no check that End Date ≥ Start Date, no overlap check, and no check that the employee is the current user.

#### Processes

| Seq | Point | Name | Type | Settings | Condition |
|---|---|---|---|---|---|
| 10 | Before Header | Initialize Form | Form - Initialization | form region Request Form | none |
| 20 | Processing | Process Form | Form - Automatic Row Processing (DML) | target Region Source, prevent lost updates, lock row, return primary key after insert | none (operation derived from the button's database action) |
| 30 | Processing | Request Workflow | Workflow, type Start | see "Starting the workflow" under the end-to-end behaviour sub-section | `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')` |
| 40 | Processing | Close Dialog | Close Dialog | show success messages true | none |

#### Dynamic actions

"Cancel Dialog": Click on button CANCEL → action Cancel Dialog. No JavaScript.

#### Links

Opened from page 15 (Create button; row edit link). Closing the dialog triggers page 15's refresh dynamic action. No outgoing page links.

#### Quirks to preserve

- Once a request leaves `Draft`, the form shows no save buttons, but **Delete stays available** for any status; deleting does not touch the workflow instance or task.
- Fields are not rendered read-only when the status is not `Draft`; they are simply not saveable because the buttons are hidden.
- "Save Only" then later "Submit Request" on a draft works (update, then workflow start).
- Nothing prevents starting the workflow for an employee other than the logged-in user.

#### f102 differences (page 16)

| Aspect | f101 | f102 |
|---|---|---|
| Authentication | Page Is Public | Page Requires Authentication |
| `enable-meta-tags: false` | present | absent |
| Authorization on INSERT, INSERT-BEFORE-SUBMIT, UPDATE, UPDATE-BEFORE-SUBMIT, DELETE | Must Not Be Public User | none |
| DELETE CSS class `u-danger` | present | absent |
| Everything else (items, processes, workflow parameters, conditions) | | identical |

Employee LOV text differs through the shared LOV: f102 `EMPLOYEES` displays `employee_id || ' - ' || first_name || ' ' || last_name`, default sort ID.


### Page 17 — Calendar

File `export/f101/readable/application/pages/p00017.yaml`.

| Aspect | Value |
|---|---|
| Regions | "Breadcrumb" (REGION_POSITION_01); "Calendar" (type Calendar, template Standard, BODY, seq 10) |
| Calendar settings | display column `DISPLAY`; start `START_DATE`; end `END_DATE`; primary key `REQUEST_ID`; CSS class column `CSS_CLASS`; show time false; multiple-line events; tooltip on; additional views `list:navigation`; drag and drop off; maximum 10 events per day; weekends shown; automatic event sorting; no lazy loading |
| Items, buttons, dynamic actions, processes, validations, branches | none |
| Event link | none (events are not clickable to another page) |

Region SQL:

```sql
SELECT
    r.request_id,
    r.employee_id,
    r.start_date,
    r.end_date,
    r.reason,
    r.status,
    e.first_name
    || ' '
    || e.last_name                              AS display,
    trunc(r.end_date) - trunc(r.start_date) + 1 AS days,
    CASE status
        WHEN 'Approved'     THEN
            'apex-cal-green'
        ELSE
            'apex-cal-gray'
    END                                         AS css_class
FROM
         requests r
    JOIN employees e ON e.employee_id = r.employee_id
WHERE
    status IN ( 'Approved', 'Submitted', 'Under Review' )
```

Supplemental information (tooltip), verbatim:

```
ID = &REQUEST_ID. <br> 
REASON = &REASON. <br>
STATUS = &STATUS. <br> 
DAYS = &DAYS. <br> 
```

`Draft` and `Rejected` requests are not shown. Approved events are green, Submitted/Under Review grey. All employees' requests are shown to everyone.

f102 differences: authentication "Page Requires Authentication" (f101: Page Is Public) and no `enable-meta-tags` attribute. SQL and settings identical.


### Page 18 — Workflows (workflow console; identical in f101 and f102)

File `export/f101/readable/application/pages/p00018.yaml`.

| Region | Type | Source |
|---|---|---|
| Breadcrumb (seq 20, REGION_POSITION_01) | Breadcrumb | |
| Initiated by Me - Smart Filters (child of Breadcrumb, slot SMART_FILTERS) | Smart Filters, filtered region "My Workflows  - Report" | |
| My Workflows  - Report (BODY, seq 20) | Content Row, template Cards Container | SQL below |

```sql
SELECT
    workflow_id,
    workflow_def_name,
    workflow_def_app_name,
    title,
    initiator,
    state_code,
    created_on,
    created_ago,
    created_ago_hours,
    last_updated_on,
    badge_text,
    badge_state
FROM
    TABLE ( apex_workflow.get_workflows( p_context => 'ADMIN_WORKFLOWS') )
```

Order-by item `P18_SORT_BY`: `CREATED_ON` → `created_on desc`; `LAST_UPDATED_ON` → `last_updated_on desc`. Row: title `&TITLE.`, description `<strong>&WORKFLOW_DEF_NAME!HTML.</strong>`, badge `BADGE_TEXT` with state `BADGE_STATE` (label "State"), entity title workflow/workflows, `CREATED_ON` and `LAST_UPDATED_ON` formatted `SINCE`.

Row action: Title Link → page 19, clear-cache `RP`, `P19_WORKFLOW_ID = &WORKFLOW_ID.` (`f?p=&APP_ID.:19:&SESSION.::&DEBUG.:RP,:P19_WORKFLOW_ID:&WORKFLOW_ID.`).

Facets:

| Facet | Type | Label | Column | LOV |
|---|---|---|---|---|
| P18_SEARCH | Search (row search) | Search | | |
| P18_TYPE | Checkbox Group | Type | WORKFLOW_DEF_NAME | distinct values |
| P18_STATE | Checkbox Group | State | STATE_CODE | `WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE` (`apex_workflow.get_lov_workflow_state`) |
| P18_APPLICATION | Checkbox Group | Application | WORKFLOW_DEF_APP_NAME | distinct values |
| P18_INITIATOR | Checkbox Group | Initiator | INITIATOR | distinct values |
| P18_INITIATED | Range, multi-select | Initiated | CREATED_AGO_HOURS | `WORKFLOW_CONSOLE.LOV.INITIATED` (Last hour `\|1`, Last 24 hours `1\|24`, Last 7 days `24\|168`, Last 30 days `168\|720`, Older than 30 days `720\|`) |

Items: `P18_WORKFLOW_ID` (Hidden, not value-protected, never referenced); `P18_SORT_BY` (Select List "Sort By", `STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON`, default `LAST_UPDATED_ON`).

Dynamic action "Refresh - Initiated by Me - Report": Dialog Closed or Canceled on the report region → Refresh report, Refresh smart filters. No buttons, processes, validations, branches.

Quirk: region names say "Initiated by Me"/"My Workflows" but the context is `ADMIN_WORKFLOWS`.


### Page 19 — Workflow Form (workflow details; identical in f101 and f102)

File `export/f101/readable/application/pages/p00019.yaml`. Modal drawer; duplicate submissions not allowed.

#### Regions

| Seq | Region | Type | Source |
|---|---|---|---|
| 60 | Subject | Content Row, single (partial) | SQL A |
| 70 | Activities | Content Row, multiple | SQL B; title link `#` with `class="audit" data-id="&ACTIVITY_ID." aria-haspopup="dialog"` |
| 80 | Activity Audit (child of Activities) | Comments, Inline Popup | SQL C |
| 90 | Variables | Content Row, Collapsible, static id `VARIABLES` | SQL D; primary action "Edit" |
| 100 | Edit Variable (child of Variables) | Static Content, Inline Popup | |
| 110 | Parameters | Content Row, Collapsible | SQL E |
| 120 | History | Comments, Collapsible | SQL F |
| 130 | Workflow Diagram | Workflow Diagram, Collapsible | workflow id item `P19_WORKFLOW_ID`, navigator enabled, zoom to fit |
| 200 | Buttons | Static Content, Buttons Container, REGION_POSITION_03 | |

SQL A (Subject):

```sql
select title,
       workflow_def_name,
       initiator,
       created_ago,
       badge_text,
       badge_state
  from table ( apex_workflow.get_workflows (
                   p_context     => 'SINGLE_WORKFLOW',
                   p_workflow_id => :P19_WORKFLOW_ID ) );
```

Subject description template:

```html
<strong>&WORKFLOW_DEF_NAME!HTML.</strong>
{if INITIATOR/}
    <span role="separator" aria-label="&middot;"> &middot; </span>
    Initiated by &INITIATOR!HTML. &CREATED_AGO.
{endif/}
```

SQL B (Activities):

```sql
select activity_id,
       type,
       name,
       state,
       error_message,
       due_on,
       retry_count,
       start_time,
       end_time,
       initcap(state) as badge_text,
       case state
           when 'WAITING'    then 'danger'
           when 'COMPLETED'  then 'success'
           when 'TERMINATED' then 'warning'
           when 'FAULTED'    then 'danger'
       end as badge_state
  from apex_workflow_activities
 where workflow_id = :P19_WORKFLOW_ID
 order by start_time
```

Activities row: title `&NAME.`, description `&ERROR_MESSAGE.`, badge outline; miscellaneous template:

```html
{case STATE/}
    {when COMPLETED/}
        Completed &END_TIME.
    {otherwise/}
        Started &START_TIME.
{endcase/}
{if DUE_ON/}
    <span role="separator" aria-label="&middot;"> &middot; </span>
    Due &DUE_ON.
{endif/}
{case RETRY_COUNT/}
    {when 0/}
    {when 1/}
        <span role="separator" aria-label="&middot;"> &middot; </span>
        &RETRY_COUNT. retry
    {otherwise/}
        <span role="separator" aria-label="&middot;"> &middot; </span>
        &RETRY_COUNT. retries
{endcase/}
```

SQL C (Activity Audit; comment text DISPLAY_MSG, user CREATED_BY, date CREATED_ON):

```sql
select created_by,
       created_on,
       action,
       display_msg
  from apex_workflow_audit
 where workflow_id         = :P19_WORKFLOW_ID
   and current_activity_id = :P19_ACTIVITY_ID
 order by audit_id
```

SQL D (Variables; overline `&LABEL.`, title `&DISPLAY_VALUE.`):

```sql
select static_id,
       label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'VARIABLE'
 order by label
```

Variables "Edit" action: link `#` with attributes `class="variable" data-id="&STATIC_ID!ATTR." data-label="&LABEL!ATTR." data-value="&VALUE!ATTR." aria-haspopup="dialog"`; rendered when (evaluated once):

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_update_var )
```

SQL E (Parameters):

```sql
select label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'PARAMETER'
 order by label
```

SQL F (History):

```sql
select created_on,
       created_by,
       action,
       display_msg
  from apex_workflow_audit
 where workflow_id = :P19_WORKFLOW_ID
   and current_activity_id is null
 order by audit_id
```

#### Items

| Item | Type | Region | Details |
|---|---|---|---|
| P19_WORKFLOW_ID | Hidden, value protected | page | checksum required (session level) |
| P19_ACTIVITY_ID | Hidden, not protected | page | set by JS |
| P19_VARIABLE_ID | Hidden, not protected | Edit Variable | set by JS |
| P19_VARIABLE_LABEL | Display Only "Variable", not sent on submit | Edit Variable | |
| P19_CURRENT_VALUE | Hidden, not protected | Edit Variable | |
| P19_NEW_VALUE | Textarea "New Value", max 4000, trim both, required template but value-required false | Edit Variable | |

#### Buttons

| Button | Label | Region / slot | Action | Condition |
|---|---|---|---|---|
| CANCEL_ACTIVITY_AUDIT | Cancel | Activity Audit / CLOSE | Dynamic Action | none |
| CANCEL_EDIT_VARIABLE | Cancel | Edit Variable / CLOSE | Dynamic Action | none |
| UPDATE_VARIABLE | Apply Changes | Edit Variable / EDIT, hot | Submit Page | none |
| CANCEL | Cancel | Buttons / CLOSE | Dynamic Action | none |
| SUSPEND | Suspend | Buttons / CREATE, seq 10 | Submit Page | `apex_workflow.is_allowed (p_instance_id => :P19_WORKFLOW_ID, p_operation => apex_workflow.c_workflow$_op_suspend )` |
| RESUME | Resume | Buttons / CREATE, seq 20 | Submit Page | `… c_workflow$_op_resume` |
| TERMINATE | Terminate | Buttons / CREATE, seq 30 | Submit Page | `… c_workflow$_op_terminate` |
| RETRY | Retry | Buttons / CREATE, seq 40, hot | Submit Page | `… c_workflow$_op_retry` |

#### Processes (point Processing, error message `#SQLERRM_TEXT#`)

| Seq | Name | Type | Success message | Condition |
|---|---|---|---|---|
| 10 | Update Variable | Execute Code (below) | Variable updated | button UPDATE_VARIABLE |
| 20 | Suspend | Workflow, type Suspend, id item `P19_WORKFLOW_ID` | Workflow suspended | button SUSPEND |
| 30 | Resume | Workflow, Resume | Workflow resumed | button RESUME |
| 40 | Terminate | Workflow, Terminate | Workflow terminated | button TERMINATE |
| 50 | Retry | Workflow, Retry | Workflow retried | button RETRY |
| 60 | Close Dialog | Close Dialog, show success messages | | Request is NOT contained in `UPDATE_VARIABLE` |

```sql
apex_workflow.update_variables (
    p_instance_id    => :P19_WORKFLOW_ID,
    p_changed_params => apex_workflow.t_workflow_parameters (
        1 => apex_workflow.t_workflow_parameter (
                static_id    => :P19_VARIABLE_ID,
                string_value => :P19_NEW_VALUE ) ) );
```

No validations, no branches.

#### Dynamic actions

| Name | Event | Actions |
|---|---|---|
| Activity Audit | Click on `a.audit` | 1 Open Region Activity Audit; 2 Set Value `P19_ACTIVITY_ID` = `apex.jQuery(this.triggeringElement).attr("data-id")` (suppress change event); 3 Refresh Activity Audit |
| Cancel Activity Audit | Click CANCEL_ACTIVITY_AUDIT | Close Region Activity Audit |
| Edit Variable | Click on `a.variable` (dynamic scope, container `#VARIABLES`) | 1 Open Region Edit Variable; 2 Disable UPDATE_VARIABLE; 3 Set `P19_VARIABLE_ID` = `apex.jQuery(this.triggeringElement).attr("data-id")`; 4 Set `P19_VARIABLE_LABEL` = `apex.jQuery(this.triggeringElement).attr("data-label")`; 5 Set `P19_CURRENT_VALUE` and `P19_NEW_VALUE` = `apex.jQuery(this.triggeringElement).attr("data-value")`; 6 Set Focus `P19_NEW_VALUE` |
| Cancel Edit Variable | Click CANCEL_EDIT_VARIABLE | 1 Set Value (static, empty) on item **`P48_NEW_VALUE`**; 2 Close Region Edit Variable |
| Cancel Dialog | Click CANCEL | Cancel Dialog |
| Disable/Enable Update Button | Key Release on `P19_NEW_VALUE`; client condition JS `apex.items.P19_NEW_VALUE.value != apex.items.P19_CURRENT_VALUE.value` | true → Enable UPDATE_VARIABLE; false → Disable UPDATE_VARIABLE |

#### Quirks

- "Cancel Edit Variable" clears `P48_NEW_VALUE`, an item that does not exist in this app (the page has `P19_NEW_VALUE`).
- The Edit link uses `&VALUE!ATTR.` but the Variables query returns no `VALUE` column (only `static_id`, `label`, `display_value`), so the current value passed to the popup is not backed by the query.
- The workflow has one variable (`TASK_OUTCOME`) and two parameters (`REQUEST_SUBJECT`, `REQUEST_ID`).


### Page 21 — Tasks (unified task list; identical in f101 and f102)

File `export/f101/readable/application/pages/p00021.yaml`.

#### Regions

| Region | Type | Source |
|---|---|---|
| Breadcrumb (REGION_POSITION_01, seq 20) | Breadcrumb | |
| My Tasks - Smart Filters (child of Breadcrumb, slot SMART_FILTERS) | Smart Filters, filtered region "My Tasks - Report"; maximum suggestion chips 0 | |
| My Tasks - Report (BODY, seq 20) | Cards, layout Horizontal (Row), primary key `TASK_ID` | SQL below; page items to submit `P21_SHOW_EXPIRED` |

```sql
SELECT
    *
FROM
    TABLE ( apex_approval.get_tasks(p_context => 'MY_TASKS') )
```

Order-by item `P21_SORT_BY`: `CREATED_ON` → `created_on desc`; `DUE_ON` → `priority asc, due_on asc nulls last`.

Card: title column `SUBJECT`; badge column `BADGE_TEXT` with CSS classes `&BADGE_CSS_CLASSES.`; no icon, no media. Subtitle HTML expression (verbatim, as far as exported):

```html
<small role="group" aria-label="Task Details">
    <strong>&TASK_DEF_NAME!HTML.</strong>
{if INITIATOR/}
    <span role="separator" aria-label="&middot;"> &middot; </span> Initiated by &INITIATOR!HTML. 
{endif/}
{if !IS_COMPLETED/}
    {case DUE_CODE/}
        {when OVERDUE/}
            <span role="separator" aria-label="&middot;"> &middot; </span><strong class="u-danger-text">Due &DUE_IN.</strong>
        {when NEXT_HOUR/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <strong class="u-danger-text">Due &DUE_IN.</strong>
        {when NEXT_24_HOURS/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <span class="u-danger-text">Due &DUE_IN.</span>
        {otherwise/}
            {if DUE_IN/}<span role="separator" aria-label="&middot;"> &middot; </span> <span>Due &DUE_IN.</span>{endif/}
    {endcase/}
{endif/}
{if !IS_COMPLETED/}
    {case PRIORITY/}
        {when 1/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <strong class="u-danger-text">Urgent</strong>
        {when 2/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <span class="u-danger-text">High priority</span>
    {endcase/}
{endif/}
</small>
```

Card actions:

| Action | Type | Target | CSS / icon | Server-side condition (per row) |
|---|---|---|---|---|
| Title | Title link | `&DETAILS_LINK_TARGET.` (the task definition's details page, i.e. page 7 with `P7_TASK_ID`) | | none |
| Claim | Button, secondary, seq 20 | `#`, attribute `data-id="&TASK_ID."` | class `claim`, icon `fa-user-plus u-hot-text` | `:STATE_CODE = 'UNASSIGNED'` |
| Approve | Button, secondary, seq 30 | `#`, `data-id="&TASK_ID."` | class `approve`, icon `fa-check-square u-success-text` | `:TASK_TYPE = 'APPROVAL'` |
| Reject | Button, secondary, seq 40 | `#`, `data-id="&TASK_ID."` | class `reject`, icon `fa-times u-danger-text` | `:TASK_TYPE = 'APPROVAL'` |

#### Smart-filter facets

| Facet | Type | Label | Column | LOV |
|---|---|---|---|---|
| P21_SEARCH | Search (row search) | Search | | |
| P21_DUE | Range, multi-select | Due | DUE_IN_HOURS | `UNIFIED_TASK_LIST.LOV.DUE`: Overdue `\|0`, Next hour `0\|1`, Next 24 hours `1\|24`, Next 7 days `24\|168`, Next 30 days `168\|720`, More than 30 days `720\|` |
| P21_TYPE | Checkbox Group | Type | TASK_TYPE | `UNIFIED_TASK_LIST.LOV.TYPE` (`apex_approval.get_lov_type`) |
| P21_CATEGORY | Checkbox Group | Category | TASK_DEF_NAME | distinct values |
| P21_PRIORITY | Checkbox Group | Priority | PRIORITY | `UNIFIED_TASK_LIST.LOV.PRIORITY` (`apex_approval.get_lov_priority`) |
| P21_STATE | Checkbox Group | State | STATE_CODE | `UNIFIED_TASK_LIST.LOV.STATE` (`apex_approval.get_lov_state`) |
| P21_OUTCOME | Checkbox Group | Outcome | OUTCOME | distinct values |
| P21_APPLICATION | Checkbox Group | Application | DETAILS_APP_NAME | distinct values |
| P21_INITIATOR | Checkbox Group | Initiator | INITIATOR | distinct values |
| P21_INITIATED | Range, multi-select | Initiated | CREATED_AGO_HOURS | `UNIFIED_TASK_LIST.LOV.INITIATED`: Last hour `\|1`, Last 24 hours `1\|24`, Last 7 days `24\|168`, Last 30 days `168\|720`, Older than 30 days `720\|` |

Facets compute and show counts and hide zero-count entries.

#### Items

| Item | Type | Details |
|---|---|---|
| P21_TASK_ID | Hidden, value protected | set by the dynamic actions |
| P21_SORT_BY | Select List "Sort by" (slot ORDER_BY_ITEM) | `STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON`, default `DUE_ON` |
| P21_SHOW_EXPIRED | Checkbox "Show expired tasks" | checked `Y`, unchecked `N`, default `N` |

#### Dynamic actions

| Name | Event / selector | Actions in order |
|---|---|---|
| Show Success Message | Dialog Closed or Canceled on `body` | Execute JavaScript (below) |
| Claim | Click on `a.claim` (dynamic scope, container `body`) | 1 Set Value `P21_TASK_ID` = JS expression `this.triggeringElement.dataset.id`; 2 Execute Server-side Code (submits `P21_TASK_ID`); 3 JS `apex.message.showPageSuccess('Task claimed' );`; 4 Refresh Smart Filters; 5 Refresh Report |
| Approve | Click on `a.approve` | same pattern; server code approve; JS `apex.message.showPageSuccess('Task approved' );` |
| Reject | Click on `a.reject` | same pattern; server code reject; JS `apex.message.showPageSuccess('Task rejected' );` |
| Refresh - My Tasks - Report | Dialog Closed or Canceled on region Report | Refresh Report; Refresh Smart Filters |
| Refresh - My Tasks - Report | Change of `P21_SHOW_EXPIRED` | Refresh Report; Refresh Smart Filters |

```javascript
if ( this.data.successMessage ) {
    apex.message.showPageSuccess(this.data.successMessage.text);
}
```

```sql
apex_approval.claim_task (
    p_task_id   => :P21_TASK_ID );
```
```sql
apex_approval.approve_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```
```sql
apex_approval.reject_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```

Server-side actions stop on error and wait for the result. No buttons, validations, processes or branches on the page.

#### Quirks

- `P21_SHOW_EXPIRED` is submitted with the region and triggers a refresh, but the query does not pass it to `apex_approval.get_tasks` (no `p_show_expired_tasks` argument), so the checkbox has no effect on the result.
- Approve and Reject buttons are rendered for every task of type `APPROVAL` regardless of state, including completed ones; an invalid action surfaces as an engine error.
- Region names say "My Tasks"; the menu entry is restricted to Admin Role while the page is not.


### Page 22 — Quick Edit (f101 only)

File `export/f101/readable/application/pages/p00022.yaml`. Not present in f102 (no page file, no menu entry, no breadcrumb entry).

| Aspect | Value |
|---|---|
| Authentication | Page Is Public |
| Regions | "Breadcrumb" (REGION_POSITION_01, seq 10); "Quick Edit" (Interactive Grid, BODY, seq 20, table `EMPLOYEES`, no ROWID) |
| Grid edit | enabled; Add Row, Update Row, Delete Row; lost-update type Row Values; add row if empty |
| Grid edit authorization | add, update, delete: each "Must Not Be Public User" |
| Grid appearance | select first row, fixed row height, pagination Scroll with total count; toolbar: search column selection, search field, actions menu, reset, save; download CSV, HTML, PDF, Excel, e-mail; heading fixed to page |
| Items, buttons, dynamic actions, validations, branches | none |

Columns (besides `APEX$ROW_SELECTOR` seq 10, multi-select with select-all, and `APEX$ROW_ACTION` seq 20):

| Column | Heading | Type | Seq | Required | Max length | Other |
|---|---|---|---|---|---|---|
| EMPLOYEE_ID (PK) | Employee ID | Number Field | 30 | no | | not included in export/print |
| FIRST_NAME | First Name | Text Field | 40 | no | 20 | trim both |
| LAST_NAME | Last Name | Text Field | 50 | yes | 25 | trim both |
| DEPARTMENT_ID | Department | Select List | 60 | no | | LOV `DEPARTMENTS` (table DEPARTMENTS: DEPARTMENT_ID / DEPARTMENT_NAME) |
| MANAGER_ID | Manager | Select List | 70 | no | | LOV `MANAGERS` (`SELECT employee_id, first_name \|\| ' ' \|\| last_name as first_and_last_name FROM employees`) |
| JOB_ID | Job | Select List | 80 | yes | | LOV `JOBS` (table JOBS: JOB_ID / JOB_TITLE) |
| HIRE_DATE | Hire Date | Date Picker (popup, no time) | 90 | yes | | format `YYYY-MM-DD` |
| SALARY | Salary | Number Field | 110 | no | | format `FML999G999G999G999G990` |
| COMMISSION_PCT | Comm. % | Number Field | 120 | no | | |
| EMAIL | Email | Text Field | 130 | yes | 25 | trim both |
| PHONE_NUMBER | Phone Number | Text Field | 140 | no | 20 | trim both |

All select lists show a null value and extra values; "duplicate copies existing value" is on for every column.

Process: "Quick Edit - Save Interactive Grid Data" (Interactive Grid - Automatic Row Processing (DML)), seq 10, point Processing, target Region Source, prevent lost updates, lock row, return primary key after insert, scope "For Created and Modified Rows".

Links: none outgoing; reached from the navigation menu (under Employees).


### Page 9999 — Login Page (identical in f101 and f102)

File `export/f101/readable/application/pages/p09999.yaml`. Title "HR APP - Log In"; page template Login; cursor focus on first item; warn on unsaved changes off; public.

Region "HR APP": Static Content, region template Login, image `#APP_FILES#icons/app-icon-512.png`, HTML output.

| Item | Type | Label | Details |
|---|---|---|---|
| P9999_USERNAME | Text Field | Username | max 100, no trim, label template Hidden, attribute `autocomplete="username"` |
| P9999_PASSWORD | Password | Password | max 100, submit when Enter pressed, `autocomplete="current-password"` |
| P9999_REMEMBER | Checkbox | Remember username | rendered only when `apex_authentication.persistent_cookies_enabled` |

Button: LOGIN, label "Sign In", slot NEXT, hot, Submit Page.

Processes:

| Point | Seq | Name | Type | Details |
|---|---|---|---|---|
| Before Header | 10 | Get Username Cookie | Execute Code | below |
| Processing | 10 | Set Username Cookie | Invoke API `APEX_AUTHENTICATION.SEND_LOGIN_USERNAME_COOKIE` | `p_username` = PL/SQL expression `lower( :P9999_USERNAME )`; `p_consent` = item `P9999_REMEMBER` |
| Processing | 20 | Login | Invoke API `APEX_AUTHENTICATION.LOGIN` | `p_username` = `P9999_USERNAME`; `p_password` = `P9999_PASSWORD`; `p_set_persistent_auth` = API default |
| Processing | 30 | Clear Page(s) Cache | Clear Session State | clear all items on the current page |

```sql
:P9999_USERNAME := apex_authentication.get_login_username_cookie;
:P9999_REMEMBER := case when :P9999_USERNAME is not null then 'Y' end;
```

No validations, dynamic actions or branches; after login APEX redirects to the originally requested page or the home page (page 1). The user name is passed to `LOGIN` as typed (only the cookie value is lower-cased).


### Navigation map (HR data pages)
| From | Trigger | To | Parameters |
|---|---|---|---|
| p1 | Donut slice (f101 only) | p10 | P10_DEPARTMENT_ID |
| p1 | Pie slice (f101 only) | p10 | P10_JOB_ID |
| p2 | CREATE button | p3 | clear cache 3 |
| p2 | Edit link | p3 | P3_EMPLOYEE_ID |
| p2 | Details link | p5 | P5_EMPLOYEE_ID |
| p4 | tree node | p5 | P5_EMPLOYEE_ID |
| p5 | tree node | p5 | P5_EMPLOYEE_ID |
| p5 | Up button | p2 | – |
| p6 | card | p13 | P13_DEPARTMENT_ID |
| p6 / p11 | RESET | same page | clear cache RR,page |
| p11 | map point | p14 | P14_LOCATION_ID |
| p3/p13/p14 | CREATE/SAVE/DELETE | close dialog -> parent | p2 refreshes report; p6/p11 have no refresh DA |

### End-to-end behaviour: request → workflow → task (pages 15, 16, 21, 7)

#### Status values of `REQUESTS.STATUS`

`Draft` (item default on page 16) → `Submitted` → `Under Review` → `Approved` or `Rejected`. Only the workflow writes the last four.

#### Creating / saving a request (page 16)

1. Page 15 "Create" button opens page 16 with cache of page 16 cleared; `P16_REQUEST_ID` is null, `P16_STATUS` defaults to `Draft`.
2. "Save Only" (`INSERT`) runs process "Process Form" (automatic row DML on `REQUESTS`, insert) and "Close Dialog". No workflow is started; the row stays `Draft`.
3. "Submit Request" (`INSERT-BEFORE-SUBMIT`) runs the same insert, then process "Request Workflow" (type Workflow, Start), then "Close Dialog".
4. An existing row (opened by the edit link on page 15 with `P16_REQUEST_ID`) offers "Save Only" (`UPDATE`) and "Submit Request" (`UPDATE-BEFORE-SUBMIT`) only while `STATUS = 'Draft'`; `UPDATE-BEFORE-SUBMIT` updates the row and then starts the workflow.
5. "Delete" is offered for every existing row whatever its status.

Processing order on submit of page 16 (point "Processing"): seq 20 Process Form → seq 30 Request Workflow (conditional) → seq 40 Close Dialog.

#### Starting the workflow

File `export/f101/readable/application/pages/p00016.yaml`, process "Request Workflow" (id 7623194040361541): type `Workflow`, settings type `Start`, definition "Request Workflow" (id 439075702069489, static id `request-workflow`), seq 30, error display "Inline in Notification".

Server-side condition (PL/SQL expression):

```sql
:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')
```

Parameter "Request Subject" (`REQUEST_SUBJECT`, VARCHAR2) — SQL Query (return single value):

```sql
SELECT
    '['
    || to_char(r.request_id)
    || '] '
    || r.reason
    || ' requested by '
    || e.first_name
    || ' '
    || e.last_name AS subject
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    r.request_id = :P16_REQUEST_ID
```

Parameter "Request ID" (`REQUEST_ID`, NUMBER) — Item `P16_REQUEST_ID` (populated after insert because "Process Form" has return-primary-key(s)-after-insert = true).

In `f101.sql` this is `p_process_type=>'NATIVE_WORKFLOW'`, `p_attribute_01=>'START'`. There is no direct `apex_workflow.start_workflow` call anywhere in the export. The workflow initiator is the session user (`APP_USER`), not the employee chosen in `P16_EMPLOYEE_ID` (inference from APEX behaviour; the export passes no initiator).

#### Approving / rejecting

Two entry points, both delegate to APEX's approval engine:

| Where | Mechanism | Code |
|---|---|---|
| Page 21 card buttons "Approve" / "Reject" | Dynamic action → Execute Server-side Code (AJAX) | `apex_approval.approve_task (p_task_id => :P21_TASK_ID, p_autoclaim => true);` / `apex_approval.reject_task (p_task_id => :P21_TASK_ID, p_autoclaim => true);` |
| Page 21 card button "Claim" | Dynamic action | `apex_approval.claim_task (p_task_id => :P21_TASK_ID );` |
| Page 7 buttons "Approve" / "Reject" / "Claim Task" | Page processes of type "Human Task - Manage" (Approve / Reject / Claim) on `P7_TASK_ID` | declarative, no PL/SQL |

Who may act is decided by the engine, not by page authorization: page 21 lists `apex_approval.get_tasks(p_context => 'MY_TASKS')`, and page 7 shows each button only when `apex_approval.is_allowed(p_task_id, <operation>)` is true. Completion of the task sets `TASK_OUTCOME`; the workflow then sets the request to `Approved` when the outcome equals `APPROVED`, otherwise `Rejected`.

#### Who may see / do what (as exported, f101)

| Capability | Anonymous (public) | Any authenticated user | Admin Role | Task potential owners (`HR_DEV`, `HR_ADMIN`, `ALICE`) | Workflow admin `HR_ADMIN` / owner `ALICE` |
|---|---|---|---|---|---|
| View all requests (page 15), all rows, no per-user filter | yes | yes | yes | yes | yes |
| View calendar (page 17) | yes | yes | yes | yes | yes |
| Open request form (page 16) | yes, only Cancel is shown | yes | yes | yes | yes |
| Create (page 15 button), Save Only, Submit Request, Delete on page 16 | no ("Must Not Be Public User") | yes, for **any** employee in the select list | yes | yes | yes |
| Quick Edit grid (page 22) view | yes | yes | yes | yes | yes |
| Quick Edit add / update / delete employees | no | yes | yes | yes | yes |
| See "Tasks" and "Workflows" menu entries | no | no | yes | only if also Admin Role | only if also Admin Role |
| Open pages 21, 7, 18, 19 by URL | no (login required) | yes (no page authorization) | yes | yes | yes |
| See a task on page 21 / act on it on pages 21 and 7 | no | only tasks the engine returns for them | same | yes | per engine rules |
| See workflow instances on page 18 (`ADMIN_WORKFLOWS` context); suspend / resume / terminate / retry / edit variables on page 19 (`apex_workflow.is_allowed`) | no | only what the engine returns/permits | same | same | yes |

In f102 pages 15, 16, 17 require authentication and the "Must Not Be Public User" button authorizations are removed; page 22 does not exist.

There is no link between the logged-in user and an `EMPLOYEES` row anywhere on these pages, and no page uses "User Auth Scheme".

### Component census generated from the YAML (f101)

Generated mechanically from `export/f101/readable/application/pages/*.yaml` (every region, item, button, validation, computation, process, dynamic action and branch; `authz` = component authorization scheme, `cond` = server-side condition). It is the completeness check for the prose above.

#### f101 page 0 — Global Page (`export/f101/readable/application/pages/p00000.yaml`)

- Mode: —; alias: none; title: `None`; page group: none; authentication: n/a (global page); page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (0): none
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 1 — Home (`export/f101/readable/application/pages/p00001.yaml`)

- Mode: Normal; alias: HOME; title: `HR APP`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (6): 
  - Employees Distribution by Department — Chart
  - Salary Growth Over the Years by Department — Chart
  - Employees Distribution by Job Title — Chart
  - KPI Cards — Cards on SQL query (Appendix A)
  - Salary Distribution by Department — Chart
  - Employees by Hire Date — Chart
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 2 — Employees (`export/f101/readable/application/pages/p00002.yaml`)

- Mode: Normal; alias: EMPLOYEES; title: `Employees`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Employees — Interactive Report on SQL query (Appendix A)
  - Breadcrumb — Breadcrumb
- **Items** (0): none
- **Buttons** (1): 
  - `CREATE` "Create" — Redirect to Page in this Application, target `f?p=&APP_ID.:3:&APP_SESSION.::&DEBUG.:3::` cond: type=`User is Authenticated (not public)`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (1): 
  - Edit Report - Dialog Closed — on Dialog Closed (Region `Employees`) → Refresh
- **Branches** (0): none

#### f101 page 3 — Employee Form (`export/f101/readable/application/pages/p00003.yaml`)

- Mode: Modal Dialog (Drawer); alias: EMPLOYEE-FORM; title: `Employee Form`; page group: none; authentication: Page Requires Authentication; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Employee Form — Form on table/view `EMPLOYEES`
  - Buttons — Static Content
- **Items** (11): 
  - `P3_EMPLOYEE_ID` — Display Only, label "Employee Id"
  - `P3_FIRST_NAME` — Text Field, label "First Name", required, max 20
  - `P3_LAST_NAME` — Text Field, label "Last Name", required, max 25
  - `P3_EMAIL` — Text Field, label "Email", required, max 25
  - `P3_PHONE_NUMBER` — Text Field, label "Phone Number", max 20
  - `P3_HIRE_DATE` — Date Picker, label "Hire Date", required, max 255, mask `YYYY-MM-DD`
  - `P3_JOB_ID` — Select List, label "Job", required, LOV JOBS
  - `P3_SALARY` — Number Field, label "Salary", required, max 255, mask `FML999G999G999G999G990D00`
  - `P3_COMMISSION_PCT` — Number Field, label "Commission %", max 255
  - `P3_MANAGER_ID` — Select List, label "Manager", LOV MANAGERS
  - `P3_DEPARTMENT_ID` — Select List, label "Department", required, LOV DEPARTMENTS
- **Buttons** (4): 
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `DELETE` "Delete" — Submit Page, SQL DELETE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P3_EMPLOYEE_ID`
  - `SAVE` "Apply Changes" — Submit Page, SQL UPDATE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P3_EMPLOYEE_ID`
  - `CREATE` "Create" — Submit Page, SQL INSERT action authz: **Must Not Be Public User** cond: type=`Item is NULL`, item=`P3_EMPLOYEE_ID`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (3): 
  - Initialize form Employee Form — Form - Initialization; point Before Header, seq 10
  - Process form Employee Form — Form - Automatic Row Processing (DML); point Processing, seq 10
  - Close Dialog — Close Dialog; point Processing, seq 50 cond: type=`Request is contained in Value`, value=`CREATE,SAVE,DELETE`
- **Dynamic actions** (1): 
  - Cancel Dialog — on Click (Button `CANCEL`) → Cancel Dialog
- **Branches** (0): none

#### f101 page 4 — Employee Hierarchy (`export/f101/readable/application/pages/p00004.yaml`)

- Mode: Normal; alias: EMPLOYEE-HIERARCHY; title: `Employee Hierarchy`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Breadcrumb — Breadcrumb
  - Hierarchy — Tree on SQL query (Appendix A)
- **Items** (0): none
- **Buttons** (2): 
  - `CONTRACT_ALL` "Collapse All" — Defined by Dynamic Action
  - `EXPAND_ALL` "Expand All" — Defined by Dynamic Action
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (2): 
  - CONTRACT_ALL — on Click (Button `CONTRACT_ALL`) → Collapse Tree
  - EXPAND_ALL — on Click (Button `EXPAND_ALL`) → Expand Tree
- **Branches** (0): none

#### f101 page 5 — Employee Details (`export/f101/readable/application/pages/p00005.yaml`)

- Mode: Normal, template Left Side Column; alias: EMPLOYEE-DETAILS; title: `&P5_FIRST_NAME. &P5_LAST_NAME.`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (7): 
  - Employee — Static Content
  - Details — Classic Report on table/view `EMPLOYEES` where `employee_id = :P5_EMPLOYEE_ID`; parent Employee
  - Breadcrumb — Breadcrumb
  - Region Display Selector — Region Display Selector
  - Job History — Classic Report on SQL query (Appendix A)
  - Department — Classic Report on SQL query (Appendix A)
  - Hierarchy — Tree on SQL query (Appendix A)
- **Items** (3): 
  - `P5_EMPLOYEE_ID` — Hidden
  - `P5_FIRST_NAME` — Hidden
  - `P5_LAST_NAME` — Hidden
- **Buttons** (1): 
  - `Up` "Navigate Up" — Redirect to Page in this Application, target `f?p=&APP_ID.:2:&SESSION.::&DEBUG.:::`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (1): 
  - Select First and Last Name — Execute Code; point Before Header, seq 10 ; PL/SQL in Appendix A
- **Dynamic actions** (1): 
  - Expand Tree — on Page Load (None ) → Expand Tree
- **Branches** (0): none

#### f101 page 6 — Departments (`export/f101/readable/application/pages/p00006.yaml`)

- Mode: Normal, template Left Side Column; alias: DEPARTMENTS; title: `Departments`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (4): 
  - Breadcrumb — Breadcrumb
  - Search Results — Cards on SQL query (Appendix A)
  - Search — Faceted Search
  - Button Bar — Static Content
- **Items** (1): 
  - `P6_ORDER_BY` — Select List, label "Order By", required, static LOV `STATIC2:Department Name;DEPARTMENT_NAME`, default `DEPARTMENT_NAME`
- **Buttons** (1): 
  - `RESET` "Reset" — Redirect to Page in this Application, target `f?p=&APP_ID.:6:&APP_SESSION.::&DEBUG.:RR,6::`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 7 — Task Details (`export/f101/readable/application/pages/p00007.yaml`)

- Mode: Modal Dialog (Drawer); alias: none; title: `Task Details`; page group: none; authentication: Page Requires Authentication; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (17): 
  - Subject — Dynamic Content
  - Overview — Classic Report on SQL query (Appendix A)
  - Details — Classic Report on SQL query (Appendix A)
  - Edit Task — Static Content
  - Delegate — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Priority — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Due — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Request Information — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Submit Information — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Invite Participant — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Remove Participant — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Cancel Task — Static Content; parent Edit Task cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Edit Parameters — Static Content; parent Details cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - Comments — Classic Report on SQL query (Appendix A)
  - History — Static Content
  - History — Classic Report on SQL query (Appendix A); parent History
  - Buttons — Static Content
- **Items** (14): 
  - `P7_TASK_ID` — Hidden
  - `P7_SUCCESS_MESSAGE` — Hidden
  - `P7_NEW_OWNER` — Select List, label "New Owner", LOV SQL (Appendix A)
  - `P7_NEW_PRIORITY` — Radio Group, label "New Priority", LOV UNIFIED_TASK_LIST.LOV.PRIORITY, source SQL (Appendix A)
  - `P7_NEW_DUE_DATE` — Date Picker, label "New Due Date", source SQL (Appendix A), mask `YYYY-MM-DD HH24:MI`
  - `P7_REQUEST_TEXT` — Textarea, label "Message", max 4000
  - `P7_SUBMIT_TEXT` — Textarea, label "Message", max 4000
  - `P7_NEW_POTENTIAL_OWNER` — Text Field, label "New Potential Owner", max 100
  - `P7_POTENTIAL_OWNER` — Select List, label "Potential Owner", LOV SQL (Appendix A)
  - `P7_PARAMETER` — Select List, label "Parameter", LOV SQL (Appendix A)
  - `P7_NEW_VALUE` — Text Field, label "New Value", max 100
  - `P7_ALL_COMMENTS` — Checkbox, label "Include comments from expired tasks" cond: type=`Rows returned`, sql-query=`select task_id from apex_tasks where task_id = :P7_TASK_ID and previous_task_id is not nul …`
  - `P7_COMMENT_TEXT` — Textarea, label "Comment", max 2000
  - `P7_ALL_HISTORY` — Checkbox, label "Include history from expired tasks" cond: type=`Rows returned`, sql-query=`select task_id from apex_tasks where task_id = :P7_TASK_ID and previous_task_id is not nul …`
- **Buttons** (25): 
  - `RELEASE` "Release" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_DELEGATE_DIALOG` "Delegate" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_PRIORITY_DIALOG` "Change Priority" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_DUE_DIALOG` "Change Due Date" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_REQUEST_INFORMATION_DIALOG` "Request Information" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_SUBMIT_INFORMATION_DIALOG` "Submit Information" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_INVITE_PARTICIPANT_DIALOG` "Invite Participant" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_REMOVE_PARTICIPANT_DIALOG` "Remove Participant" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_CANCEL_TASK_DIALOG` "Cancel Task" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `RENEW` "Renew Task" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `OPEN_EDIT_PARAMETERS_DIALOG` "Edit" — Defined by Dynamic Action cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `DELEGATE` "Delegate" — Submit Page
  - `SET_PRIORITY` "Change Priority" — Submit Page
  - `SET_DUE` "Change Due Date" — Submit Page
  - `REQUEST_INFORMATION` "Request Information" — Submit Page
  - `SUBMIT_INFORMATION` "Submit Information" — Submit Page
  - `INVITE_PARTICIPANT` "Invite Participant" — Submit Page
  - `REMOVE_PARTICIPANT` "Remove Participant" — Submit Page
  - `CANCEL_TASK` "Cancel Task" — Submit Page
  - `UPDATE_PARAMETER` "Apply Changes" — Submit Page
  - `ADD_COMMENT` "Add Comment" — Defined by Dynamic Action
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `CLAIM` "Claim Task" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `REJECT` "Reject" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
  - `APPROVE` "Approve" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_approval.is_allowed ( p_task_id => :P7_TASK_ID, p_operation => apex_approval.c_task_o …`
- **Validations** (2): 
  - New Potential Owner — Item is NOT NULL `P7_NEW_POTENTIAL_OWNER`; message "Please provide a new potential owner" cond: when-button-pressed=`INVITE_PARTICIPANT`
  - New Value — Item is NOT NULL `P7_NEW_VALUE`; message "Please provide a new parameter value" cond: when-button-pressed=`UPDATE_PARAMETER`
- **Computations** (0): none
- **Processes** (16): 
  - Claim — Human Task - Manage / Claim; point Processing, seq 10 cond: when-button-pressed=`CLAIM`
  - Approve — Human Task - Manage / Approve; point Processing, seq 20 cond: when-button-pressed=`APPROVE`
  - Reject — Human Task - Manage / Reject; point Processing, seq 30 cond: when-button-pressed=`REJECT`
  - Release — Human Task - Manage / Release; point Processing, seq 40 cond: when-button-pressed=`RELEASE`
  - Delegate — Human Task - Manage / Delegate; point Processing, seq 50 cond: when-button-pressed=`DELEGATE`
  - Change Priority — Human Task - Manage / Set Priority; point Processing, seq 60 cond: when-button-pressed=`SET_PRIORITY`
  - Change Due Date — Human Task - Manage / Set Due Date; point Processing, seq 70 cond: when-button-pressed=`SET_DUE`
  - Request Information — Human Task - Manage / Request Information; point Processing, seq 80 cond: when-button-pressed=`REQUEST_INFORMATION`
  - Submit Information — Human Task - Manage / Submit Information; point Processing, seq 90 cond: when-button-pressed=`SUBMIT_INFORMATION`
  - Invite Participant — Human Task - Manage / Invite Participant; point Processing, seq 100 cond: when-button-pressed=`INVITE_PARTICIPANT`
  - Remove Participant — Human Task - Manage / Remove Participaint; point Processing, seq 110 cond: when-button-pressed=`REMOVE_PARTICIPANT`
  - Cancel Task — Human Task - Manage / Cancel; point Processing, seq 120 cond: when-button-pressed=`CANCEL_TASK`
  - Renew Task — Human Task - Manage / Renew; point Processing, seq 130 cond: when-button-pressed=`RENEW`
  - Update Parameter — Human Task - Manage / Update Parameter; point Processing, seq 140 cond: when-button-pressed=`UPDATE_PARAMETER`
  - Set Success Message — Execute Code; point Processing, seq 150 ; PL/SQL in Appendix A
  - Close Dialog — Close Dialog; point Processing, seq 160 cond: type=`Request is NOT contained in Value`, value=`CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SA …`
- **Dynamic actions** (13): 
  - Delegate — on Click (Button `OPEN_DELEGATE_DIALOG`) → Open Region
  - Change Priority — on Click (Button `OPEN_PRIORITY_DIALOG`) → Open Region
  - Change Due Date — on Click (Button `OPEN_DUE_DIALOG`) → Open Region
  - Request Information — on Click (Button `OPEN_REQUEST_INFORMATION_DIALOG`) → Open Region
  - Submit Information — on Click (Button `OPEN_SUBMIT_INFORMATION_DIALOG`) → Open Region
  - Invite Participant — on Click (Button `OPEN_INVITE_PARTICIPANT_DIALOG`) → Open Region
  - Remove Participant — on Click (Button `OPEN_REMOVE_PARTICIPANT_DIALOG`) → Open Region
  - Open Cancel Task Dialog — on Click (Button `OPEN_CANCEL_TASK_DIALOG`) → Open Region
  - Edit Parameters — on Click (Button `OPEN_EDIT_PARAMETERS_DIALOG`) → Open Region
  - Refresh - Comments — on Change (Item(s) `['P7_ALL_COMMENTS']`) → Refresh
  - Refresh - History — on Change (Item(s) `['P7_ALL_HISTORY']`) → Refresh
  - Add Comment — on Click (Button `ADD_COMMENT`) → Execute Server-side Code, Refresh, Clear, Set Focus, Refresh
  - Cancel — on Click (Button `CANCEL`) → Cancel Dialog
- **Branches** (1): 
  - Reload Dialog — Page or URL (Redirect) at After Processing → `f?p=&APP_ID.:&APP_PAGE_ID.:&APP_SESSION.::&DEBUG.::P7_TASK_ID:&P7_TASK_ID.&success_msg=#SUCCESS_MSG#`

#### f101 page 8 — Job Titles (`export/f101/readable/application/pages/p00008.yaml`)

- Mode: Normal; alias: JOB-TITLES; title: `Job Titles`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (5): 
  - Region Display Selector — Region Display Selector
  - Current Employees — Interactive Grid on SQL query (Appendix A)
  - Breadcrumb — Breadcrumb
  - Job Titles — Interactive Grid on table/view `JOB_DETAILS_VIEW`
  - Past Employees — Interactive Grid on SQL query (Appendix A)
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 9 — Charts (`export/f101/readable/application/pages/p00009.yaml`)

- Mode: Normal; alias: CHARTS; title: `Charts`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (5): 
  - Breadcrumb — Breadcrumb
  - Percentage of Employees by Job Title — Chart
  - Average Salary by Job Title — Chart
  - Salary Range for Each Job — Chart
  - Minimum and Maximum Salary for Each Job Title — Chart
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 10 — Employee Drill Down (`export/f101/readable/application/pages/p00010.yaml`)

- Mode: Modal Dialog; alias: EMPLOYEE-DRILL-DOWN; title: `Employee Drill Down`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (1): 
  - Employee Drill Down — Interactive Report on table/view `EMPLOYEES` where `DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID) AND JOB_ID = NVL(:P10_JOB …`
- **Items** (2): 
  - `P10_DEPARTMENT_ID` — Hidden
  - `P10_JOB_ID` — Hidden
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 11 — Locations (`export/f101/readable/application/pages/p00011.yaml`)

- Mode: Normal, template Left Side Column; alias: LOCATIONS; title: `Locations`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (4): 
  - Breadcrumb — Breadcrumb
  - Locations — Map on SQL query (Appendix A)
  - Search — Faceted Search
  - Button Bar — Static Content
- **Items** (0): none
- **Buttons** (1): 
  - `RESET` "Reset" — Redirect to Page in this Application, target `f?p=&APP_ID.:11:&APP_SESSION.::&DEBUG.:RR,11::`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 13 — Department Form (`export/f101/readable/application/pages/p00013.yaml`)

- Mode: Modal Dialog; alias: DEPARTMENT-FORM; title: `Department Form`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Department Form — Form on table/view `DEPARTMENTS`
  - Buttons — Static Content
- **Items** (4): 
  - `P13_DEPARTMENT_ID` — Display Only, label "Department ID"
  - `P13_DEPARTMENT_NAME` — Text Field, label "Department Name", required, max 30
  - `P13_MANAGER_ID` — Select List, label "Manager", LOV MANAGERS
  - `P13_LOCATION_ID` — Select List, label "Location", LOV LOCATIONS
- **Buttons** (4): 
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `DELETE` "Delete" — Submit Page, SQL DELETE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P13_DEPARTMENT_ID`
  - `SAVE` "Apply Changes" — Submit Page, SQL UPDATE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P13_DEPARTMENT_ID`
  - `CREATE` "Create" — Submit Page, SQL INSERT action authz: **Must Not Be Public User** cond: type=`Item is NULL`, item=`P13_DEPARTMENT_ID`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (3): 
  - Initialize form Department Form — Form - Initialization; point Before Header, seq 10
  - Process form Department Form — Form - Automatic Row Processing (DML); point Processing, seq 10
  - Close Dialog — Close Dialog; point Processing, seq 50 cond: type=`Request is contained in Value`, value=`CREATE,SAVE,DELETE`
- **Dynamic actions** (1): 
  - Cancel Dialog — on Click (Button `CANCEL`) → Cancel Dialog
- **Branches** (0): none

#### f101 page 14 — Location Form (`export/f101/readable/application/pages/p00014.yaml`)

- Mode: Modal Dialog; alias: LOCATION-FORM; title: `Location Form`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Location Form — Form on table/view `LOCATIONS`
  - Buttons — Static Content
- **Items** (8): 
  - `P14_LOCATION_ID` — Display Only, label "Location ID"
  - `P14_STREET_ADDRESS` — Text Field, label "Street Address", max 40
  - `P14_POSTAL_CODE` — Text Field, label "Postal Code", max 12
  - `P14_CITY` — Text Field, label "City", required, max 30
  - `P14_STATE_PROVINCE` — Text Field, label "State Province", max 25
  - `P14_COUNTRY_ID` — Select List, label "Country", LOV COUNTRIES
  - `P14_LATITUDE` — Number Field, label "Latitude", max 255
  - `P14_LONGITUDE` — Number Field, label "Longitude", max 255
- **Buttons** (4): 
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `DELETE` "Delete" — Submit Page, SQL DELETE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P14_LOCATION_ID`
  - `SAVE` "Apply Changes" — Submit Page, SQL UPDATE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P14_LOCATION_ID`
  - `CREATE` "Create" — Submit Page, SQL INSERT action authz: **Must Not Be Public User** cond: type=`Item is NULL`, item=`P14_LOCATION_ID`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (3): 
  - Initialize form Location Form — Form - Initialization; point Before Header, seq 10
  - Process form Location Form — Form - Automatic Row Processing (DML); point Processing, seq 10
  - Close Dialog — Close Dialog; point Processing, seq 50 cond: type=`Request is contained in Value`, value=`CREATE,SAVE,DELETE`
- **Dynamic actions** (1): 
  - Cancel Dialog — on Click (Button `CANCEL`) → Cancel Dialog
- **Branches** (0): none

#### f101 page 15 — Requests (`export/f101/readable/application/pages/p00015.yaml`)

- Mode: Normal; alias: REQUESTS; title: `Requests`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Requests — Interactive Report on table/view `REQUESTS`
  - Breadcrumb — Breadcrumb
- **Items** (0): none
- **Buttons** (1): 
  - `CREATE` "Create" — Redirect to Page in this Application, target `f?p=&APP_ID.:16:&APP_SESSION.::&DEBUG.:16::` authz: **Must Not Be Public User**
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (1): 
  - Edit Report - Dialog Closed — on Dialog Closed (Region `Requests`) → Refresh
- **Branches** (0): none

#### f101 page 16 — Request Form (`export/f101/readable/application/pages/p00016.yaml`)

- Mode: Modal Dialog; alias: REQUEST-FORM; title: `Request Form`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Request Form — Form on table/view `REQUESTS`
  - Buttons — Static Content
- **Items** (8): 
  - `P16_REQUEST_ID` — Display Only, label "Request ID"
  - `P16_EMPLOYEE_ID` — Select List, label "Employee", required, LOV EMPLOYEES
  - `P16_START_DATE` — Date Picker, label "Start Date", required, max 255, mask `YYYY-MM-DD`
  - `P16_END_DATE` — Date Picker, label "End Date", required, max 255, mask `YYYY-MM-DD`
  - `P16_REASON` — Select List, label "Reason", required, static LOV `STATIC:Maternity Leave;Maternity Leave,Medical Appointment;Medical Appointment,Sick Leave;Sick Leave,Vacation;Vacation`
  - `P16_STATUS` — Display Only, label "Status", default `Draft`
  - `P16_CREATED` — Display Only, label "Created", mask `YYYY-MM-DD HH24:MI:SS`
  - `P16_UPDATED` — Display Only, label "Updated", mask `YYYY-MM-DD HH24:MI:SS`
- **Buttons** (6): 
  - `UPDATE-BEFORE-SUBMIT` "Submit Request" — Submit Page, SQL UPDATE action authz: **Must Not Be Public User** cond: type=`Expression`, pl/sql-expression=`:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`
  - `INSERT-BEFORE-SUBMIT` "Submit Request" — Submit Page, SQL INSERT action authz: **Must Not Be Public User** cond: type=`Expression`, pl/sql-expression=`:P16_REQUEST_ID IS NULL`
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `DELETE` "Delete" — Submit Page, SQL DELETE action authz: **Must Not Be Public User** cond: type=`Item is NOT NULL`, item=`P16_REQUEST_ID`
  - `UPDATE` "Save Only" — Submit Page, SQL UPDATE action authz: **Must Not Be Public User** cond: type=`Expression`, pl/sql-expression=`:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`
  - `INSERT` "Save Only" — Submit Page, SQL INSERT action authz: **Must Not Be Public User** cond: type=`Expression`, pl/sql-expression=`:P16_REQUEST_ID IS NULL`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (4): 
  - Initialize Form — Form - Initialization; point Before Header, seq 10
  - Process Form — Form - Automatic Row Processing (DML); point Processing, seq 20
  - Close Dialog — Close Dialog; point Processing, seq 40
  - Request Workflow — Workflow / Start; point Processing, seq 30 cond: type=`Expression`, pl/sql-expression=`:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`
- **Dynamic actions** (1): 
  - Cancel Dialog — on Click (Button `CANCEL`) → Cancel Dialog
- **Branches** (0): none

#### f101 page 17 — Calendar (`export/f101/readable/application/pages/p00017.yaml`)

- Mode: Normal; alias: CALENDAR; title: `Calendar`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Breadcrumb — Breadcrumb
  - Calendar — Calendar on SQL query (Appendix A)
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 18 — Workflows (`export/f101/readable/application/pages/p00018.yaml`)

- Mode: Normal; alias: WORKFLOWS; title: `Workflows`; page group: none; authentication: Page Requires Authentication; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (3): 
  - Breadcrumb — Breadcrumb
  - Initiated by Me - Smart Filters — Smart Filters; parent Breadcrumb
  - My Workflows  - Report — Content Row on SQL query (Appendix A)
- **Items** (2): 
  - `P18_WORKFLOW_ID` — Hidden
  - `P18_SORT_BY` — Select List, label "Sort By", static LOV `STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON`
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (1): 
  - Refresh - Initiated by Me - Report — on Dialog Closed or Canceled (Region `My Workflows - Report`) → Refresh, Refresh
- **Branches** (0): none

#### f101 page 19 — Workflow Form (`export/f101/readable/application/pages/p00019.yaml`)

- Mode: Modal Dialog (Drawer); alias: none; title: `Workflow Form`; page group: none; authentication: Page Requires Authentication; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (9): 
  - Subject — Content Row on SQL query (Appendix A)
  - Activities — Content Row on SQL query (Appendix A)
  - Activity Audit — Comments on SQL query (Appendix A); parent Activities
  - Variables — Content Row on SQL query (Appendix A)
  - Edit Variable — Static Content; parent Variables
  - Parameters — Content Row on SQL query (Appendix A)
  - History — Comments on SQL query (Appendix A)
  - Workflow Diagram — Workflow Diagram
  - Buttons — Static Content
- **Items** (6): 
  - `P19_WORKFLOW_ID` — Hidden
  - `P19_ACTIVITY_ID` — Hidden
  - `P19_VARIABLE_ID` — Hidden
  - `P19_VARIABLE_LABEL` — Display Only, label "Variable"
  - `P19_CURRENT_VALUE` — Hidden
  - `P19_NEW_VALUE` — Textarea, label "New Value", max 4000
- **Buttons** (8): 
  - `CANCEL_ACTIVITY_AUDIT` "Cancel" — Defined by Dynamic Action
  - `CANCEL_EDIT_VARIABLE` "Cancel" — Defined by Dynamic Action
  - `UPDATE_VARIABLE` "Apply Changes" — Submit Page
  - `CANCEL` "Cancel" — Defined by Dynamic Action
  - `SUSPEND` "Suspend" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_workflow.is_allowed ( p_instance_id => :P19_WORKFLOW_ID, p_operation => apex_workflow …`
  - `RESUME` "Resume" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_workflow.is_allowed ( p_instance_id => :P19_WORKFLOW_ID, p_operation => apex_workflow …`
  - `TERMINATE` "Terminate" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_workflow.is_allowed ( p_instance_id => :P19_WORKFLOW_ID, p_operation => apex_workflow …`
  - `RETRY` "Retry" — Submit Page cond: type=`Expression`, pl/sql-expression=`apex_workflow.is_allowed ( p_instance_id => :P19_WORKFLOW_ID, p_operation => apex_workflow …`
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (6): 
  - Update Variable — Execute Code; point Processing, seq 10 ; PL/SQL in Appendix A cond: when-button-pressed=`UPDATE_VARIABLE`
  - Suspend — Workflow / Suspend; point Processing, seq 20 cond: when-button-pressed=`SUSPEND`
  - Resume — Workflow / Resume; point Processing, seq 30 cond: when-button-pressed=`RESUME`
  - Terminate — Workflow / Terminate; point Processing, seq 40 cond: when-button-pressed=`TERMINATE`
  - Retry — Workflow / Retry; point Processing, seq 50 cond: when-button-pressed=`RETRY`
  - Close Dialog — Close Dialog; point Processing, seq 60 cond: type=`Request is NOT contained in Value`, value=`UPDATE_VARIABLE`
- **Dynamic actions** (6): 
  - Activity Audit — on Click (jQuery Selector `a.audit`) → Open Region, Set Value, Refresh
  - Cancel Activity Audit — on Click (Button `CANCEL_ACTIVITY_AUDIT`) → Close Region
  - Edit Variable — on Click (jQuery Selector `a.variable`) → Open Region, Disable, Set Value, Set Value, Set Value, Set Focus
  - Cancel Edit Variable — on Click (Button `CANCEL_EDIT_VARIABLE`) → Set Value, Close Region
  - Cancel Dialog — on Click (Button `CANCEL`) → Cancel Dialog
  - Disable/Enable Update Button — on Key Release (Item(s) `['P19_NEW_VALUE']`) → Enable, Disable
- **Branches** (0): none

#### f101 page 21 — Tasks (`export/f101/readable/application/pages/p00021.yaml`)

- Mode: Normal; alias: TASKS; title: `Tasks`; page group: none; authentication: Page Requires Authentication; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (3): 
  - Breadcrumb — Breadcrumb
  - My Tasks - Smart Filters — Smart Filters; parent Breadcrumb
  - My Tasks - Report — Cards on SQL query (Appendix A)
- **Items** (3): 
  - `P21_TASK_ID` — Hidden
  - `P21_SORT_BY` — Select List, label "Sort by", static LOV `STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON`
  - `P21_SHOW_EXPIRED` — Checkbox, label "Show expired tasks"
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (0): none
- **Dynamic actions** (6): 
  - Show Success Message — on Dialog Closed or Canceled (jQuery Selector `body`) → Execute JavaScript Code
  - Claim — on Click (jQuery Selector `a.claim`) → Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh
  - Approve — on Click (jQuery Selector `a.approve`) → Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh
  - Reject — on Click (jQuery Selector `a.reject`) → Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh
  - Refresh - My Tasks - Report — on Dialog Closed or Canceled (Region `My Tasks - Report`) → Refresh, Refresh
  - Refresh - My Tasks - Report — on Change (Item(s) `['P21_SHOW_EXPIRED']`) → Refresh, Refresh
- **Branches** (0): none

#### f101 page 22 — Quick Edit (`export/f101/readable/application/pages/p00022.yaml`)

- Mode: Normal; alias: QUICK-EDIT; title: `Quick Edit`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (2): 
  - Breadcrumb — Breadcrumb
  - Quick Edit — Interactive Grid on table/view `EMPLOYEES`
- **Items** (0): none
- **Buttons** (0): none
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (1): 
  - Quick Edit - Save Interactive Grid Data — Interactive Grid - Automatic Row Processing (DML); point Processing, seq 10 cond: execution-scope=`For Created and Modified Rows`
- **Dynamic actions** (0): none
- **Branches** (0): none

#### f101 page 9999 — Login Page (`export/f101/readable/application/pages/p09999.yaml`)

- Mode: Normal, template Login; alias: LOGIN; title: `HR APP - Log In`; page group: none; authentication: Page Is Public; page authorization scheme: none; page-level JavaScript/CSS: none.
- **Regions** (1): 
  - HR APP — Static Content
- **Items** (3): 
  - `P9999_USERNAME` — Text Field, label "Username", max 100
  - `P9999_PASSWORD` — Password, label "Password", max 100
  - `P9999_REMEMBER` — Checkbox, label "Remember username" cond: type=`Expression`, pl/sql-expression=`apex_authentication.persistent_cookies_enabled`
- **Buttons** (1): 
  - `LOGIN` "Sign In" — Submit Page
- **Validations** (0): none
- **Computations** (0): none
- **Processes** (4): 
  - Login — Invoke API / PL/SQL Package; point Processing, seq 20
  - Set Username Cookie — Invoke API / PL/SQL Package; point Processing, seq 10
  - Get Username Cookie — Execute Code; point Before Header, seq 10 ; PL/SQL in Appendix A
  - Clear Page(s) Cache — Clear Session State / Clear all Items on the Current Page; point Processing, seq 30
- **Dynamic actions** (0): none
- **Branches** (0): none

## 14. Detailed shared-component inventory

Covers the application definition, the workflow and task definition (all attributes), authentication schemes, ACL roles, authorization schemes, LOVs, lists (navigation menu and navigation bar), breadcrumbs, build options, plugins, static files, page groups and supporting objects. [V] = read in the export, [I] = inference.
### Application definition (`f101.yaml` / `f102.yaml`)

| Attribute | f101 | f102 |
|---|---|---|
| id | 101 | 102 |
| name | HR APP | HR APP |
| alias (YAML) | `HR-APP` | `HR-APP102` |
| alias (install script `p_alias` default) | `HR-APP` (`f101.sql:90`) | `HR-APP101` (`f102.sql:90`) — disagrees with `f102.yaml` |
| version | Release 1.0 | same |
| APEX release (`.sql` header) | 24.1.7 | 24.1.0 |
| compatibility mode | 21.2 to 24.1 | same |
| parsing schema | HR | same |
| availability | Available with Developer Toolbar; Run and Build Application | same |
| current authentication scheme | Oracle APEX Accounts (# 6719389803641859) | same |
| public user | APEX_PUBLIC_USER | same |
| authorization: source for role/group schemes | Access Control User Role Assignments | same |
| rejoin sessions | Enabled for All Sessions (`p_rejoin_existing_sessions=>'Y'`) | Disabled (`'N'`) |
| session state protection | enabled | same |
| deep linking / browser cache / embed in frames / referrer policy / HTML escaping | Enabled / Disabled / Deny / strict-origin / Extended | same |
| friendly URLs, feedback, logging, debugging | true, true, true, false | same |
| error display default | Inline with Field and in Notification | same |
| language | English (en), LTR, derived from Application Primary Language | same |
| format masks | date `DS`, timestamp `DS`, timestamp-tz `DS` (Oracle "date short", NLS dependent) | same |
| automatic time zone / CSV encoding | false / true | same |
| logo | Text `HR APP` | same |
| PWA | enabled, installable, Fullscreen, orientation Any, push disabled | same |
| home URL | `f?p=&APP_ID.:1:&APP_SESSION.::&DEBUG.:::` (page 1 Home) | same |
| login URL | `f?p=&APP_ID.:LOGIN:&APP_SESSION.::&DEBUG.:::` | same |
| navigation menu | list "Navigation Menu" (# 6720140776641864), template Side Navigation Menu, position Side, options `js-navCollapsed--hidden`, `t-TreeNav--styleA` | same |
| navigation bar | list "Navigation Bar" (# 7009590931642284), template Navigation Bar | same |
| theme / global page | Universal Theme 42 / page 0 | same |
| substitution | `APP_NAME` = `HR APP` (id 14291308611129797) | same value (id 8254011293271161) |
| report printing | Native Printing | same |
| "Built with APEX" footer / auto-dismiss success messages | true / false | same |
| Supporting objects (`.sql` header) | Included | Excluded |
| Counts in `.sql` header | Pages 22, Items 91, Processes 41, Regions 83, breadcrumb entries 13, Authentication 3 | Pages 19, Items 89, Processes 40, Regions 75, breadcrumb entries 11, Authentication 2 |

Component settings (identical in both apps, all subscription version 33915365): `NATIVE_DISPLAY_SELECTOR`, `NATIVE_OPEN_AI_ASSISTANT`, `NATIVE_DATE_PICKER_APEX` (`MONTH-PICKER:YEAR-PICKER:TODAY-BUTTON`, `VISIBLE`, `15`, `FOCUS`), `NATIVE_GEOCODED_ADDRESS`, `NATIVE_MAP_REGION`, `NATIVE_ADFBC`, `NATIVE_GEOCODING`, `NATIVE_SINGLE_CHECKBOX` (Y/N), `NATIVE_IR`, `NATIVE_SELECT_MANY` (`separated`), `NATIVE_COLOR_PICKER`, `NATIVE_STAR_RATING`, `NATIVE_YES_NO` (Y/N, `SWITCH_CB`). These are APEX defaults with no business logic.

### Workflow: "Request Workflow" (`shared_components/workflows.yaml`)

One workflow per app. id 439075702069489, static id `request-workflow`, title `&REQUEST_SUBJECT.`.

#### Explicit answers

| Question | Answer |
|---|---|
| Parallel approvals? | **No.** One "Human Task - Create" activity, strictly sequential graph; no parallel/split/join activities. Several potential owners exist, but it is a single task: one of them claims/completes it (first to act decides). |
| Escalations? | **No.** No escalation activities, no task-definition actions (0 `create_task_def_action` calls in either `.sql`). |
| Deadlines? | **No.** Every activity and the task definition have `deadline: due-on-type: None`. |
| Timers / wait activities? | **No.** No Wait activity, no timeout connections. |
| Task expiry? | **No.** `p_expiration_policy=>'NONE'` (`f101.sql:165`, `f102.sql:165`); `p_max_renewal_count=>3` is present but has no effect without an expiration policy [I]. |
| Notifications / e-mail? | **None** defined in the workflow or task definition. |

#### Workflow parameters (inputs, both apps)

| Static id | Label | Type | Required | Direction |
|---|---|---|---|---|
| `REQUEST_SUBJECT` | Request Subject | VARCHAR2 | yes | IN |
| `REQUEST_ID` | Request ID | NUMBER | yes | IN |

#### Versions

| App | Version | State | Version id |
|---|---|---|---|
| f101 | Version 1.4 | In Development | 28712704360603 |
| f101 | Version 1.3 | **Active** | 99747863747421 |
| f102 | Version 1.2 | In Development | 1037366206986521 |
| f102 | Version 1.1 | **Active** | 8256093922084322 |

- f101 v1.4 and f101 v1.3 are identical apart from ids.
- f102 v1.2 is identical to f101 v1.4/v1.3 apart from ids.
- f102 v1.1 differs in two places (switch SQL and task subject), see "f102 Version 1.1" below.

Each version has one variable and two participants:

| Kind | Name / static id | Type | Value |
|---|---|---|---|
| Variable | `TASK_OUTCOME` (label "Task Outcome") | VARCHAR2 | initial value Null |
| Participant | `HR_ADMIN` | Workflow Administrator, identity type USER | static `HR_ADMIN` |
| Participant | `ALICE` | Workflow Owner, identity type USER | static `ALICE` |

#### Activities (f101 v1.3 Active; same in f101 v1.4 and f102 v1.2)

| Seq | Name | Static id | Type | Details | Outgoing connections |
|---|---|---|---|---|---|
| 10 | Start | `start` | Workflow Start | — | "Start" (Normal) → Request Submitted |
| 20 | Request Submitted | `request_submitted` | Execute Code (PL/SQL, local DB) | sets status `Submitted` | "Evaluate days" (Normal) → More than 1 day ? |
| 30 | More than 1 day ? | `more_than_one_day` | Switch, True False Check, condition "Rows Returned" | SQL below | "TRUE" (when True) → Request Under Review; "FALSE" (when False) → Request Approved |
| 40 | Request Under Review | `request_under_reivew` (typo is in the export) | Execute Code | sets status `Under Review` | "Manual Approval" (Normal) → Manual Approval |
| 50 | Manual Approval | `manual_approval` | Human Task - Create | task definition Request Approval (# 8017786483299752); subject `&REQUEST_SUBJECT.`; initiator-can-complete Yes; details PK item `REQUEST_ID`; outcome variable `TASK_OUTCOME` | "Manual Approval" (Normal) → Approved ? |
| 60 | Approved ? | `approved` | Switch, Check Workflow Variable, compare `TASK_OUTCOME` | — | "APPROVED" (Is Equal To `APPROVED`) → Request Approved; "REJECTED" (Is Not Equal To `APPROVED`) → Request Rejected |
| 70 | Request Approved | `request_approved` | Execute Code | sets status `Approved` | "Request Approved" (Normal) → End |
| 80 | Request Rejected | `request_rejected` | Execute Code | sets status `Rejected` | "Request Rejected" (Normal) → End |
| 90 | End | `end` | Workflow End | end-state Completed | — |

Flow:

```
Start -> Request Submitted -> More than 1 day ?
   FALSE -> Request Approved -> End                      (auto-approval, no human task)
   TRUE  -> Request Under Review -> Manual Approval (human task) -> Approved ?
              = APPROVED  -> Request Approved -> End
              != APPROVED -> Request Rejected -> End
```

Status values written to `requests.status`: `Submitted`, `Under Review`, `Approved`, `Rejected` (exact case).

#### Embedded code (verbatim, `export/f101/readable/application/shared_components/workflows.yaml`, v1.3 lines 495-498, 531-539, 583-585, 622-633, 748-750, 782-784)

Request Submitted:
```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

More than 1 day ? (f101 v1.3, f101 v1.4, f102 v1.2):
```sql
SELECT
    NULL
FROM
    requests
WHERE
    request_id = :request_id
HAVING
    SUM(trunc(end_date) - trunc(start_date) + 1) > 1
```

Request Under Review:
```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

Manual Approval, additional-data query (its columns feed `&EMPLOYEE.`, `&REASON.`, `&START_DATE.`, `&END_DATE.`):
```sql
SELECT
    e.first_name
    || ' '
    || e.last_name AS employee,
    r.reason,
    r.start_date,
    r.end_date
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    request_id = :REQUEST_ID;
```

Request Approved:
```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

Request Rejected:
```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```

Human-task parameters passed by Manual Approval (all "Static Value"):

| Task parameter | Value |
|---|---|
| 1. Employee (`EMPLOYEE`) | `&EMPLOYEE.` |
| 2. Reason (`REASON`) | `&REASON.` |
| 3. Start Date (`START_DATE`) | `&START_DATE.` |
| 4. End Date (`END_DATE`) | `&END_DATE.` |

Semantics of the f101 switch:
- Inclusive day count = `trunc(end_date) - trunc(start_date) + 1`. Count > 1 → manual approval. Count ≤ 1 (start and end on the same calendar day, or end before start) → **auto-approved** with no human task. Time of day is ignored (`trunc`). [V]
- If the request row is missing or either date is NULL, `SUM` is NULL, no row is returned, and the request is auto-approved. [I]
- Days are calendar days; weekends/holidays are not excluded. [V]

#### f102 Version 1.1 (Active in f102) — differences

`export/f102/readable/application/shared_components/workflows.yaml` lines 529-537:
```sql
SELECT
    trunc(end_date) - trunc(start_date) as days
FROM
    requests
WHERE
        request_id = :request_id
    AND trunc(end_date) - trunc(start_date) > 1;
```

| Item | f101 v1.3 (Active) | f102 v1.1 (Active) |
|---|---|---|
| Switch SQL | inclusive days (`end - start + 1`) > 1 | plain difference (`end - start`) > 1, trailing `;` |
| Request of 1 calendar day (start = end) | auto-approved | auto-approved |
| Request spanning 2 calendar days (end = start + 1) | **manual approval** | **auto-approved** |
| Request spanning 3+ calendar days | manual approval | manual approval |
| Connection order in YAML | FALSE then TRUE | TRUE then FALSE (same targets) |
| Human task subject | `&REQUEST_SUBJECT.` | `Request from &EMPLOYEE.` |

Everything else (activities, PL/SQL, variables, participants, parameters) is the same.

#### How the workflow is started (cross-reference, `pages/p00016.yaml`, identical in f101 and f102)

Page 16 "Request Form" has process "Request Workflow" (type Workflow, Start, sequence 30, point Processing), server-side condition:
```sql
:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')
```
Parameter `Request ID` = item `P16_REQUEST_ID`. Parameter `Request Subject` = SQL (return single value):
```sql
SELECT
    '['
    || to_char(r.request_id)
    || '] '
    || r.reason
    || ' requested by '
    || e.first_name
    || ' '
    || e.last_name AS subject
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    r.request_id = :P16_REQUEST_ID
```
Other pages using workflow/task APIs (section 13): p7 Task Details (`apex_approval.*`, 14 "Human Task - Manage" processes), p18 Workflows (`apex_workflow.get_workflows(p_context => 'ADMIN_WORKFLOWS')`), p19 Workflow Form (`apex_workflow.is_allowed`, suspend/resume/terminate/retry, `update_variables`), p21 Tasks (`apex_approval.get_tasks(p_context => 'MY_TASKS')`, `claim_task`, `approve_task`, `reject_task`).

### Task definition: "Request Approval" (`shared_components/task_definitions.yaml`)

| Attribute | Value |
|---|---|
| id / static id | 8017786483299752 / `REQUEST_APPROVAL` |
| subject | `Request Approval` (overridden by the workflow activity subject) |
| task type | Approval Task (`p_task_type=>'APPROVAL'`) |
| initiator can complete | **N** in the task definition (`p_initiator_can_complete=>false`); the workflow activity sets **Yes** (`p_attribute_10=>'Y'`) |
| priority | 3-Medium |
| details page | page 7 "Task Details": `f?p=&APP_ID.:7:&SESSION.::&DEBUG.:RP,7:P7_TASK_ID:&TASK_ID.` (clear cache `RP,7`, sets `P7_TASK_ID`) |
| deadline | due-on-type None |
| expiration | policy NONE; max renewal count 3 (`.sql` only) |
| actions source | table `HR.REQUESTS`, primary key column `REQUEST_ID` |
| actions / PL/SQL | **None defined** (no task-definition actions in YAML or `.sql`) |
| outcomes | Not listed in the export. An APEX Approval Task yields `APPROVED` or `REJECTED` [I]; the workflow compares against the literal `APPROVED`. |

Parameters (all String/VARCHAR2, required, shown on task details, not updatable):

| Static id | Label |
|---|---|
| `EMPLOYEE` | 1. Employee |
| `REASON` | 2. Reason |
| `START_DATE` | 3. Start Date |
| `END_DATE` | 4. End Date |

Participants (identity type USER, static values):

| Participant type | f101 | f102 |
|---|---|---|
| Potential Owner | `HR_DEV`, `HR_ADMIN`, `ALICE` | `HR_ADMIN`, `ALICE` |
| Business Administrator | `HR_DEV`, `HR_ADMIN`, `ALICE` | `HR_ADMIN`, `ALICE` |

The approver set is a hard-coded list of APEX usernames. It is not derived from the requester's manager (`employees.manager_id`) or from ACL roles.

### Security

#### Authentication schemes (`shared_components/authentications.yaml`)

| Scheme | id | Type | Settings | f101 | f102 |
|---|---|---|---|---|---|
| No Authentication | 668436914673090 | No Authentication (`NATIVE_DAD`) | username `nobody`; switch-in-session false | present, not current | **absent** |
| Oracle APEX Accounts | 6719389803641859 | Oracle APEX Accounts | session not valid → Login Page; switch-in-session false | **current** | **current** |
| JWT | 7052561043697581 | Custom | sentry function `validate_token`; legacy attributes false; session not valid → Login Page; switch-in-session **true** | present, not current | present, not current |

- All three have RAS disabled and `p_use_secure_cookie_yn=>'N'`.
- `validate_token` is referenced once per `.sql` and never defined; its body is not in the repository.
- Users are APEX workspace accounts; no user table exists in the export.

#### ACL roles (`shared_components/acl_roles.yaml`, identical in both apps)

| Role | Static id | id |
|---|---|---|
| Admin Role | `ADMIN_ROLE` | 7053189350720858 |
| User Role | `USER_ROLE` | 7053283248721440 |

User-to-role assignments are not part of the export (they live in the APEX instance).

#### Authorization schemes (`shared_components/authorizations.yaml`, identical in both apps)

| Scheme | id | Type | Roles | Evaluation |
|---|---|---|---|---|
| Admin Auth Scheme | 7053737228729021 | Is In Role or Group, Application Role (any, `p_attribute_02=>'A'`) | `Admin Role` | Once per Session |
| User Auth Scheme | 7053970736733005 | Is In Role or Group, Application Role (any) | `Admin Role,User Role` | Once per Session |

Where they are used:

| Scheme | Usage found |
|---|---|
| Admin Auth Scheme | Only on two Navigation Menu entries: "Workflows" (page 18) and "Tasks" (page 21) — `f101.sql:965,976`, same in f102. Not applied to any page, region, button or process. |
| User Auth Scheme | **Not used anywhere** in either app. |
| Built-in `Must Not Be Public User` | f101 only: 19 references (p2: 1, p3: 3, p13: 3, p14: 3, p15: 1, p16: 5, p22: 3 for the grid operations add, update, delete). f102: none. |

Page-level authentication (cross-reference from `pages/*.yaml`):

| Page | Name | Alias | Mode | f101 | f102 |
|---|---|---|---|---|---|
| 0 | Global Page | — | — | — | — |
| 1 | Home | HOME | Normal | Public | Requires Authentication |
| 2 | Employees | EMPLOYEES | Normal | Public | Requires Authentication |
| 3 | Employee Form | EMPLOYEE-FORM | Modal Dialog | Requires Authentication | Requires Authentication |
| 4 | Employee Hierarchy | EMPLOYEE-HIERARCHY | Normal | Public | Requires Authentication |
| 5 | Employee Details | EMPLOYEE-DETAILS | Normal | Public | Requires Authentication |
| 6 | Departments | DEPARTMENTS | Normal | Public | Requires Authentication |
| 7 | Task Details | — | Modal Dialog | Requires Authentication | Requires Authentication |
| 8 | Job Titles | JOB-TITLES | Normal | Public | Requires Authentication |
| 9 | Charts | CHARTS | Normal | Public | page absent |
| 10 | Employee Drill Down | EMPLOYEE-DRILL-DOWN | Modal Dialog | Public | page absent |
| 11 | Locations | LOCATIONS | Normal | Public | Requires Authentication |
| 13 | Department Form | DEPARTMENT-FORM | Modal Dialog | Public | Requires Authentication |
| 14 | Location Form | LOCATION-FORM | Modal Dialog | Public | Requires Authentication |
| 15 | Requests | REQUESTS | Normal | Public | Requires Authentication |
| 16 | Request Form | REQUEST-FORM | Modal Dialog | Public | Requires Authentication |
| 17 | Calendar | CALENDAR | Normal | Public | Requires Authentication |
| 18 | Workflows | WORKFLOWS | Normal | Requires Authentication | Requires Authentication |
| 19 | Workflow Form | — | Modal Dialog | Requires Authentication | Requires Authentication |
| 21 | Tasks | TASKS | Normal | Requires Authentication | Requires Authentication |
| 22 | Quick Edit | QUICK-EDIT | Normal | Public | page absent |
| 9999 | Login Page | LOGIN | Normal | Public | Public |

No page has a page-level authorization scheme and no page is assigned to a page group in either app. Full per-page detail (regions, items, buttons, validations, computations, processes, dynamic actions, branches) is in section 13.

Consequences in the legacy app [I]:
- f101 is a public read-only demo: 16 pages are public; write buttons are hidden from the public user via `Must Not Be Public User`.
- Pages 18 and 21 are only hidden in the menu for non-admins; any authenticated user can open them by URL. Data shown there is still limited by APEX itself (`ADMIN_WORKFLOWS` returns workflows the user administers; `MY_TASKS` returns tasks the user owns or may own).

### Lists of values (`shared_components/lovs.yaml`)

| LOV | Type | Return / Display | Default sort | f101 vs f102 |
|---|---|---|---|---|
| MANAGERS | SQL | `EMPLOYEE_ID` / `FIRST_AND_LAST_NAME` | display, asc nulls last | same |
| LOCATIONS | SQL | `RETURN_VALUE` / `DISPLAY_VALUE` | display, asc nulls last | same |
| COUNTRIES | Table `COUNTRIES` | `COUNTRY_ID` / `COUNTRY_NAME` | name, asc nulls last | same |
| EMPLOYEES | SQL | `ID` / `NAME` | f101: `NAME`; f102: `ID` | **differs** |
| JOBS | Table `JOBS` | `JOB_ID` / `JOB_TITLE` | title, asc nulls last | same |
| DEPARTMENTS | Table `DEPARTMENTS` | `DEPARTMENT_ID` / `DEPARTMENT_NAME` | name, asc nulls last | same |
| UNIFIED_TASK_LIST.LOV.PRIORITY | SQL (`apex_approval.get_lov_priority`) | `VAL` / `DISP` | query order | same |
| UNIFIED_TASK_LIST.LOV.TYPE | SQL (`apex_approval.get_lov_type`) | `VAL` / `DISP` | query order | same |
| UNIFIED_TASK_LIST.LOV.STATE | SQL (`apex_approval.get_lov_state`) | `VAL` / `DISP` | query order | same |
| WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | SQL (`apex_workflow.get_lov_workflow_state`) | `VAL` / `DISP` | query order | same |
| WORKFLOW_CONSOLE.LOV.INITIATED | Static | see below | sequence | same |
| UNIFIED_TASK_LIST.LOV.INITIATED | Static | see below | sequence | same |
| UNIFIED_TASK_LIST.LOV.DUE | Static | see below | sequence | same |

MANAGERS:
```sql
SELECT
    employee_id,
    first_name || ' ' || last_name as first_and_last_name
FROM
    employees
;
```

LOCATIONS:
```sql
select 
       l.street_address
       || nvl2(l.postal_code, ', ' || l.postal_code, null)
       || ', ' || l.city
       || nvl2(l.state_province, ', ' || l.state_province, null)
       || ', ' || l.country_id
       as display_value,
       l.location_id as return_value
from locations l;
```

EMPLOYEES, f101 (default sort `NAME`):
```sql
SELECT
    employee_id as id,
    first_name || ' ' || last_name as name
FROM
    employees
```

EMPLOYEES, f102 (default sort `ID`):
```sql
SELECT
    employee_id as id,
    employee_id || ' - ' || first_name || ' ' || last_name as name
FROM
    employees
;
```

APEX-API LOVs (same shape for each function named in the table):
```sql
select disp,
       val
  from table ( apex_approval.get_lov_priority )
 order by insert_order
```
The values these functions return are not in the export.

Static LOVs (display → return; return is `from|to` in hours):

| LOV | Entries |
|---|---|
| WORKFLOW_CONSOLE.LOV.INITIATED and UNIFIED_TASK_LIST.LOV.INITIATED | Last hour → `\|1`; Last 24 hours → `1\|24`; Last 7 days → `24\|168`; Last 30 days → `168\|720`; Older than 30 days → `720\|` |
| UNIFIED_TASK_LIST.LOV.DUE | Overdue → `\|0`; Next hour → `0\|1`; Next 24 hours → `1\|24`; Next 7 days → `24\|168`; Next 30 days → `168\|720`; More than 30 days → `720\|` |

### Navigation lists (`shared_components/lists.yaml`)

#### Navigation Menu (id 6720140776641864, static entries)

| Seq | Label | Parent | Icon | Target page | Current for pages | Authorization | f102 |
|---|---|---|---|---|---|---|---|
| 10 | Home | — | fa-home | 1 | target page | — | same |
| 20 | Employees | — | fa-users | 2 | 2, 3 | — | same |
| 30 | Hierarchy | Employees | fa-tree-org | 4 | 4 | — | same |
| 120 | Quick Edit | Employees | fa-user-wrench | 22 | 22 | — | **absent** |
| 40 | Departments | — | fa-building-o | 6 | 6 | — | same |
| 70 | Locations | Departments | fa-map-marker-o | 11 | 11 | — | same |
| 50 | Job Titles | — | fa-suitcase | 8 | 8 | — | same |
| 110 | Charts | Job Titles | fa-combo-chart | 9 | 9 | — | **absent** |
| 80 | Requests | — | fa-clipboard-list | 15 | 15, 16 | — | same |
| 90 | Calendar | Requests | fa-calendar-user | 17 | 17 | — | same |
| 95 | Tasks | Requests | fa-tasks | 21 | 21 | Admin Auth Scheme | same |
| 100 | Workflows | Requests | fa-workflow | 18 | 18 | Admin Auth Scheme | same |

Page 10 (Employee Drill Down, modal) has no menu or breadcrumb entry.

#### Navigation Bar (id 7009590931642284, identical in both apps)

| Seq | Label | Parent | Icon | Target | Condition |
|---|---|---|---|---|---|
| 1 | Install App | — | fa-cloud-download | `#action$a-pwa-install` (attr `a-pwaInstall`) | — |
| 10 | `&APP_USER.` | — | fa-user | `#` (attr `has-username`) | — |
| 20 | `---` | `&APP_USER.` | — | `separator` | User is Authenticated (not public) |
| 30 | Sign Out | `&APP_USER.` | fa-sign-out | `&LOGOUT_URL.` | User is Authenticated (not public) |

### Breadcrumb (`shared_components/breadcrumbs.yaml`, one breadcrumb "Breadcrumb", id 6719602858641861)

| Entry | Page | Parent | f102 |
|---|---|---|---|
| Home | 1 | — | same |
| Employees | 2 | — | same |
| Hierarchy | 4 | Employees | same |
| `&P5_FIRST_NAME. &P5_LAST_NAME.` | 5 | — | same |
| Quick Edit | 22 | Employees | **absent** |
| Departments | 6 | — | same |
| Locations | 11 | Departments | same |
| Job Titles | 8 | — | same |
| Charts | 9 | Job Titles | **absent** |
| Requests | 15 | — | same |
| Calendar | 17 | Requests | same |
| Tasks | 21 | Requests | same |
| Workflows | 18 | Requests | same |

All entries have sequence 10. No entry's parent is Home, and page 5 has no parent.

### Other shared components

| Component | Content | f101 vs f102 |
|---|---|---|
| `build_options.yaml` | One build option "Commented Out", status Exclude. No component references it (`p_required_patch`/`p_build_option_id` absent in both `.sql`). | identical |
| `plugins.yaml` (4951 lines) | Seven Universal Theme template-component plugins: Avatar (`THEME_42$AVATAR`), Badge, Button, Comments, Content Row, Media List, Timeline. HTML templates only; no PL/SQL or business logic. | identical |
| `app_static_files.yaml` | Five PWA icons: `icons/app-icon-32.png`, `-192.png`, `-512.png`, `-256-rounded.png`, `-144-rounded.png` (image/png). | identical |
| `page_groups.yaml` | One group "Administration" (id 7013454995642312). No page is assigned to it. | identical |
| `supporting_objects/` | `substitutions.yaml`: `APP_NAME`, prompt-substitution false. `supporting_objects.yaml`: empty definition (id 48062900409124). `f101.sql` has only an empty `create_install`; **no install scripts, no DDL, no seed data**. | folder **absent** in f102 (supporting objects "Excluded") |
| `theme_42/` | 12 YAML files of Universal Theme 42 templates (page, region, button, list, breadcrumb, field, classic report, popup LOV, legacy calendar, global template options). Presentation only; the React frontend does not need to reproduce them beyond the general layout (side navigation tree, top navigation bar, breadcrumb, modal dialogs). | not diffed in detail |


## Appendix A. Embedded SQL, PL/SQL, JavaScript and HTML templates of f101 (verbatim)

Extracted mechanically from the readable YAML of f101 (146 snippets): every property whose key contains `sql`, `javascript`, `code`, `clause`, `expression`, `html`, `jquery-selector`, plus multi-line template text, for all pages and for `workflows.yaml`, `task_definitions.yaml`, `lovs.yaml`, `lists.yaml`, `authentications.yaml`, `authorizations.yaml`, `breadcrumbs.yaml`. Each snippet gives its component path, file and line range. The same code is embedded as `wwv_flow_string.join(...)` literals in `export/f101/f101.sql`. `plugins.yaml` and `theme_42/` hold only Universal Theme HTML templates and are not reproduced.

### A · `export/f101/readable/application/pages/p00001.yaml`

**A1. regions > Employees Distribution by Department > attributes > series > Employee Distribution > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 129-140

```sql
SELECT
    d.department_name,
    d.department_id,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN departments d ON e.department_id = d.department_id
GROUP BY
    d.department_name,
    d.department_id
```

**A2. regions > Salary Growth Over the Years by Department > attributes > series > Shipping > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 250-298

```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 50 -- Shipping
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```

**A3. regions > Salary Growth Over the Years by Department > attributes > series > Sales > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 328-376

```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 80 -- Sales
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```

**A4. regions > Salary Growth Over the Years by Department > attributes > series > IT > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 406-454

```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 60 -- IT
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```

**A5. regions > Salary Growth Over the Years by Department > attributes > series > Purchasing > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 484-532

```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 30 -- Purchasing
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```

**A6. regions > Salary Growth Over the Years by Department > attributes > series > Finance > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 562-610

```sql
SELECT
    x.year,
    x.department_name,
    h.sum_salary,
    SUM(NVL(h.sum_salary,0))
    OVER(
        ORDER BY
            TO_NUMBER(x.year)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary
FROM
    (
        SELECT
            y.year,
            d.department_id,
            d.department_name
        FROM
                 (
                SELECT
                    to_char(add_months(trunc(sysdate, 'YEAR'),
                                       - 12 * level + 1),
                            'YYYY') AS year
                FROM
                    dual
                CONNECT BY
                    level <= 10
            ) y
            CROSS JOIN departments d
    ) x
    LEFT JOIN (
        SELECT
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date)) AS year,
            SUM(e.salary)                           AS sum_salary
        FROM
            employees e
        GROUP BY
            e.department_id,
            to_char(EXTRACT(YEAR FROM e.hire_date))
    ) h ON x.year = h.year
           AND x.department_id = h.department_id
WHERE
    x.department_id = 100 -- Finance
ORDER BY
    x.year ASC,
    x.department_name ASC,
    h.sum_salary
```

**A7. regions > Employees Distribution by Job Title > attributes > series > Employee Distribution > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 766-779

```sql
SELECT
    j.job_title,
    j.job_id,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN jobs j ON e.job_id = j.job_id
GROUP BY
    j.job_title,
    j.job_id
ORDER BY
    3 ASC
```

**A8. regions > KPI Cards > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 806-846

```sql
SELECT
    'Total Employees' AS title,
    to_char(count(*)) AS value,
    'fa fa-users'     AS icon,
    NULL              AS link
FROM
    employees
UNION ALL
SELECT
    'Departments',
    to_char(COUNT(DISTINCT department_id)),
    'fa fa-building-o',
    NULL
FROM
    employees
UNION ALL
SELECT
    'Average Salary',
    to_char(
        round(
            avg(salary),
            0
        ),
        'FML999G999G999G990'
    ),
    'fa fa-money-bag',
    NULL
FROM
    employees
UNION ALL
SELECT
    'New Hires This Year',
    to_char(count(*)),
    'fa fa-briefcase',
    NULL
FROM
    employees
WHERE
    EXTRACT(YEAR FROM hire_date) = EXTRACT(YEAR FROM sysdate)
```

**A9. regions > Salary Distribution by Department > attributes > series > Salary Distribution > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 999-1015

```sql
select
    d.department_name,
    min(e.salary)           as min_salary,
    max(e.salary)           as max_salary,
    round(median(e.salary)) as median_salary,
    round(avg(e.salary))    as average_salary
from employees e
     join departments d 
       on d.department_id = e.department_id
group by
    d.department_name
having 
    count(employee_id) > 2
order by
    d.department_name asc
```

**A10. regions > Employees by Hire Date > attributes > series > Employee > source > sql-query** — `export/f101/readable/application/pages/p00001.yaml` lines 1163-1175

```sql
select
    extract(year from e.hire_date) as year,
    count(distinct e.employee_id)  as total_employees
from
    employees e
group by
    extract(year from e.hire_date)
having
    extract(year from e.hire_date) >= 2014
order by
    year asc;
```


### A · `export/f101/readable/application/pages/p00002.yaml`

**A11. regions > Employees > source > sql-query** — `export/f101/readable/application/pages/p00002.yaml` lines 50-69

```sql
select
    employee_id,
    first_name,
    last_name,
    hire_date,
    department_id,
    job_id,
    salary,
    commission_pct,
    manager_id,
    email,
    phone_number,
    null as edit,
    null as details
from
    employees
order by
    employee_id asc
```


### A · `export/f101/readable/application/pages/p00004.yaml`

**A12. regions > Hierarchy > source > sql-query** — `export/f101/readable/application/pages/p00004.yaml` lines 93-108

```sql
select case when connect_by_isleaf = 1 then 0
            when level = 1             then 1
            else                           -1
       end as status, 
       level, 
       "EMPLOYEE_NAME" as title, 
       'fa fa-user' as icon, 
       "EMPLOYEE_ID" as value, 
       job_title as tooltip, 
       null as link 
from "#OWNER#"."EMP_HIERARCHY_VIEW"
start with "MANAGER_ID" is null
connect by prior "EMPLOYEE_ID" = "MANAGER_ID"
order siblings by "EMPLOYEE_NAME"
```


### A · `export/f101/readable/application/pages/p00005.yaml`

**A13. regions > Details > source > where-clause** — `export/f101/readable/application/pages/p00005.yaml` lines 93-93

```sql
employee_id = :P5_EMPLOYEE_ID
```

**A14. regions > Job History > source > sql-query** — `export/f101/readable/application/pages/p00005.yaml` lines 616-631

```sql
SELECT
    j.job_title,
    d.department_name,
    h.start_date,
    h.end_date,
    round(months_between(h.end_date, h.start_date) / 12,
          1) AS years
FROM
         job_history h
    JOIN departments d ON d.department_id = h.department_id
    JOIN jobs        j ON j.job_id = h.job_id
WHERE
    h.employee_id = :p5_employee_id
ORDER BY
    h.start_date DESC
```

**A15. regions > Department > source > sql-query** — `export/f101/readable/application/pages/p00005.yaml` lines 885-903

```sql
SELECT
    d.department_id,
    d.department_name,
    d.manager_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    c.country_name,
    r.region_name
FROM
         employees e
    JOIN departments d ON d.department_id = e.department_id
    JOIN locations   l ON l.location_id = d.location_id
    JOIN countries   c ON c.country_id = l.country_id
    JOIN regions     r ON r.region_id = c.region_id
WHERE
    e.employee_id = :P5_EMPLOYEE_ID;
```

**A16. regions > Hierarchy > source > sql-query** — `export/f101/readable/application/pages/p00005.yaml` lines 1277-1308

```sql
SELECT
    x.employee_id,
    x.employee_name || ' (' || x.job_title || ')' as employee_name,
    x.manager_id,
    x.job_title,
    x.icon,
    ROW_NUMBER()
    OVER(
        ORDER BY
            x.hierarchy_level DESC
    ) AS hierarchy_level
FROM
    (
        SELECT
            e.first_name
            || ' '
            || e.last_name AS employee_name,
            e.employee_id,
            e.manager_id,
            j.job_title,
            level          AS hierarchy_level,
            'fa fa-user'   AS icon
        FROM
                 employees e
            JOIN jobs j ON e.job_id = j.job_id
        START WITH
            e.employee_id = :P5_EMPLOYEE_ID
        CONNECT BY
            e.employee_id = PRIOR e.manager_id
    ) x
```

**A17. processes > Select First and Last Name > source > pl/sql-code** — `export/f101/readable/application/pages/p00005.yaml` lines 1530-1543

```sql
BEGIN
    SELECT
        FIRST_NAME,
        LAST_NAME
    INTO
        :P5_FIRST_NAME,
        :P5_LAST_NAME
    FROM
        EMPLOYEES
    WHERE
        EMPLOYEE_ID = :P5_EMPLOYEE_ID;
END;
```


### A · `export/f101/readable/application/pages/p00006.yaml`

**A18. regions > Search Results > source > sql-query** — `export/f101/readable/application/pages/p00006.yaml` lines 93-112

```sql
SELECT
    d.department_id,
    d.department_name,
    d.manager_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    c.country_id,
    r.region_name,
    d.department_name as title,
    l.city || nvl2(l.state_province, ', ' || l.state_province, null) as subtitle,
    l.street_address || nvl2(l.postal_code, ', ' || l.postal_code, null) as body,
    c.country_id || ', ' || r.region_name as secondary_body
FROM
         departments d
    JOIN locations l ON d.location_id = l.location_id
    JOIN countries c ON c.country_id = l.country_id
    JOIN regions   r ON r.region_id = c.region_id;
```

**A19. regions > Search Results > source > order-by-item > order-bys > #1 > clause** — `export/f101/readable/application/pages/p00006.yaml` lines 117-117

```sql
"DEPARTMENT_NAME" asc
```

**A20. regions > Search Results > source > order-by-item > order-bys > #2 > clause** — `export/f101/readable/application/pages/p00006.yaml` lines 120-120

```sql
"STATE_PROVINCE" asc
```

**A21. regions > Button Bar > source > html-code** — `export/f101/readable/application/pages/p00006.yaml` lines 653-653

```html
<div id="active_facets"></div>
```


### A · `export/f101/readable/application/pages/p00007.yaml`

**A22. regions > Subject > source > pl/sql-function-body-returning-a-clob** — `export/f101/readable/application/pages/p00007.yaml` lines 51-79

```sql
declare
    l_result clob;
begin
    select to_clob(replace(replace(replace('
            <div class="a-CardView has-title has-badge">
              <div class="a-CardView-header">
                <div class="a-CardView-headerBody">
                  <h3 class="a-CardView-title">#SUBJECT#</h3>
                </div>
                <div class="a-CardView-badge #BADGE_CSS_CLASSES#" title="#BADGE_TEXT#">
                  <span class="a-CardView-badgeValue">#BADGE_TEXT#</span>
                </div>
              </div>
            </div>',
           '#SUBJECT#'          , subject          ),
           '#BADGE_TEXT#'       , badge_text       ),
           '#BADGE_CSS_CLASSES#', badge_css_classes) )
      into l_result
      from table ( apex_approval.get_tasks (
                       p_context => 'SINGLE_TASK',
                       p_task_id => :P7_TASK_ID ) );

    return l_result;
exception
    when no_data_found then
        return l_result;
end;
```

**A23. regions > Overview > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 127-137

```sql
select task_def_name        as category,
       created_on           as initiated,
       initiator            as initiator,
       actual_owner         as owner,
       priority_level       as priority,
       due_on               as due,
       outcome
  from table ( apex_approval.get_tasks (
                   p_context => 'SINGLE_TASK',
                   p_task_id => :P7_TASK_ID ) )
```

**A24. regions > Details > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 450-455

```sql
select param_label,
       param_value
  from apex_task_parameters
 where task_id = :P7_TASK_ID
   and is_visible = 'Y';
```

**A25. regions > Delegate > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 674-678

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_delegate )
```

**A26. regions > Priority > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 726-730

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_priority )
```

**A27. regions > Due > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 778-782

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_due_date )
```

**A28. regions > Request Information > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 830-834

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_request_info )
```

**A29. regions > Submit Information > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 882-886

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_submit_info )
```

**A30. regions > Invite Participant > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 934-938

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_add_owner )
```

**A31. regions > Remove Participant > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 986-990

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_remove_owner )
```

**A32. regions > Cancel Task > source > html-code** — `export/f101/readable/application/pages/p00007.yaml` lines 1006-1009

```html
<p>Do you really want to cancel this task?</p>
<p>This will mark the task as no longer needed.</p>
```

**A33. regions > Cancel Task > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 1043-1047

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_cancel )
```

**A34. regions > Edit Parameters > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 1095-1099

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_params )
```

**A35. regions > Comments > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 1117-1139

```sql
select apex_string.get_initials(created_by) as user_icon,
       'u-color-'||ora_hash(created_by,45)  as icon_modifier,
       created_by                           as user_name,
       text                                 as comment_text,
       created_on                           as comment_date,
       null                                 as comment_modifiers,
       null                                 as actions,
       null                                 as attribute_1,
       null                                 as attribute_2,
       null                                 as attribute_3,
       null                                 as attribute_4,
       case when task_id != :P7_TASK_ID
           then 'u-warning'
           else null
       end                                  as column_css_class
  from apex_task_comments
 where nvl(:P7_ALL_COMMENTS, 'N') = 'N' and task_id = :P7_TASK_ID
    or nvl(:P7_ALL_COMMENTS, 'N') = 'Y' and task_id in ( 
                       select task_id 
                         from apex_tasks
                      connect by prior previous_task_id = task_id
                        start with task_id = :P7_TASK_ID )
```

**A36. regions > Comments > columns > Plain Text > column-formatting > html-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 1294-1294

```html
<span style="text-transform:lowercase">#USER_NAME#</span>
```

**A37. regions > History > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 1659-1666

```sql
select event_type,
       event_timestamp,
       event_creator,
       display_msg
  from table ( apex_approval.get_task_history (
                   p_task_id     => :P7_TASK_ID,
                   p_include_all => :P7_ALL_HISTORY ) )
```

**A38. page-items > P7_NEW_OWNER > list-of-values > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2022-2025

```sql
select disp,
       val
  from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
```

**A39. page-items > P7_NEW_PRIORITY > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2092-2095

```sql
select priority
  from apex_tasks
 where task_id = :P7_TASK_ID
```

**A40. page-items > P7_NEW_DUE_DATE > source > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2156-2159

```sql
select to_char(due_on, 'YYYY-MM-DD HH24:MI')
  from apex_tasks
 where task_id = :P7_TASK_ID
```

**A41. page-items > P7_POTENTIAL_OWNER > list-of-values > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2385-2388

```sql
select disp,
       val
  from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
```

**A42. page-items > P7_PARAMETER > list-of-values > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2449-2454

```sql
select param_label,
       param_static_id
  from apex_task_parameters
 where task_id = :P7_TASK_ID
   and is_updatable = 'Y'
```

**A43. page-items > P7_ALL_COMMENTS > server-side-condition > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2581-2586

```sql
select task_id 
  from apex_tasks
 where task_id = :P7_TASK_ID
   and previous_task_id is not null
```

**A44. page-items > P7_ALL_HISTORY > server-side-condition > sql-query** — `export/f101/readable/application/pages/p00007.yaml` lines 2702-2707

```sql
select task_id 
  from apex_tasks
 where task_id = :P7_TASK_ID
   and previous_task_id is not null
```

**A45. buttons > RELEASE > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2750-2754

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_release )
```

**A46. buttons > OPEN_DELEGATE_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2789-2793

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_delegate )
```

**A47. buttons > OPEN_PRIORITY_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2828-2832

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_priority )
```

**A48. buttons > OPEN_DUE_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2867-2871

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_due_date )
```

**A49. buttons > OPEN_REQUEST_INFORMATION_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2906-2910

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_request_info )
```

**A50. buttons > OPEN_SUBMIT_INFORMATION_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2945-2949

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_submit_info )
```

**A51. buttons > OPEN_INVITE_PARTICIPANT_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 2984-2988

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_add_owner )
```

**A52. buttons > OPEN_REMOVE_PARTICIPANT_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3023-3027

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_remove_owner )
```

**A53. buttons > OPEN_CANCEL_TASK_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3062-3066

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_cancel )
```

**A54. buttons > RENEW > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3103-3107

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_renew )
```

**A55. buttons > OPEN_EDIT_PARAMETERS_DIALOG > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3143-3147

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_params )
```

**A56. buttons > CLAIM > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3486-3490

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_claim )
```

**A57. buttons > REJECT > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3526-3530

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_reject )
```

**A58. buttons > APPROVE > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00007.yaml` lines 3565-3569

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_approve )
```

**A59. dynamic-actions > Add Comment > actions > Execute Server-side Code > settings > pl/sql-code** — `export/f101/readable/application/pages/p00007.yaml` lines 3941-3944

```sql
apex_approval.add_task_comment(
    p_task_id => :P7_TASK_ID,
    p_text    => :P7_COMMENT_TEXT);
```

**A60. processes > Set Success Message > source > pl/sql-code** — `export/f101/readable/application/pages/p00007.yaml` lines 4471-4471

```sql
:P7_SUCCESS_MESSAGE := apex_application.g_print_success_message;
```


### A · `export/f101/readable/application/pages/p00008.yaml`

**A61. regions > Current Employees > source > sql-query** — `export/f101/readable/application/pages/p00008.yaml` lines 90-101

```sql
SELECT
    e.employee_id,
    e.first_name,
    e.last_name,
    e.email,
    e.job_id,
    e.salary,
    e.hire_date
FROM
    employees e
```

**A62. regions > Past Employees > source > sql-query** — `export/f101/readable/application/pages/p00008.yaml` lines 1118-1130

```sql
SELECT
    e.employee_id,
    e.first_name,
    e.last_name,
    e.email,
    h.job_id,
    h.start_date,
    h.end_date
FROM
         job_history h
    JOIN employees e ON e.employee_id = h.employee_id
```


### A · `export/f101/readable/application/pages/p00009.yaml`

**A63. regions > Percentage of Employees by Job Title > attributes > series > Employees by Job Title > source > sql-query** — `export/f101/readable/application/pages/p00009.yaml` lines 172-182

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    COUNT(E.EMPLOYEE_ID) AS "Employee Count"
FROM 
    EMPLOYEES E
JOIN 
    JOBS J ON E.JOB_ID = J.JOB_ID
GROUP BY 
    J.JOB_TITLE
```

**A64. regions > Average Salary by Job Title > attributes > series > Average Salary by Job Title > source > sql-query** — `export/f101/readable/application/pages/p00009.yaml` lines 285-296

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    AVG(E.SALARY) AS "Average Salary"
FROM 
    EMPLOYEES E
JOIN 
    JOBS J ON E.JOB_ID = J.JOB_ID
GROUP BY 
    J.JOB_TITLE
```

**A65. regions > Salary Range for Each Job > attributes > series > Min > source > sql-query** — `export/f101/readable/application/pages/p00009.yaml` lines 449-457

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM 
    JOBS J
```

**A66. regions > Salary Range for Each Job > attributes > series > Max > source > sql-query** — `export/f101/readable/application/pages/p00009.yaml` lines 490-498

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM 
    JOBS J
```

**A67. regions > Minimum and Maximum Salary for Each Job Title > attributes > series > Minimum and Maximum Salary for Each Job Title > source > sql-query** — `export/f101/readable/application/pages/p00009.yaml` lines 650-658

```sql
SELECT 
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM 
    JOBS J
```


### A · `export/f101/readable/application/pages/p00010.yaml`

**A68. regions > Employee Drill Down > source > where-clause** — `export/f101/readable/application/pages/p00010.yaml` lines 56-56

```sql
DEPARTMENT_ID = NVL(:P10_DEPARTMENT_ID, DEPARTMENT_ID) AND JOB_ID = NVL(:P10_JOB_ID, JOB_ID) 
```


### A · `export/f101/readable/application/pages/p00011.yaml`

**A69. regions > Locations > source > sql-query** — `export/f101/readable/application/pages/p00011.yaml` lines 93-112

```sql
SELECT
    d.department_name,
    l.location_id,
    l.street_address,
    l.postal_code,
    l.city,
    l.state_province,
    l.country_id,
    l.latitude,
    l.longitude,
    l.street_address
    || nvl2(l.postal_code, ', ' || l.postal_code, NULL)
    || ', '
    || l.city
    || nvl2(l.state_province, ', ' || l.state_province, NULL) AS tooltip
FROM
         locations l
    JOIN departments d ON d.location_id = l.location_id
```

**A70. regions > Button Bar > source > html-code** — `export/f101/readable/application/pages/p00011.yaml` lines 662-662

```html
<div id="active_facets"></div>
```


### A · `export/f101/readable/application/pages/p00016.yaml`

**A71. buttons > UPDATE-BEFORE-SUBMIT > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00016.yaml` lines 631-631

```sql
:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
```

**A72. buttons > INSERT-BEFORE-SUBMIT > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00016.yaml` lines 668-668

```sql
:P16_REQUEST_ID IS NULL
```

**A73. buttons > UPDATE > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00016.yaml` lines 773-773

```sql
:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
```

**A74. buttons > INSERT > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00016.yaml` lines 810-810

```sql
:P16_REQUEST_ID IS NULL
```

**A75. processes > Request Workflow > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00016.yaml` lines 919-919

```sql
:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')
```

**A76. processes > Request Workflow > parameters > Request Subject > value > sql-query** — `export/f101/readable/application/pages/p00016.yaml` lines 932-947

```sql
SELECT
    '['
    || to_char(r.request_id)
    || '] '
    || r.reason
    || ' requested by '
    || e.first_name
    || ' '
    || e.last_name AS subject
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    r.request_id = :P16_REQUEST_ID
```


### A · `export/f101/readable/application/pages/p00017.yaml`

**A77. regions > Calendar > source > sql-query** — `export/f101/readable/application/pages/p00017.yaml` lines 93-116

```sql
SELECT
    r.request_id,
    r.employee_id,
    r.start_date,
    r.end_date,
    r.reason,
    r.status,
    e.first_name
    || ' '
    || e.last_name                              AS display,
    trunc(r.end_date) - trunc(r.start_date) + 1 AS days,
    CASE status
        WHEN 'Approved'     THEN
            'apex-cal-green'
        ELSE
            'apex-cal-gray'
    END                                         AS css_class
FROM
         requests r
    JOIN employees e ON e.employee_id = r.employee_id
WHERE
    status IN ( 'Approved', 'Submitted', 'Under Review' )
```

**A78. regions > Calendar > attributes > settings > supplemental-information** — `export/f101/readable/application/pages/p00017.yaml` lines 157-161

```html
ID = &REQUEST_ID. <br> 
REASON = &REASON. <br>
STATUS = &STATUS. <br> 
DAYS = &DAYS. <br> 
```


### A · `export/f101/readable/application/pages/p00018.yaml`

**A79. regions > My Workflows  - Report > source > sql-query** — `export/f101/readable/application/pages/p00018.yaml` lines 595-610

```sql
SELECT
    workflow_id,
    workflow_def_name,
    workflow_def_app_name,
    title,
    initiator,
    state_code,
    created_on,
    created_ago,
    created_ago_hours,
    last_updated_on,
    badge_text,
    badge_state
FROM
    TABLE ( apex_workflow.get_workflows( p_context => 'ADMIN_WORKFLOWS') )
```

**A80. regions > My Workflows  - Report > source > order-by-item > order-bys > #1 > clause** — `export/f101/readable/application/pages/p00018.yaml` lines 616-616

```sql
created_on desc
```

**A81. regions > My Workflows  - Report > source > order-by-item > order-bys > #2 > clause** — `export/f101/readable/application/pages/p00018.yaml` lines 619-619

```sql
last_updated_on desc
```

**A82. regions > My Workflows  - Report > attributes > settings > description** — `export/f101/readable/application/pages/p00018.yaml` lines 654-656

```html
<strong>&WORKFLOW_DEF_NAME!HTML.</strong>
```


### A · `export/f101/readable/application/pages/p00019.yaml`

**A83. regions > Subject > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 52-62

```sql
select title,
       workflow_def_name,
       initiator,
       created_ago,
       badge_text,
       badge_state
  from table ( apex_workflow.get_workflows (
                   p_context     => 'SINGLE_WORKFLOW',
                   p_workflow_id => :P19_WORKFLOW_ID ) );
```

**A84. regions > Subject > attributes > settings > description** — `export/f101/readable/application/pages/p00019.yaml` lines 100-105

```html
<strong>&WORKFLOW_DEF_NAME!HTML.</strong>
{if INITIATOR/}
    <span role="separator" aria-label="&middot;"> &middot; </span>
    Initiated by &INITIATOR!HTML. &CREATED_AGO.
{endif/}
```

**A85. regions > Activities > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 218-237

```sql
select activity_id,
       type,
       name,
       state,
       error_message,
       due_on,
       retry_count,
       start_time,
       end_time,
       initcap(state) as badge_text,
       case state
           when 'WAITING'    then 'danger'
           when 'COMPLETED'  then 'success'
           when 'TERMINATED' then 'warning'
           when 'FAULTED'    then 'danger'
       end as badge_state
  from apex_workflow_activities
 where workflow_id = :P19_WORKFLOW_ID
 order by start_time
```

**A86. regions > Activities > attributes > settings > miscellaneous** — `export/f101/readable/application/pages/p00019.yaml` lines 277-296

```html
{case STATE/}
    {when COMPLETED/}
        Completed &END_TIME.
    {otherwise/}
        Started &START_TIME.
{endcase/}
{if DUE_ON/}
    <span role="separator" aria-label="&middot;"> &middot; </span>
    Due &DUE_ON.
{endif/}
{case RETRY_COUNT/}
    {when 0/}
    {when 1/}
        <span role="separator" aria-label="&middot;"> &middot; </span>
        &RETRY_COUNT. retry
    {otherwise/}
        <span role="separator" aria-label="&middot;"> &middot; </span>
        &RETRY_COUNT. retries
{endcase/}
```

**A87. regions > Activity Audit > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 549-557

```sql
select created_by,
       created_on,
       action,
       display_msg
  from apex_workflow_audit
 where workflow_id         = :P19_WORKFLOW_ID
   and current_activity_id = :P19_ACTIVITY_ID
 order by audit_id
```

**A88. regions > Variables > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 695-702

```sql
select static_id,
       label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'VARIABLE'
 order by label
```

**A89. regions > Variables > actions > #1 > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 841-844

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_update_var )
```

**A90. regions > Parameters > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 896-902

```sql
select label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'PARAMETER'
 order by label
```

**A91. regions > History > source > sql-query** — `export/f101/readable/application/pages/p00019.yaml` lines 1008-1016

```sql
select created_on,
       created_by,
       action,
       display_msg
  from apex_workflow_audit
 where workflow_id = :P19_WORKFLOW_ID
   and current_activity_id is null
 order by audit_id
```

**A92. buttons > SUSPEND > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1596-1600

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_suspend )
```

**A93. buttons > RESUME > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1634-1638

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_resume )
```

**A94. buttons > TERMINATE > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1672-1676

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_terminate )
```

**A95. buttons > RETRY > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1710-1714

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_retry )
```

**A96. dynamic-actions > Activity Audit > when > jquery-selector** — `export/f101/readable/application/pages/p00019.yaml` lines 1729-1729

```text
a.audit
```

**A97. dynamic-actions > Activity Audit > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1754-1754

```javascript
apex.jQuery(this.triggeringElement).attr("data-id")
```

**A98. dynamic-actions > Edit Variable > when > jquery-selector** — `export/f101/readable/application/pages/p00019.yaml` lines 1830-1830

```text
a.variable
```

**A99. dynamic-actions > Edit Variable > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1870-1870

```javascript
apex.jQuery(this.triggeringElement).attr("data-id")
```

**A100. dynamic-actions > Edit Variable > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1893-1893

```javascript
apex.jQuery(this.triggeringElement).attr("data-label")
```

**A101. dynamic-actions > Edit Variable > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 1916-1916

```javascript
apex.jQuery(this.triggeringElement).attr("data-value")
```

**A102. dynamic-actions > Disable/Enable Update Button > client-side-condition > javascript-expression** — `export/f101/readable/application/pages/p00019.yaml` lines 2047-2047

```javascript
apex.items.P19_NEW_VALUE.value != apex.items.P19_CURRENT_VALUE.value
```

**A103. processes > Update Variable > source > pl/sql-code** — `export/f101/readable/application/pages/p00019.yaml` lines 2091-2098

```sql
apex_workflow.update_variables (
    p_instance_id    => :P19_WORKFLOW_ID,
    p_changed_params => apex_workflow.t_workflow_parameters (
        1 => apex_workflow.t_workflow_parameter (
                static_id    => :P19_VARIABLE_ID,
                string_value => :P19_NEW_VALUE ) ) );
```


### A · `export/f101/readable/application/pages/p00021.yaml`

**A104. regions > My Tasks - Report > source > sql-query** — `export/f101/readable/application/pages/p00021.yaml` lines 932-936

```sql
SELECT
    *
FROM
    TABLE ( apex_approval.get_tasks(p_context => 'MY_TASKS') )
```

**A105. regions > My Tasks - Report > source > order-by-item > order-bys > #1 > clause** — `export/f101/readable/application/pages/p00021.yaml` lines 944-944

```sql
created_on desc
```

**A106. regions > My Tasks - Report > source > order-by-item > order-bys > #2 > clause** — `export/f101/readable/application/pages/p00021.yaml` lines 947-947

```sql
priority asc, due_on asc nulls last
```

**A107. regions > My Tasks - Report > attributes > subtitle > html-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 990-1017

```html
<small role="group" aria-label="Task Details">
    <strong>&TASK_DEF_NAME!HTML.</strong>
{if INITIATOR/}
    <span role="separator" aria-label="&middot;"> &middot; </span> Initiated by &INITIATOR!HTML. 
{endif/}
{if !IS_COMPLETED/}
    {case DUE_CODE/}
        {when OVERDUE/}
            <span role="separator" aria-label="&middot;"> &middot; </span><strong class="u-danger-text">Due &DUE_IN.</strong>
        {when NEXT_HOUR/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <strong class="u-danger-text">Due &DUE_IN.</strong>
        {when NEXT_24_HOURS/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <span class="u-danger-text">Due &DUE_IN.</span>
        {otherwise/}
            {if DUE_IN/}<span role="separator" aria-label="&middot;"> &middot; </span> <span>Due &DUE_IN.</span>{endif/}
    {endcase/}
{endif/}
{if !IS_COMPLETED/}
    {case PRIORITY/}
        {when 1/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <strong class="u-danger-text">Urgent</strong>
        {when 2/}
            <span role="separator" aria-label="&middot;"> &middot; </span> <span class="u-danger-text">High priority</span>
    {endcase/}
{endif/}
</small>
```

**A108. regions > My Tasks - Report > attributes > actions > Button > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1083-1083

```sql
:STATE_CODE = 'UNASSIGNED'
```

**A109. regions > My Tasks - Report > attributes > actions > Button > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1111-1111

```sql
:TASK_TYPE = 'APPROVAL'
```

**A110. regions > My Tasks - Report > attributes > actions > Button > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1139-1139

```sql
:TASK_TYPE = 'APPROVAL'
```

**A111. dynamic-actions > Show Success Message > when > jquery-selector** — `export/f101/readable/application/pages/p00021.yaml` lines 1306-1306

```text
body
```

**A112. dynamic-actions > Show Success Message > actions > Execute JavaScript Code > settings > code** — `export/f101/readable/application/pages/p00021.yaml` lines 1315-1319

```javascript
if ( this.data.successMessage ) {
    apex.message.showPageSuccess(this.data.successMessage.text);
}
```

**A113. dynamic-actions > Claim > when > jquery-selector** — `export/f101/readable/application/pages/p00021.yaml` lines 1340-1340

```text
a.claim
```

**A114. dynamic-actions > Claim > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1350-1350

```javascript
this.triggeringElement.dataset.id
```

**A115. dynamic-actions > Claim > actions > Execute Server-side Code > settings > pl/sql-code** — `export/f101/readable/application/pages/p00021.yaml` lines 1373-1376

```sql
apex_approval.claim_task (
    p_task_id   => :P21_TASK_ID );
```

**A116. dynamic-actions > Claim > actions > Execute JavaScript Code > settings > code** — `export/f101/readable/application/pages/p00021.yaml` lines 1394-1394

```javascript
apex.message.showPageSuccess('Task claimed' );
```

**A117. dynamic-actions > Approve > when > jquery-selector** — `export/f101/readable/application/pages/p00021.yaml` lines 1449-1449

```text
a.approve
```

**A118. dynamic-actions > Approve > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1459-1459

```javascript
this.triggeringElement.dataset.id
```

**A119. dynamic-actions > Approve > actions > Execute Server-side Code > settings > pl/sql-code** — `export/f101/readable/application/pages/p00021.yaml` lines 1482-1485

```sql
apex_approval.approve_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```

**A120. dynamic-actions > Approve > actions > Execute JavaScript Code > settings > code** — `export/f101/readable/application/pages/p00021.yaml` lines 1503-1503

```javascript
apex.message.showPageSuccess('Task approved' );
```

**A121. dynamic-actions > Reject > when > jquery-selector** — `export/f101/readable/application/pages/p00021.yaml` lines 1558-1558

```text
a.reject
```

**A122. dynamic-actions > Reject > actions > Set Value > settings > javascript-expression** — `export/f101/readable/application/pages/p00021.yaml` lines 1568-1568

```javascript
this.triggeringElement.dataset.id
```

**A123. dynamic-actions > Reject > actions > Execute Server-side Code > settings > pl/sql-code** — `export/f101/readable/application/pages/p00021.yaml` lines 1591-1594

```sql
apex_approval.reject_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```

**A124. dynamic-actions > Reject > actions > Execute JavaScript Code > settings > code** — `export/f101/readable/application/pages/p00021.yaml` lines 1612-1612

```javascript
apex.message.showPageSuccess('Task rejected' );
```


### A · `export/f101/readable/application/pages/p09999.yaml`

**A125. page-items > P9999_REMEMBER > server-side-condition > pl/sql-expression** — `export/f101/readable/application/pages/p09999.yaml` lines 244-244

```sql
apex_authentication.persistent_cookies_enabled
```

**A126. processes > Set Username Cookie > parameters > p_username > value > pl/sql-expression** — `export/f101/readable/application/pages/p09999.yaml` lines 388-388

```sql
lower( :P9999_USERNAME )
```

**A127. processes > Get Username Cookie > source > pl/sql-code** — `export/f101/readable/application/pages/p09999.yaml` lines 420-423

```sql
:P9999_USERNAME := apex_authentication.get_login_username_cookie;
:P9999_REMEMBER := case when :P9999_USERNAME is not null then 'Y' end;
```


### A · `export/f101/readable/application/shared_components/workflows.yaml`

**A128. Request Workflow > versions > Version 1.4 > activities > Request Submitted > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 85-89

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

**A129. Request Workflow > versions > Version 1.4 > activities > More than 1 day ? > condition > sql-query** — `export/f101/readable/application/shared_components/workflows.yaml` lines 121-130

```sql
SELECT
    NULL
FROM
    requests
WHERE
    request_id = :request_id
HAVING
    SUM(trunc(end_date) - trunc(start_date) + 1) > 1
```

**A130. Request Workflow > versions > Version 1.4 > activities > Request Under Review > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 172-176

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

**A131. Request Workflow > versions > Version 1.4 > activities > Manual Approval > additional-data > sql-query** — `export/f101/readable/application/shared_components/workflows.yaml` lines 211-224

```sql
SELECT
    e.first_name
    || ' '
    || e.last_name AS employee,
    r.reason,
    r.start_date,
    r.end_date
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    request_id = :REQUEST_ID;
```

**A132. Request Workflow > versions > Version 1.4 > activities > Request Approved > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 337-341

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

**A133. Request Workflow > versions > Version 1.4 > activities > Request Rejected > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 371-375

```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```

**A134. Request Workflow > versions > Version 1.3 > activities > Request Submitted > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 494-498

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

**A135. Request Workflow > versions > Version 1.3 > activities > More than 1 day ? > condition > sql-query** — `export/f101/readable/application/shared_components/workflows.yaml` lines 530-539

```sql
SELECT
    NULL
FROM
    requests
WHERE
    request_id = :request_id
HAVING
    SUM(trunc(end_date) - trunc(start_date) + 1) > 1
```

**A136. Request Workflow > versions > Version 1.3 > activities > Request Under Review > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 581-585

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

**A137. Request Workflow > versions > Version 1.3 > activities > Manual Approval > additional-data > sql-query** — `export/f101/readable/application/shared_components/workflows.yaml` lines 620-633

```sql
SELECT
    e.first_name
    || ' '
    || e.last_name AS employee,
    r.reason,
    r.start_date,
    r.end_date
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
WHERE
    request_id = :REQUEST_ID;
```

**A138. Request Workflow > versions > Version 1.3 > activities > Request Approved > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 746-750

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

**A139. Request Workflow > versions > Version 1.3 > activities > Request Rejected > source > pl/sql-code** — `export/f101/readable/application/shared_components/workflows.yaml` lines 780-784

```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```


### A · `export/f101/readable/application/shared_components/lovs.yaml`

**A140. MANAGERS > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 13-20

```sql
SELECT
    employee_id,
    first_name || ' ' || last_name as first_and_last_name
FROM
    employees
;
```

**A141. LOCATIONS > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 38-48

```sql
select 
       l.street_address
       || nvl2(l.postal_code, ', ' || l.postal_code, null)
       || ', ' || l.city
       || nvl2(l.state_province, ', ' || l.state_province, null)
       || ', ' || l.country_id
       as display_value,
       l.location_id as return_value
from locations l;
```

**A142. EMPLOYEES > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 86-93

```sql
SELECT
    employee_id as id,
    first_name || ' ' || last_name as name
FROM
    employees
```

**A143. UNIFIED_TASK_LIST.LOV.PRIORITY > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 151-156

```sql
select disp,
       val
  from table ( apex_approval.get_lov_priority )
 order by insert_order
```

**A144. WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 173-178

```sql
select disp,
       val
  from table ( apex_workflow.get_lov_workflow_state )
 order by insert_order
```

**A145. UNIFIED_TASK_LIST.LOV.TYPE > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 296-301

```sql
select disp,
       val
  from table ( apex_approval.get_lov_type )
 order by insert_order
```

**A146. UNIFIED_TASK_LIST.LOV.STATE > source > sql-query** — `export/f101/readable/application/shared_components/lovs.yaml` lines 318-323

```sql
select disp,
       val
  from table ( apex_approval.get_lov_state )
 order by insert_order
```

## Appendix B. Snippets of f102 that have no identical counterpart in f101 (verbatim)

5 snippets; all other embedded code of f102 is identical to f101 (compared after whitespace normalisation).

### B · `export/f102/readable/application/pages/p00001.yaml`

**B1. regions > Employees Distribution by Department > attributes > series > Employee Distribution > source > sql-query** — `export/f102/readable/application/pages/p00001.yaml` lines 128-137

```sql
SELECT
    d.department_name,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN departments d ON e.department_id = d.department_id
GROUP BY
    d.department_name
```

**B2. regions > Employees Distribution by Job Title > attributes > series > Employee Distribution > source > sql-query** — `export/f102/readable/application/pages/p00001.yaml` lines 755-766

```sql
SELECT
    j.job_title,
    COUNT(DISTINCT e.employee_id) AS total_employees
FROM
         employees e
    JOIN jobs j ON e.job_id = j.job_id
GROUP BY
    j.job_title
ORDER BY
    2 ASC
```


### B · `export/f102/readable/application/pages/p00015.yaml`

**B3. regions > Requests > source > sql-query** — `export/f102/readable/application/pages/p00015.yaml` lines 49-60

```sql
SELECT
    r.request_id,
    r.employee_id,
    r.start_date,
    r.end_date,
    r.reason,
    r.status
FROM
         requests r
    JOIN employees e ON r.employee_id = e.employee_id
```


### B · `export/f102/readable/application/shared_components/workflows.yaml`

**B4. Request Workflow > versions > Version 1.1 > activities > More than 1 day ? > condition > sql-query** — `export/f102/readable/application/shared_components/workflows.yaml` lines 530-538

```sql
SELECT
    trunc(end_date) - trunc(start_date) as days
FROM
    requests
WHERE
        request_id = :request_id
    AND trunc(end_date) - trunc(start_date) > 1;
```


### B · `export/f102/readable/application/shared_components/lovs.yaml`

**B5. EMPLOYEES > source > sql-query** — `export/f102/readable/application/shared_components/lovs.yaml` lines 86-93

```sql
SELECT
    employee_id as id,
    employee_id || ' - ' || first_name || ' ' || last_name as name
FROM
    employees
;
```
