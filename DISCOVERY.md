# DISCOVERY — Oracle APEX HR app (f101 / f102)

Phase 0 of the modernization to Angular 21 + Java 21 / Spring Boot 3.3.x + PostgreSQL 14+.
The only source of truth is the export (`export/f101`, `export/f102`, the two zips) and `sql/`.
Tables marked "generated" below are produced by `node tools/build-discovery.mjs` from
`docs/analysis/raw/*.json`, which `node tools/apex-dump.mjs` writes from the export; do not edit them by hand.
Every row carries `file:line` relative to `export/` (YAML line in `readable/application/...`).

## 0. Export layout and method

- Each application is exported twice: a split install script (`fNNN/fNNN.sql` plus the
  `fNNN.zip` archive) and the APEX 24.1 "readable" YAML tree (`fNNN/readable/application/`):
  `fNNN.yaml` (application), `pages/pNNNNN.yaml` (one per page), `shared_components/*.yaml`
  (LOVs, lists, breadcrumbs, authentication, authorization, ACL roles, build options, static
  files, plugins, `workflows.yaml`, `task_definitions.yaml`), `shared_components/theme_42/`,
  `supporting_objects/`. There is no JSON and no DDL.
- `tools/apex-dump.mjs <appDir> --format tsv|json|md` parses the YAML with a line-aware parser
  (`tools/lib/apex-yaml.mjs`), emits one row per construct (page, region, item, button,
  validation, process with its PL/SQL, branch, dynamic action and its actions, computation,
  LOV, authorization scheme and every reference to one, plus lists, breadcrumbs, workflow,
  task definition, templates) with YAML file and line and, where the component id is found, the
  line in `fNNN.sql`. Raw output: `docs/analysis/raw/f101.*`, `docs/analysis/raw/f102.*`.
  Theme template-option groups and global template options are not dumped (they are
  presentation-only switches; the templates themselves are).
- Row counts per construct (generated):

<!-- GEN:counts -->
| construct (rows in docs/analysis/raw/fNNN.tsv) | f101 | f102 |
|---|---|---|
| page | 22 | 19 |
| region | 83 | 75 |
| item | 65 | 63 |
| button | 59 | 59 |
| validation | 2 | 2 |
| process | 41 | 40 |
| branch | 1 | 1 |
| dynamic-action | 35 | 35 |
| dynamic-action.action | 63 | 63 |
| computation | 0 | 0 |
| region.facet | 26 | 26 |
| region.column | 158 | 132 |
| lov (shared definitions + inline) | 35 | 35 |
| authorization scheme (definitions) | 2 | 2 |
| list.entry | 16 | 14 |
| workflow.version | 2 | 2 |
| workflow.version.activity | 18 | 18 |
| workflow.version.activity.connection | 20 | 20 |
| task-definition | 1 | 1 |
<!-- /GEN:counts -->

## 1. Applications

| | f101 | f102 |
|---|---|---|
| Name / alias | `HR APP` (`f101/readable/application/f101.yaml:1`) | `HR APP` (`f102/readable/application/f102.yaml:1`) |
| APEX version of export | 24.1.7 | 24.1.0 |
| Pages | 22 (0, 1–11, 13–19, 21, 22, 9999) | 19 (no 9, 10, 22) |
| Parsing schema | `HR` | `HR` |
| Current authentication | Oracle APEX Accounts | Oracle APEX Accounts |
| Page security | 16 pages `Page Is Public` | every page except login requires authentication |
| Request Workflow active version | 1.3 (1.4 in development) | 1.1 (1.2 in development) |

What the export shows the application is for: an HR demo on the Oracle HR sample schema
(`README.md`): dashboard charts (p1), employee report/form/drill-down (p2, p3, p5, p10, p22),
organisation chart (p4), department search and form (p6, p13), job titles (p8), salary charts
(p9), locations map and form (p11, p14), and an absence-request process (p15 list, p16 form,
p17 calendar) approved through the APEX Request Workflow and the Request Approval human task
(p18/p19 workflow console, p21/p7 task inbox and details). f102 is an earlier variant of the
same application: same pages minus 9, 10, 22, login required everywhere, an older workflow
version. Differences are listed in section 7.

## 2. Pages

All f101 pages (generated). Authorization column = page-level authorization scheme; component
level schemes are in section 4.

<!-- GEN:pages -->
| id | name | alias | mode / template | authentication (f101) | page authorization scheme | regions (type) | items | processes | dynamic actions | buttons | validations | branches | in f102 | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Global Page |  | / Theme Default |  | none |  | 0 | 0 | 0 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00000.yaml:3 |
| 1 | Home | HOME | Normal / Theme Default | Page Is Public | none | Employees Distribution by Department (Chart); Salary Growth Over the Years by Department (Chart); Employees Distribution by Job Title (Chart); KPI Cards (Cards); Salary Distribution by Department (Chart); Employees by Hire Date (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00001.yaml:3 |
| 2 | Employees | EMPLOYEES | Normal / Theme Default | Page Is Public | none | Employees (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | yes | f101/readable/application/pages/p00002.yaml:3 |
| 3 | Employee Form | EMPLOYEE-FORM | Modal Dialog / Drawer | Page Requires Authentication | none | Employee Form (Form); Buttons (Static Content) | 11 | 3 | 1 | 4 | 0 | 0 | yes | f101/readable/application/pages/p00003.yaml:3 |
| 4 | Employee Hierarchy | EMPLOYEE-HIERARCHY | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Hierarchy (Tree) | 0 | 0 | 2 | 2 | 0 | 0 | yes | f101/readable/application/pages/p00004.yaml:3 |
| 5 | Employee Details | EMPLOYEE-DETAILS | Normal / Left Side Column | Page Is Public | none | Employee (Static Content); Details (Classic Report); Breadcrumb (Breadcrumb); Region Display Selector (Region Display Selector); Job History (Classic Report); Department (Classic Report); Hierarchy (Tree) | 3 | 1 | 1 | 1 | 0 | 0 | yes | f101/readable/application/pages/p00005.yaml:3 |
| 6 | Departments | DEPARTMENTS | Normal / Left Side Column | Page Is Public | none | Breadcrumb (Breadcrumb); Search Results (Cards); Search (Faceted Search); Button Bar (Static Content) | 1 + 5 facets | 0 | 0 | 1 | 0 | 0 | yes | f101/readable/application/pages/p00006.yaml:3 |
| 7 | Task Details |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Dynamic Content); Overview (Classic Report); Details (Classic Report); Edit Task (Static Content); Delegate (Static Content); Priority (Static Content); Due (Static Content); Request Information (Static Content); Submit Information (Static Content); Invite Participant (Static Content); Remove Participant (Static Content); Cancel Task (Static Content); Edit Parameters (Static Content); Comments (Classic Report); History (Static Content); History (Classic Report); Buttons (Static Content) | 14 | 16 | 13 | 25 | 2 | 1 | yes | f101/readable/application/pages/p00007.yaml:3 |
| 8 | Job Titles | JOB-TITLES | Normal / Theme Default | Page Is Public | none | Region Display Selector (Region Display Selector); Current Employees (Interactive Grid); Breadcrumb (Breadcrumb); Job Titles (Interactive Grid); Past Employees (Interactive Grid) | 0 | 0 | 0 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00008.yaml:3 |
| 9 | Charts | CHARTS | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Percentage of Employees by Job Title (Chart); Average Salary by Job Title (Chart); Salary Range for Each Job (Chart); Minimum and Maximum Salary for Each Job Title (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | **absent** | f101/readable/application/pages/p00009.yaml:3 |
| 10 | Employee Drill Down | EMPLOYEE-DRILL-DOWN | Modal Dialog / Theme Default | Page Is Public | none | Employee Drill Down (Interactive Report) | 2 | 0 | 0 | 0 | 0 | 0 | **absent** | f101/readable/application/pages/p00010.yaml:3 |
| 11 | Locations | LOCATIONS | Normal / Left Side Column | Page Is Public | none | Breadcrumb (Breadcrumb); Locations (Map); Search (Faceted Search); Button Bar (Static Content) | 0 + 5 facets | 0 | 0 | 1 | 0 | 0 | yes | f101/readable/application/pages/p00011.yaml:3 |
| 13 | Department Form | DEPARTMENT-FORM | Modal Dialog / Theme Default | Page Is Public | none | Department Form (Form); Buttons (Static Content) | 4 | 3 | 1 | 4 | 0 | 0 | yes | f101/readable/application/pages/p00013.yaml:3 |
| 14 | Location Form | LOCATION-FORM | Modal Dialog / Theme Default | Page Is Public | none | Location Form (Form); Buttons (Static Content) | 8 | 3 | 1 | 4 | 0 | 0 | yes | f101/readable/application/pages/p00014.yaml:3 |
| 15 | Requests | REQUESTS | Normal / Theme Default | Page Is Public | none | Requests (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | yes | f101/readable/application/pages/p00015.yaml:3 |
| 16 | Request Form | REQUEST-FORM | Modal Dialog / Theme Default | Page Is Public | none | Request Form (Form); Buttons (Static Content) | 8 | 4 | 1 | 6 | 0 | 0 | yes | f101/readable/application/pages/p00016.yaml:3 |
| 17 | Calendar | CALENDAR | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Calendar (Calendar) | 0 | 0 | 0 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00017.yaml:3 |
| 18 | Workflows | WORKFLOWS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Initiated by Me - Smart Filters (Smart Filters); My Workflows  - Report (Content Row) | 2 + 6 facets | 0 | 1 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00018.yaml:3 |
| 19 | Workflow Form |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Content Row); Activities (Content Row); Activity Audit (Comments); Variables (Content Row); Edit Variable (Static Content); Parameters (Content Row); History (Comments); Workflow Diagram (Workflow Diagram); Buttons (Static Content) | 6 | 6 | 6 | 8 | 0 | 0 | yes | f101/readable/application/pages/p00019.yaml:3 |
| 21 | Tasks | TASKS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); My Tasks - Smart Filters (Smart Filters); My Tasks - Report (Cards) | 3 + 10 facets | 0 | 6 | 0 | 0 | 0 | yes | f101/readable/application/pages/p00021.yaml:3 |
| 22 | Quick Edit | QUICK-EDIT | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Quick Edit (Interactive Grid) | 0 | 1 | 0 | 0 | 0 | 0 | **absent** | f101/readable/application/pages/p00022.yaml:3 |
| 9999 | Login Page | LOGIN | Normal / Login | Page Is Public | none | HR APP (Static Content) | 3 | 4 | 0 | 1 | 0 | 0 | yes | f101/readable/application/pages/p09999.yaml:3 |
<!-- /GEN:pages -->

### 2.1 Page components and what each does (f101, generated)

<!-- GEN:page-details -->
#### Page 1: Home

#### Page 2: Employees

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 3 | if User is Authenticated (not public) | f101/readable/application/pages/p00002.yaml:818 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Employees | Refresh | f101/readable/application/pages/p00002.yaml:853 |

#### Page 3: Employee Form

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00003.yaml:794 |
| DELETE | Delete | Submit Page (SQL DELETE action) | if Item is NOT NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:820 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action) | if Item is NOT NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:861 |
| CREATE | Create | Submit Page (SQL INSERT action) | if Item is NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:897 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P3_EMPLOYEE_ID | Display Only | Employee Id |  | EMPLOYEE_ID |  |  | f101/readable/application/pages/p00003.yaml:132 |
| P3_FIRST_NAME | Text Field | First Name | yes | FIRST_NAME | max 20 |  | f101/readable/application/pages/p00003.yaml:184 |
| P3_LAST_NAME | Text Field | Last Name | yes | LAST_NAME | max 25 |  | f101/readable/application/pages/p00003.yaml:244 |
| P3_EMAIL | Text Field | Email | yes | EMAIL | max 25 |  | f101/readable/application/pages/p00003.yaml:304 |
| P3_PHONE_NUMBER | Text Field | Phone Number |  | PHONE_NUMBER | max 20 |  | f101/readable/application/pages/p00003.yaml:364 |
| P3_HIRE_DATE | Date Picker | Hire Date | yes | HIRE_DATE | YYYY-MM-DD; max 255 |  | f101/readable/application/pages/p00003.yaml:424 |
| P3_JOB_ID | Select List | Job | yes | JOB_ID | JOBS |  | f101/readable/application/pages/p00003.yaml:486 |
| P3_SALARY | Number Field | Salary | yes | SALARY | FML999G999G999G999G990D00; max 255 |  | f101/readable/application/pages/p00003.yaml:550 |
| P3_COMMISSION_PCT | Number Field | Commission % |  | COMMISSION_PCT | max 255 |  | f101/readable/application/pages/p00003.yaml:608 |
| P3_MANAGER_ID | Select List | Manager |  | MANAGER_ID | MANAGERS |  | f101/readable/application/pages/p00003.yaml:665 |
| P3_DEPARTMENT_ID | Select List | Department | yes | DEPARTMENT_ID | DEPARTMENTS |  | f101/readable/application/pages/p00003.yaml:729 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Initialize form Employee Form | Form - Initialization | Before Header |  | Employee Form | f101/readable/application/pages/p00003.yaml:962 |
| Process form Employee Form | Form - Automatic Row Processing (DML) | Processing |  | Employee Form | f101/readable/application/pages/p00003.yaml:975 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  | f101/readable/application/pages/p00003.yaml:997 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00003.yaml:934 |

#### Page 4: Employee Hierarchy

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CONTRACT_ALL | Collapse All | Defined by Dynamic Action: Collapse Tree |  | f101/readable/application/pages/p00004.yaml:165 |
| EXPAND_ALL | Expand All | Defined by Dynamic Action: Expand Tree |  | f101/readable/application/pages/p00004.yaml:189 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| CONTRACT_ALL | Click | Button CONTRACT_ALL | Collapse Tree | f101/readable/application/pages/p00004.yaml:214 |
| EXPAND_ALL | Click | Button EXPAND_ALL | Expand Tree | f101/readable/application/pages/p00004.yaml:245 |

#### Page 5: Employee Details

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| Up | Navigate Up | Redirect to Page in this Application → page 2 |  | f101/readable/application/pages/p00005.yaml:1458 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P5_EMPLOYEE_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1367 |
| P5_FIRST_NAME | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1397 |
| P5_LAST_NAME | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1427 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Select First and Last Name | Execute Code | Before Header |  | EMPLOYEES | f101/readable/application/pages/p00005.yaml:1520 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Expand Tree | Page Load |  | Expand Tree | f101/readable/application/pages/p00005.yaml:1490 |

#### Page 6: Departments

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 6 |  | f101/readable/application/pages/p00006.yaml:756 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P6_ORDER_BY | Select List | Order By | yes |  | STATIC2:Department Name;DEPARTMENT_NAME; default DEPARTMENT_NAME |  | f101/readable/application/pages/p00006.yaml:690 |

#### Page 7: Task Details

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RELEASE | Release | Submit Page | if Expression | f101/readable/application/pages/p00007.yaml:2714 |
| OPEN_DELEGATE_DIALOG | Delegate | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2755 |
| OPEN_PRIORITY_DIALOG | Change Priority | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2794 |
| OPEN_DUE_DIALOG | Change Due Date | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2833 |
| OPEN_REQUEST_INFORMATION_DIALOG | Request Information | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2872 |
| OPEN_SUBMIT_INFORMATION_DIALOG | Submit Information | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2911 |
| OPEN_INVITE_PARTICIPANT_DIALOG | Invite Participant | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2950 |
| OPEN_REMOVE_PARTICIPANT_DIALOG | Remove Participant | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:2989 |
| OPEN_CANCEL_TASK_DIALOG | Cancel Task | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:3028 |
| RENEW | Renew Task | Submit Page | if Expression | f101/readable/application/pages/p00007.yaml:3067 |
| OPEN_EDIT_PARAMETERS_DIALOG | Edit | Defined by Dynamic Action: Open Region | if Expression | f101/readable/application/pages/p00007.yaml:3108 |
| DELEGATE | Delegate | Submit Page |  | f101/readable/application/pages/p00007.yaml:3148 |
| SET_PRIORITY | Change Priority | Submit Page |  | f101/readable/application/pages/p00007.yaml:3176 |
| SET_DUE | Change Due Date | Submit Page |  | f101/readable/application/pages/p00007.yaml:3204 |
| REQUEST_INFORMATION | Request Information | Submit Page |  | f101/readable/application/pages/p00007.yaml:3232 |
| SUBMIT_INFORMATION | Submit Information | Submit Page |  | f101/readable/application/pages/p00007.yaml:3260 |
| INVITE_PARTICIPANT | Invite Participant | Submit Page |  | f101/readable/application/pages/p00007.yaml:3288 |
| REMOVE_PARTICIPANT | Remove Participant | Submit Page |  | f101/readable/application/pages/p00007.yaml:3316 |
| CANCEL_TASK | Cancel Task | Submit Page |  | f101/readable/application/pages/p00007.yaml:3344 |
| UPDATE_PARAMETER | Apply Changes | Submit Page |  | f101/readable/application/pages/p00007.yaml:3374 |
| ADD_COMMENT | Add Comment | Defined by Dynamic Action: Execute Server-side Code, Refresh, Clear, Set Focus |  | f101/readable/application/pages/p00007.yaml:3402 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00007.yaml:3429 |
| CLAIM | Claim Task | Submit Page | if Expression | f101/readable/application/pages/p00007.yaml:3455 |
| REJECT | Reject | Submit Page | if Expression | f101/readable/application/pages/p00007.yaml:3491 |
| APPROVE | Approve | Submit Page | if Expression | f101/readable/application/pages/p00007.yaml:3531 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P7_TASK_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00007.yaml:1923 |
| P7_SUCCESS_MESSAGE | Hidden |  |  |  |  |  | f101/readable/application/pages/p00007.yaml:1953 |
| P7_NEW_OWNER | Select List | New Owner |  |  |  |  | f101/readable/application/pages/p00007.yaml:1983 |
| P7_NEW_PRIORITY | Radio Group | New Priority |  |  | UNIFIED_TASK_LIST.LOV.PRIORITY |  | f101/readable/application/pages/p00007.yaml:2047 |
| P7_NEW_DUE_DATE | Date Picker | New Due Date |  |  | YYYY-MM-DD HH24:MI |  | f101/readable/application/pages/p00007.yaml:2107 |
| P7_REQUEST_TEXT | Textarea | Message |  |  | max 4000 |  | f101/readable/application/pages/p00007.yaml:2173 |
| P7_SUBMIT_TEXT | Textarea | Message |  |  | max 4000 |  | f101/readable/application/pages/p00007.yaml:2231 |
| P7_NEW_POTENTIAL_OWNER | Text Field | New Potential Owner |  |  | max 100 |  | f101/readable/application/pages/p00007.yaml:2289 |
| P7_POTENTIAL_OWNER | Select List | Potential Owner |  |  |  |  | f101/readable/application/pages/p00007.yaml:2346 |
| P7_PARAMETER | Select List | Parameter |  |  |  |  | f101/readable/application/pages/p00007.yaml:2410 |
| P7_NEW_VALUE | Text Field | New Value |  |  | max 100 |  | f101/readable/application/pages/p00007.yaml:2476 |
| P7_ALL_COMMENTS | Checkbox | Include comments from expired tasks |  |  |  | if Rows returned | f101/readable/application/pages/p00007.yaml:2533 |
| P7_COMMENT_TEXT | Textarea | Comment |  |  | max 2000 |  | f101/readable/application/pages/p00007.yaml:2592 |
| P7_ALL_HISTORY | Checkbox | Include history from expired tasks |  |  |  | if Rows returned | f101/readable/application/pages/p00007.yaml:2651 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Claim | Human Task - Manage | Processing | when button CLAIM pressed |  | f101/readable/application/pages/p00007.yaml:4090 |
| Approve | Human Task - Manage | Processing | when button APPROVE pressed |  | f101/readable/application/pages/p00007.yaml:4113 |
| Reject | Human Task - Manage | Processing | when button REJECT pressed |  | f101/readable/application/pages/p00007.yaml:4139 |
| Release | Human Task - Manage | Processing | when button RELEASE pressed |  | f101/readable/application/pages/p00007.yaml:4165 |
| Delegate | Human Task - Manage | Processing | when button DELEGATE pressed |  | f101/readable/application/pages/p00007.yaml:4191 |
| Change Priority | Human Task - Manage | Processing | when button SET_PRIORITY pressed |  | f101/readable/application/pages/p00007.yaml:4218 |
| Change Due Date | Human Task - Manage | Processing | when button SET_DUE pressed |  | f101/readable/application/pages/p00007.yaml:4245 |
| Request Information | Human Task - Manage | Processing | when button REQUEST_INFORMATION pressed |  | f101/readable/application/pages/p00007.yaml:4272 |
| Submit Information | Human Task - Manage | Processing | when button SUBMIT_INFORMATION pressed |  | f101/readable/application/pages/p00007.yaml:4299 |
| Invite Participant | Human Task - Manage | Processing | when button INVITE_PARTICIPANT pressed |  | f101/readable/application/pages/p00007.yaml:4326 |
| Remove Participant | Human Task - Manage | Processing | when button REMOVE_PARTICIPANT pressed |  | f101/readable/application/pages/p00007.yaml:4353 |
| Cancel Task | Human Task - Manage | Processing | when button CANCEL_TASK pressed |  | f101/readable/application/pages/p00007.yaml:4380 |
| Renew Task | Human Task - Manage | Processing | when button RENEW pressed |  | f101/readable/application/pages/p00007.yaml:4406 |
| Update Parameter | Human Task - Manage | Processing | when button UPDATE_PARAMETER pressed |  | f101/readable/application/pages/p00007.yaml:4433 |
| Set Success Message | Execute Code | Processing |  |  | f101/readable/application/pages/p00007.yaml:4461 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE` |  | f101/readable/application/pages/p00007.yaml:4482 |

| validation | type | item | message (verbatim) | condition | source |
|---|---|---|---|---|---|
| New Potential Owner | Item is NOT NULL | P7_NEW_POTENTIAL_OWNER | Please provide a new potential owner | when button INVITE_PARTICIPANT pressed | f101/readable/application/pages/p00007.yaml:4047 |
| New Value | Item is NOT NULL | P7_NEW_VALUE | Please provide a new parameter value | when button UPDATE_PARAMETER pressed | f101/readable/application/pages/p00007.yaml:4068 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Delegate | Click | Button OPEN_DELEGATE_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3571 |
| Change Priority | Click | Button OPEN_PRIORITY_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3602 |
| Change Due Date | Click | Button OPEN_DUE_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3633 |
| Request Information | Click | Button OPEN_REQUEST_INFORMATION_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3664 |
| Submit Information | Click | Button OPEN_SUBMIT_INFORMATION_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3695 |
| Invite Participant | Click | Button OPEN_INVITE_PARTICIPANT_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3726 |
| Remove Participant | Click | Button OPEN_REMOVE_PARTICIPANT_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3757 |
| Open Cancel Task Dialog | Click | Button OPEN_CANCEL_TASK_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3788 |
| Edit Parameters | Click | Button OPEN_EDIT_PARAMETERS_DIALOG | Open Region | f101/readable/application/pages/p00007.yaml:3819 |
| Refresh - Comments | Change | Item(s) P7_ALL_COMMENTS | Refresh | f101/readable/application/pages/p00007.yaml:3850 |
| Refresh - History | Change | Item(s) P7_ALL_HISTORY | Refresh | f101/readable/application/pages/p00007.yaml:3882 |
| Add Comment | Click | Button ADD_COMMENT | Execute Server-side Code, Refresh, Clear, Set Focus, Refresh | f101/readable/application/pages/p00007.yaml:3914 |
| Cancel | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00007.yaml:4019 |

| branch | type | target | source |
|---|---|---|---|
| Reload Dialog | Page or URL (Redirect) | f?p=&APP_ID.:&APP_PAGE_ID.:&APP_SESSION.::&DEBUG.::P7_TASK_ID:&P7_TASK_ID.&success_msg=#SUCCESS_MSG# | f101/readable/application/pages/p00007.yaml:4508 |

#### Page 8: Job Titles

#### Page 9: Charts

#### Page 10: Employee Drill Down

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P10_DEPARTMENT_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00010.yaml:472 |
| P10_JOB_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00010.yaml:502 |

#### Page 11: Locations

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 11 |  | f101/readable/application/pages/p00011.yaml:699 |

#### Page 13: Department Form

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00013.yaml:373 |
| DELETE | Delete | Submit Page (SQL DELETE action) | if Item is NOT NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:399 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action) | if Item is NOT NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:440 |
| CREATE | Create | Submit Page (SQL INSERT action) | if Item is NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:476 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P13_DEPARTMENT_ID | Display Only | Department ID |  | DEPARTMENT_ID |  |  | f101/readable/application/pages/p00013.yaml:132 |
| P13_DEPARTMENT_NAME | Text Field | Department Name | yes | DEPARTMENT_NAME | max 30 |  | f101/readable/application/pages/p00013.yaml:184 |
| P13_MANAGER_ID | Select List | Manager |  | MANAGER_ID | MANAGERS |  | f101/readable/application/pages/p00013.yaml:244 |
| P13_LOCATION_ID | Select List | Location |  | LOCATION_ID | LOCATIONS |  | f101/readable/application/pages/p00013.yaml:308 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Initialize form Department Form | Form - Initialization | Before Header |  | Department Form | f101/readable/application/pages/p00013.yaml:541 |
| Process form Department Form | Form - Automatic Row Processing (DML) | Processing |  | Department Form | f101/readable/application/pages/p00013.yaml:554 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  | f101/readable/application/pages/p00013.yaml:576 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00013.yaml:513 |

#### Page 14: Location Form

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00014.yaml:603 |
| DELETE | Delete | Submit Page (SQL DELETE action) | if Item is NOT NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:629 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action) | if Item is NOT NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:670 |
| CREATE | Create | Submit Page (SQL INSERT action) | if Item is NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:706 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P14_LOCATION_ID | Display Only | Location ID |  | LOCATION_ID |  |  | f101/readable/application/pages/p00014.yaml:132 |
| P14_STREET_ADDRESS | Text Field | Street Address |  | STREET_ADDRESS | max 40 |  | f101/readable/application/pages/p00014.yaml:184 |
| P14_POSTAL_CODE | Text Field | Postal Code |  | POSTAL_CODE | max 12 |  | f101/readable/application/pages/p00014.yaml:244 |
| P14_CITY | Text Field | City | yes | CITY | max 30 |  | f101/readable/application/pages/p00014.yaml:304 |
| P14_STATE_PROVINCE | Text Field | State Province |  | STATE_PROVINCE | max 25 |  | f101/readable/application/pages/p00014.yaml:364 |
| P14_COUNTRY_ID | Select List | Country |  | COUNTRY_ID | COUNTRIES |  | f101/readable/application/pages/p00014.yaml:424 |
| P14_LATITUDE | Number Field | Latitude |  | LATITUDE | max 255 |  | f101/readable/application/pages/p00014.yaml:488 |
| P14_LONGITUDE | Number Field | Longitude |  | LONGITUDE | max 255 |  | f101/readable/application/pages/p00014.yaml:545 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Initialize form Location Form | Form - Initialization | Before Header |  | Location Form | f101/readable/application/pages/p00014.yaml:771 |
| Process form Location Form | Form - Automatic Row Processing (DML) | Processing |  | Location Form | f101/readable/application/pages/p00014.yaml:784 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  | f101/readable/application/pages/p00014.yaml:806 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00014.yaml:743 |

#### Page 15: Requests

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 16 | authorization: Must Not Be Public User | f101/readable/application/pages/p00015.yaml:589 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Requests | Refresh | f101/readable/application/pages/p00015.yaml:624 |

#### Page 16: Request Form

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| UPDATE-BEFORE-SUBMIT | Submit Request | Submit Page (SQL UPDATE action) | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:599 |
| INSERT-BEFORE-SUBMIT | Submit Request | Submit Page (SQL INSERT action) | if Expression `:P16_REQUEST_ID IS NULL`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:636 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00016.yaml:673 |
| DELETE | Delete | Submit Page (SQL DELETE action) | if Item is NOT NULL `P16_REQUEST_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:699 |
| UPDATE | Save Only | Submit Page (SQL UPDATE action) | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:741 |
| INSERT | Save Only | Submit Page (SQL INSERT action) | if Expression `:P16_REQUEST_ID IS NULL`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:778 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P16_REQUEST_ID | Display Only | Request ID |  | REQUEST_ID |  |  | f101/readable/application/pages/p00016.yaml:132 |
| P16_EMPLOYEE_ID | Select List | Employee | yes | EMPLOYEE_ID | EMPLOYEES |  | f101/readable/application/pages/p00016.yaml:184 |
| P16_START_DATE | Date Picker | Start Date | yes | START_DATE | YYYY-MM-DD; max 255 |  | f101/readable/application/pages/p00016.yaml:248 |
| P16_END_DATE | Date Picker | End Date | yes | END_DATE | YYYY-MM-DD; max 255 |  | f101/readable/application/pages/p00016.yaml:310 |
| P16_REASON | Select List | Reason | yes | REASON | STATIC:Maternity Leave;Maternity Leave,Medical Appointment;Medical Appointment,Sick Leave;Sick Leave,Vacation;Vacation |  | f101/readable/application/pages/p00016.yaml:372 |
| P16_STATUS | Display Only | Status |  | STATUS | default Draft |  | f101/readable/application/pages/p00016.yaml:436 |
| P16_CREATED | Display Only | Created |  | CREATED | YYYY-MM-DD HH24:MI:SS |  | f101/readable/application/pages/p00016.yaml:492 |
| P16_UPDATED | Display Only | Updated |  | UPDATED | YYYY-MM-DD HH24:MI:SS |  | f101/readable/application/pages/p00016.yaml:545 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Initialize Form | Form - Initialization | Before Header |  | Request Form | f101/readable/application/pages/p00016.yaml:844 |
| Process Form | Form - Automatic Row Processing (DML) | Processing |  | Request Form | f101/readable/application/pages/p00016.yaml:857 |
| Close Dialog | Close Dialog | Processing |  |  | f101/readable/application/pages/p00016.yaml:879 |
| Request Workflow | Workflow | Processing | if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')` |  | f101/readable/application/pages/p00016.yaml:897 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00016.yaml:816 |

#### Page 17: Calendar

#### Page 18: Workflows

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P18_WORKFLOW_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00018.yaml:925 |
| P18_SORT_BY | Select List | Sort By |  |  | STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON |  | f101/readable/application/pages/p00018.yaml:955 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Refresh - Initiated by Me - Report | Dialog Closed or Canceled | Region My Workflows  - Report | Refresh, Refresh | f101/readable/application/pages/p00018.yaml:1021 |

#### Page 19: Workflow Form

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL_ACTIVITY_AUDIT | Cancel | Defined by Dynamic Action: Close Region |  | f101/readable/application/pages/p00019.yaml:1457 |
| CANCEL_EDIT_VARIABLE | Cancel | Defined by Dynamic Action: Set Value, Close Region |  | f101/readable/application/pages/p00019.yaml:1483 |
| UPDATE_VARIABLE | Apply Changes | Submit Page |  | f101/readable/application/pages/p00019.yaml:1509 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00019.yaml:1537 |
| SUSPEND | Suspend | Submit Page | if Expression | f101/readable/application/pages/p00019.yaml:1563 |
| RESUME | Resume | Submit Page | if Expression | f101/readable/application/pages/p00019.yaml:1601 |
| TERMINATE | Terminate | Submit Page | if Expression | f101/readable/application/pages/p00019.yaml:1639 |
| RETRY | Retry | Submit Page | if Expression | f101/readable/application/pages/p00019.yaml:1677 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P19_WORKFLOW_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1229 |
| P19_ACTIVITY_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1259 |
| P19_VARIABLE_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1289 |
| P19_VARIABLE_LABEL | Display Only | Variable |  |  |  |  | f101/readable/application/pages/p00019.yaml:1319 |
| P19_CURRENT_VALUE | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1368 |
| P19_NEW_VALUE | Textarea | New Value |  |  | max 4000 |  | f101/readable/application/pages/p00019.yaml:1398 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Update Variable | Execute Code | Processing | when button UPDATE_VARIABLE pressed |  | f101/readable/application/pages/p00019.yaml:2081 |
| Suspend | Workflow | Processing | when button SUSPEND pressed |  | f101/readable/application/pages/p00019.yaml:2114 |
| Resume | Workflow | Processing | when button RESUME pressed |  | f101/readable/application/pages/p00019.yaml:2140 |
| Terminate | Workflow | Processing | when button TERMINATE pressed |  | f101/readable/application/pages/p00019.yaml:2166 |
| Retry | Workflow | Processing | when button RETRY pressed |  | f101/readable/application/pages/p00019.yaml:2192 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `UPDATE_VARIABLE` |  | f101/readable/application/pages/p00019.yaml:2218 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Activity Audit | Click | jQuery Selector a.audit | Open Region, Set Value, Refresh | f101/readable/application/pages/p00019.yaml:1716 |
| Cancel Activity Audit | Click | Button CANCEL_ACTIVITY_AUDIT | Close Region | f101/readable/application/pages/p00019.yaml:1785 |
| Edit Variable | Click | jQuery Selector a.variable | Open Region, Disable, Set Value, Set Value, Set Value, Set Focus | f101/readable/application/pages/p00019.yaml:1816 |
| Cancel Edit Variable | Click | Button CANCEL_EDIT_VARIABLE | Set Value, Close Region | f101/readable/application/pages/p00019.yaml:1949 |
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00019.yaml:2002 |
| Disable/Enable Update Button | Key Release | Item(s) P19_NEW_VALUE | Enable, Disable | f101/readable/application/pages/p00019.yaml:2029 |

#### Page 21: Tasks

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P21_TASK_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00021.yaml:1143 |
| P21_SORT_BY | Select List | Sort by |  |  | STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON |  | f101/readable/application/pages/p00021.yaml:1173 |
| P21_SHOW_EXPIRED | Checkbox | Show expired tasks |  |  |  |  | f101/readable/application/pages/p00021.yaml:1238 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Show Success Message | Dialog Closed or Canceled | jQuery Selector body | Execute JavaScript Code | f101/readable/application/pages/p00021.yaml:1293 |
| Claim | Click | jQuery Selector a.claim | Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh | f101/readable/application/pages/p00021.yaml:1326 |
| Approve | Click | jQuery Selector a.approve | Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh | f101/readable/application/pages/p00021.yaml:1435 |
| Reject | Click | jQuery Selector a.reject | Set Value, Execute Server-side Code, Execute JavaScript Code, Refresh, Refresh | f101/readable/application/pages/p00021.yaml:1544 |
| Refresh - My Tasks - Report | Dialog Closed or Canceled | Region My Tasks - Report | Refresh, Refresh, Refresh, Refresh | f101/readable/application/pages/p00021.yaml:1653 |
| Refresh - My Tasks - Report | Change | Item(s) P21_SHOW_EXPIRED | Refresh, Refresh, Refresh, Refresh | f101/readable/application/pages/p00021.yaml:1699 |

#### Page 22: Quick Edit

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Quick Edit - Save Interactive Grid Data | Interactive Grid - Automatic Row Processing (DML) | Processing |  |  | f101/readable/application/pages/p00022.yaml:839 |

#### Page 9999: Login Page

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| LOGIN | Sign In | Submit Page |  | f101/readable/application/pages/p09999.yaml:252 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P9999_USERNAME | Text Field | Username |  |  | max 100 |  | f101/readable/application/pages/p09999.yaml:83 |
| P9999_PASSWORD | Password | Password |  |  | max 100 |  | f101/readable/application/pages/p09999.yaml:144 |
| P9999_REMEMBER | Checkbox | Remember username |  |  |  | if Expression `apex_authentication.persistent_cookies_enabled` | f101/readable/application/pages/p09999.yaml:198 |

| process | type | point | condition | tables / DML | source |
|---|---|---|---|---|---|
| Login | Invoke API | Processing |  |  | f101/readable/application/pages/p09999.yaml:281 |
| Set Username Cookie | Invoke API | Processing |  |  | f101/readable/application/pages/p09999.yaml:353 |
| Get Username Cookie | Execute Code | Before Header |  |  | f101/readable/application/pages/p09999.yaml:410 |
| Clear Page(s) Cache | Clear Session State | Processing |  |  | f101/readable/application/pages/p09999.yaml:429 |

<!-- /GEN:page-details -->

### 2.2 Navigation map (f101, generated)

Every link target found in buttons, branches, report/card links, chart series links, list
entries and breadcrumbs.

<!-- GEN:navmap -->
| from | to page | via | source |
|---|---|---|---|
| application | 1 | application HR APP | f101/readable/application/f101.yaml:85 |
| 1 | 10 | region.series Employee Distribution | f101/readable/application/pages/p00001.yaml:149 |
| 1 | 10 | region.series Employee Distribution | f101/readable/application/pages/p00001.yaml:788 |
| 2 | 5 | region.column DETAILS | f101/readable/application/pages/p00002.yaml:274 |
| 2 | 3 | region.column EDIT | f101/readable/application/pages/p00002.yaml:324 |
| 2 | 3 | button CREATE | f101/readable/application/pages/p00002.yaml:844 |
| 4 | 5 | region Hierarchy | f101/readable/application/pages/p00004.yaml:153 |
| 5 | 5 | region Hierarchy | f101/readable/application/pages/p00005.yaml:1355 |
| 5 | 2 | button Up | f101/readable/application/pages/p00005.yaml:1485 |
| 6 | 13 | region.action Full Card | f101/readable/application/pages/p00006.yaml:202 |
| 6 | 6 | button RESET | f101/readable/application/pages/p00006.yaml:785 |
| 11 | 14 | region.layer Locations | f101/readable/application/pages/p00011.yaml:207 |
| 11 | 11 | button RESET | f101/readable/application/pages/p00011.yaml:728 |
| 15 | 16 | region Requests | f101/readable/application/pages/p00015.yaml:90 |
| 15 | 16 | button CREATE | f101/readable/application/pages/p00015.yaml:615 |
| 18 | 19 | region.action Title Link | f101/readable/application/pages/p00018.yaml:919 |
| menu:Navigation Menu | 9 | list.entry Charts | f101/readable/application/shared_components/lists.yaml:34 |
| menu:Navigation Menu | 8 | list.entry Job Titles | f101/readable/application/shared_components/lists.yaml:61 |
| menu:Navigation Menu | 11 | list.entry Locations | f101/readable/application/shared_components/lists.yaml:89 |
| menu:Navigation Menu | 15 | list.entry Requests | f101/readable/application/shared_components/lists.yaml:117 |
| menu:Navigation Menu | 17 | list.entry Calendar | f101/readable/application/shared_components/lists.yaml:145 |
| menu:Navigation Menu | 22 | list.entry Quick Edit | f101/readable/application/shared_components/lists.yaml:173 |
| menu:Navigation Menu | 1 | list.entry Home | f101/readable/application/shared_components/lists.yaml:198 |
| menu:Navigation Menu | 2 | list.entry Employees | f101/readable/application/shared_components/lists.yaml:226 |
| menu:Navigation Menu | 4 | list.entry Hierarchy | f101/readable/application/shared_components/lists.yaml:254 |
| menu:Navigation Menu | 6 | list.entry Departments | f101/readable/application/shared_components/lists.yaml:281 |
| menu:Navigation Menu | 18 | list.entry Workflows | f101/readable/application/shared_components/lists.yaml:309 |
| menu:Navigation Menu | 21 | list.entry Tasks | f101/readable/application/shared_components/lists.yaml:340 |
| breadcrumb.entry | 9 | breadcrumb.entry Charts | f101/readable/application/shared_components/breadcrumbs.yaml:23 |
| breadcrumb.entry | 5 | breadcrumb.entry &P5_FIRST_NAME. &P5_LAST_NAME. | f101/readable/application/shared_components/breadcrumbs.yaml:37 |
| breadcrumb.entry | 8 | breadcrumb.entry Job Titles | f101/readable/application/shared_components/breadcrumbs.yaml:51 |
| breadcrumb.entry | 11 | breadcrumb.entry Locations | f101/readable/application/shared_components/breadcrumbs.yaml:68 |
| breadcrumb.entry | 15 | breadcrumb.entry Requests | f101/readable/application/shared_components/breadcrumbs.yaml:82 |
| breadcrumb.entry | 17 | breadcrumb.entry Calendar | f101/readable/application/shared_components/breadcrumbs.yaml:99 |
| breadcrumb.entry | 22 | breadcrumb.entry Quick Edit | f101/readable/application/shared_components/breadcrumbs.yaml:116 |
| breadcrumb.entry | 1 | breadcrumb.entry Home | f101/readable/application/shared_components/breadcrumbs.yaml:130 |
| breadcrumb.entry | 2 | breadcrumb.entry Employees | f101/readable/application/shared_components/breadcrumbs.yaml:144 |
| breadcrumb.entry | 4 | breadcrumb.entry Hierarchy | f101/readable/application/shared_components/breadcrumbs.yaml:161 |
| breadcrumb.entry | 6 | breadcrumb.entry Departments | f101/readable/application/shared_components/breadcrumbs.yaml:175 |
| breadcrumb.entry | 18 | breadcrumb.entry Workflows | f101/readable/application/shared_components/breadcrumbs.yaml:192 |
| breadcrumb.entry | 21 | breadcrumb.entry Tasks | f101/readable/application/shared_components/breadcrumbs.yaml:209 |
| task-definition | 7 | task-definition Request Approval | f101/readable/application/shared_components/task_definitions.yaml:14 |
<!-- /GEN:navmap -->

<!-- GEN:nav-mermaid -->
```mermaid
flowchart LR
  P1["1 Home"]
  P2["2 Employees"]
  P3["3 Employee Form"]
  P4["4 Employee Hierarchy"]
  P5["5 Employee Details"]
  P6["6 Departments"]
  P7["7 Task Details"]
  P8["8 Job Titles"]
  P9["9 Charts"]
  P10["10 Employee Drill Down"]
  P11["11 Locations"]
  P13["13 Department Form"]
  P14["14 Location Form"]
  P15["15 Requests"]
  P16["16 Request Form"]
  P17["17 Calendar"]
  P18["18 Workflows"]
  P19["19 Workflow Form"]
  P21["21 Tasks"]
  P22["22 Quick Edit"]
  P9999["9999 Login Page"]
  MENU(["Navigation Menu"])
  P1 --> P10
  P2 --> P5
  P2 --> P3
  P4 --> P5
  P5 --> P2
  P6 --> P13
  P11 --> P14
  P15 --> P16
  P18 --> P19
  MENU --> P9
  MENU --> P8
  MENU --> P11
  MENU --> P15
  MENU --> P17
  MENU --> P22
  MENU --> P1
  MENU --> P2
  MENU --> P4
  MENU --> P6
  MENU --> P18
  MENU --> P21
```
<!-- /GEN:nav-mermaid -->

Pages not reachable from any link: page 0 (global page, rendered on every page) and 9999 (login,
reached by the authentication scheme). Modal dialogs (3, 7, 13, 14, 16, 22, 10 where marked
modal) are opened from their parent report and close back to it.

## 3. Shared components

Application items, application processes and application computations: **none** in either
export (no such files under `shared_components/`, none in `fNNN.yaml`). Navigation bar entries are
the "Navigation Bar" list in 3.2 (Install App, `&APP_USER.`, Sign Out).

### 3.1 LOVs (generated)

<!-- GEN:lovs -->
| LOV | source type | query / table | return / display | used by (f101) | source |
|---|---|---|---|---|---|
| MANAGERS | SQL Query | SELECT employee_id, first_name \|\| ' ' \|\| last_name as first_and_last_name FROM employees ; | EMPLOYEE_ID / FIRST_AND_LAST_NAME | p2 region.column:MANAGER_ID, p3 P3_MANAGER_ID, p5 region.column:MANAGER_ID, p5 region.column:MANAGER_ID, p13 P13_MANAGER_ID, p22 region.column:MANAGER_ID | f101/readable/application/shared_components/lovs.yaml:2 |
| LOCATIONS | SQL Query | select l.street_address \|\| nvl2(l.postal_code, ', ' \|\| l.postal_code, null) \|\| ', ' \|\| l.city \|\| nvl2(l.state_province, ', ' \|\| l.state_province, null) \|\| ', ' | RETURN_VALUE / DISPLAY_VALUE | p13 P13_LOCATION_ID | f101/readable/application/shared_components/lovs.yaml:27 |
| COUNTRIES | Table / View | COUNTRIES | COUNTRY_ID / COUNTRY_NAME | p14 P14_COUNTRY_ID | f101/readable/application/shared_components/lovs.yaml:55 |
| EMPLOYEES | SQL Query | SELECT employee_id as id, first_name \|\| ' ' \|\| last_name as name FROM employees | ID / NAME | p15 region.column:EMPLOYEE_ID, p16 P16_EMPLOYEE_ID | f101/readable/application/shared_components/lovs.yaml:75 |
| JOBS | Table / View | JOBS | JOB_ID / JOB_TITLE | p2 region.column:JOB_ID, p3 P3_JOB_ID, p5 region.column:JOB_ID, p10 region.column:JOB_ID, p22 region.column:JOB_ID | f101/readable/application/shared_components/lovs.yaml:100 |
| DEPARTMENTS | Table / View | DEPARTMENTS | DEPARTMENT_ID / DEPARTMENT_NAME | p2 region.column:DEPARTMENT_ID, p3 P3_DEPARTMENT_ID, p5 region.column:DEPARTMENT_ID, p10 region.column:DEPARTMENT_ID, p22 region.column:DEPARTMENT_ID | f101/readable/application/shared_components/lovs.yaml:120 |
| UNIFIED_TASK_LIST.LOV.PRIORITY | SQL Query | select disp, val from table ( apex_approval.get_lov_priority ) order by insert_order | VAL / DISP | p7 P7_NEW_PRIORITY, p21 region.facet:P21_PRIORITY, p21 region.filter:P21_PRIORITY | f101/readable/application/shared_components/lovs.yaml:140 |
| WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | SQL Query | select disp, val from table ( apex_workflow.get_lov_workflow_state ) order by insert_order | VAL / DISP | p18 region.facet:P18_STATE, p18 region.filter:P18_STATE | f101/readable/application/shared_components/lovs.yaml:162 |
| WORKFLOW_CONSOLE.LOV.INITIATED | Static | Last hour, Last 24 hours, Last 7 days, Last 30 days, Older than 30 days | / | p18 region.facet:P18_INITIATED, p18 region.filter:P18_INITIATED | f101/readable/application/shared_components/lovs.yaml:184 |
| UNIFIED_TASK_LIST.LOV.DUE | Static | Overdue, Next hour, Next 24 hours, Next 7 days, Next 30 days, More than 30 days | / | p21 region.facet:P21_DUE, p21 region.filter:P21_DUE | f101/readable/application/shared_components/lovs.yaml:231 |
| UNIFIED_TASK_LIST.LOV.TYPE | SQL Query | select disp, val from table ( apex_approval.get_lov_type ) order by insert_order | VAL / DISP | p21 region.facet:P21_TYPE, p21 region.filter:P21_TYPE | f101/readable/application/shared_components/lovs.yaml:285 |
| UNIFIED_TASK_LIST.LOV.STATE | SQL Query | select disp, val from table ( apex_approval.get_lov_state ) order by insert_order | VAL / DISP | p21 region.facet:P21_STATE, p21 region.filter:P21_STATE | f101/readable/application/shared_components/lovs.yaml:307 |
| UNIFIED_TASK_LIST.LOV.INITIATED | Static | Last hour, Last 24 hours, Last 7 days, Last 30 days, Older than 30 days | / | p21 region.facet:P21_INITIATED, p21 region.filter:P21_INITIATED | f101/readable/application/shared_components/lovs.yaml:329 |

Inline (page-level) LOVs:

| page | item | type | values / query | source |
|---|---|---|---|---|
| 6 | P6_REGION_NAME | Distinct Values |  | f101/readable/application/pages/p00006.yaml:271 |
| 6 | P6_COUNTRY_ID | Distinct Values |  | f101/readable/application/pages/p00006.yaml:318 |
| 6 | P6_CITY | Distinct Values |  | f101/readable/application/pages/p00006.yaml:387 |
| 6 | P6_STATE_PROVINCE | Distinct Values |  | f101/readable/application/pages/p00006.yaml:434 |
| 6 | P6_ORDER_BY | Static Values | STATIC2:Department Name;DEPARTMENT_NAME | f101/readable/application/pages/p00006.yaml:728 |
| 7 | P7_NEW_OWNER | SQL Query | select disp, val from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) ) | f101/readable/application/pages/p00007.yaml:2021 |
| 7 | P7_POTENTIAL_OWNER | SQL Query | select disp, val from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) ) | f101/readable/application/pages/p00007.yaml:2384 |
| 7 | P7_PARAMETER | SQL Query | select param_label, param_static_id from apex_task_parameters where task_id = :P7_TASK_ID and is_updatable = 'Y' | f101/readable/application/pages/p00007.yaml:2448 |
| 11 | P11_CITY | Distinct Values |  | f101/readable/application/pages/p00011.yaml:280 |
| 11 | P11_STATE_PROVINCE | Distinct Values |  | f101/readable/application/pages/p00011.yaml:327 |
| 11 | P11_COUNTRY_ID | Distinct Values |  | f101/readable/application/pages/p00011.yaml:374 |
| 11 | P11_DEPARTMENT_NAME | Distinct Values |  | f101/readable/application/pages/p00011.yaml:421 |
| 16 | P16_REASON | Static Values | STATIC:Maternity Leave;Maternity Leave,Medical Appointment;Medical Appointment,Sick Leave;Sick Leave,Vacation;Vacation | f101/readable/application/pages/p00016.yaml:410 |
| 18 | P18_TYPE | Distinct Values |  | f101/readable/application/pages/p00018.yaml:159 |
| 18 | P18_APPLICATION | Distinct Values |  | f101/readable/application/pages/p00018.yaml:249 |
| 18 | P18_INITIATOR | Distinct Values |  | f101/readable/application/pages/p00018.yaml:294 |
| 18 | P18_SORT_BY | Static Values | STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON | f101/readable/application/pages/p00018.yaml:994 |
| 21 | P21_CATEGORY | Distinct Values |  | f101/readable/application/pages/p00021.yaml:248 |
| 21 | P21_OUTCOME | Distinct Values |  | f101/readable/application/pages/p00021.yaml:383 |
| 21 | P21_APPLICATION | Distinct Values |  | f101/readable/application/pages/p00021.yaml:428 |
| 21 | P21_INITIATOR | Distinct Values |  | f101/readable/application/pages/p00021.yaml:473 |
| 21 | P21_SORT_BY | Static Values | STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON | f101/readable/application/pages/p00021.yaml:1212 |
<!-- /GEN:lovs -->

### 3.2 Lists, navigation menu (generated)

<!-- GEN:lists -->
| list | entry | target | authorization / condition | source |
|---|---|---|---|---|
| Navigation Menu | Charts | f?p=&APP_ID.:9:&SESSION.::&DEBUG.:::: (page 9) |  | f101/readable/application/shared_components/lists.yaml:14 |
| Navigation Menu | Job Titles | f?p=&APP_ID.:8:&SESSION.::&DEBUG.:::: (page 8) |  | f101/readable/application/shared_components/lists.yaml:42 |
| Navigation Menu | Locations | f?p=&APP_ID.:11:&SESSION.::&DEBUG.:::: (page 11) |  | f101/readable/application/shared_components/lists.yaml:69 |
| Navigation Menu | Requests | f?p=&APP_ID.:15:&SESSION.::&DEBUG.:::: (page 15) |  | f101/readable/application/shared_components/lists.yaml:97 |
| Navigation Menu | Calendar | f?p=&APP_ID.:17:&APP_SESSION.::&DEBUG.::: (page 17) |  | f101/readable/application/shared_components/lists.yaml:125 |
| Navigation Menu | Quick Edit | f?p=&APP_ID.:22:&APP_SESSION.::&DEBUG.::: (page 22) |  | f101/readable/application/shared_components/lists.yaml:153 |
| Navigation Menu | Home | f?p=&APP_ID.:1:&APP_SESSION.::&DEBUG.::: (page 1) |  | f101/readable/application/shared_components/lists.yaml:181 |
| Navigation Menu | Employees | f?p=&APP_ID.:2:&APP_SESSION.::&DEBUG.::: (page 2) |  | f101/readable/application/shared_components/lists.yaml:206 |
| Navigation Menu | Hierarchy | f?p=&APP_ID.:4:&APP_SESSION.::&DEBUG.::: (page 4) |  | f101/readable/application/shared_components/lists.yaml:234 |
| Navigation Menu | Departments | f?p=&APP_ID.:6:&APP_SESSION.::&DEBUG.::: (page 6) |  | f101/readable/application/shared_components/lists.yaml:262 |
| Navigation Menu | Workflows | f?p=&APP_ID.:18:&SESSION.::&DEBUG.:::: (page 18) | authorization: Admin Auth Scheme | f101/readable/application/shared_components/lists.yaml:289 |
| Navigation Menu | Tasks | f?p=&APP_ID.:21:&SESSION.::&DEBUG.:::: (page 21) | authorization: Admin Auth Scheme | f101/readable/application/shared_components/lists.yaml:320 |
| Navigation Bar | Install App | #action$a-pwa-install |  | f101/readable/application/shared_components/lists.yaml:363 |
| Navigation Bar | &APP_USER. | # |  | f101/readable/application/shared_components/lists.yaml:387 |
| Navigation Bar | --- | separator | if User is Authenticated (not public) | f101/readable/application/shared_components/lists.yaml:411 |
| Navigation Bar | Sign Out | &LOGOUT_URL. | if User is Authenticated (not public) | f101/readable/application/shared_components/lists.yaml:435 |
<!-- /GEN:lists -->

### 3.3 Breadcrumbs (generated)

<!-- GEN:breadcrumbs -->
| breadcrumb entry | parent | page | source |
|---|---|---|---|
| Charts | Job Titles | 9 | f101/readable/application/shared_components/breadcrumbs.yaml:8 |
| &P5_FIRST_NAME. &P5_LAST_NAME. |  | 5 | f101/readable/application/shared_components/breadcrumbs.yaml:25 |
| Job Titles |  | 8 | f101/readable/application/shared_components/breadcrumbs.yaml:39 |
| Locations | Departments | 11 | f101/readable/application/shared_components/breadcrumbs.yaml:53 |
| Requests |  | 15 | f101/readable/application/shared_components/breadcrumbs.yaml:70 |
| Calendar | Requests | 17 | f101/readable/application/shared_components/breadcrumbs.yaml:84 |
| Quick Edit | Employees | 22 | f101/readable/application/shared_components/breadcrumbs.yaml:101 |
| Home |  | 1 | f101/readable/application/shared_components/breadcrumbs.yaml:118 |
| Employees |  | 2 | f101/readable/application/shared_components/breadcrumbs.yaml:132 |
| Hierarchy | Employees | 4 | f101/readable/application/shared_components/breadcrumbs.yaml:146 |
| Departments |  | 6 | f101/readable/application/shared_components/breadcrumbs.yaml:163 |
| Workflows | Requests | 18 | f101/readable/application/shared_components/breadcrumbs.yaml:177 |
| Tasks | Requests | 21 | f101/readable/application/shared_components/breadcrumbs.yaml:194 |
<!-- /GEN:breadcrumbs -->

### 3.4 Templates (Universal Theme 42) and static files (generated)

<!-- GEN:templates -->
| kind | name | source |
|---|---|---|
| breadcrumb-template | Breadcrumb | f101/readable/application/shared_components/theme_42/breadcrumb_templates.yaml:2 |
| button-template | Icon | f101/readable/application/shared_components/theme_42/button_templates.yaml:2 |
| button-template | Text | f101/readable/application/shared_components/theme_42/button_templates.yaml:57 |
| button-template | Text with Icon | f101/readable/application/shared_components/theme_42/button_templates.yaml:75 |
| classic-report-template | Alerts | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:2 |
| classic-report-template | Badge List | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:66 |
| classic-report-template | Cards | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:373 |
| classic-report-template | Comments | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:800 |
| classic-report-template | Content Row | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:931 |
| classic-report-template | Contextual Info | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1138 |
| classic-report-template | Media List | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1236 |
| classic-report-template | Search Results | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1533 |
| classic-report-template | Standard | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1634 |
| classic-report-template | Timeline | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1847 |
| classic-report-template | Value Attribute Pairs - Colu | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1969 |
| classic-report-template | Value Attribute Pairs - Row | f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:2159 |
| field-template | Hidden | f101/readable/application/shared_components/theme_42/field_templates.yaml:2 |
| field-template | Optional | f101/readable/application/shared_components/theme_42/field_templates.yaml:41 |
| field-template | Optional - Above | f101/readable/application/shared_components/theme_42/field_templates.yaml:81 |
| field-template | Optional - Floating | f101/readable/application/shared_components/theme_42/field_templates.yaml:120 |
| field-template | Required | f101/readable/application/shared_components/theme_42/field_templates.yaml:159 |
| field-template | Required - Above | f101/readable/application/shared_components/theme_42/field_templates.yaml:245 |
| field-template | Required - Floating | f101/readable/application/shared_components/theme_42/field_templates.yaml:331 |
| legacy-calendar-template | Calendar | f101/readable/application/shared_components/theme_42/legacy_calendar_templates.yaml:2 |
| list-template | Top Navigation Tabs | f101/readable/application/shared_components/theme_42/list_templates.yaml:2 |
| list-template | Top Navigation Mega Menu | f101/readable/application/shared_components/theme_42/list_templates.yaml:140 |
| list-template | Wizard Progress | f101/readable/application/shared_components/theme_42/list_templates.yaml:409 |
| list-template | Menu Bar | f101/readable/application/shared_components/theme_42/list_templates.yaml:532 |
| list-template | Badge List | f101/readable/application/shared_components/theme_42/list_templates.yaml:658 |
| list-template | Media List | f101/readable/application/shared_components/theme_42/list_templates.yaml:981 |
| list-template | Side Navigation Menu | f101/readable/application/shared_components/theme_42/list_templates.yaml:1252 |
| list-template | Top Navigation Menu | f101/readable/application/shared_components/theme_42/list_templates.yaml:1496 |
| list-template | Navigation Bar | f101/readable/application/shared_components/theme_42/list_templates.yaml:1622 |
| list-template | Cards | f101/readable/application/shared_components/theme_42/list_templates.yaml:1700 |
| list-template | Tabs | f101/readable/application/shared_components/theme_42/list_templates.yaml:2145 |
| list-template | Menu Popup | f101/readable/application/shared_components/theme_42/list_templates.yaml:2315 |
| list-template | Links List | f101/readable/application/shared_components/theme_42/list_templates.yaml:2406 |
| page-template | Drawer | f101/readable/application/shared_components/theme_42/page_templates.yaml:2 |
| page-template | Marquee | f101/readable/application/shared_components/theme_42/page_templates.yaml:313 |
| page-template | Modal Dialog | f101/readable/application/shared_components/theme_42/page_templates.yaml:729 |
| page-template | Login | f101/readable/application/shared_components/theme_42/page_templates.yaml:963 |
| page-template | Wizard Modal Dialog | f101/readable/application/shared_components/theme_42/page_templates.yaml:1233 |
| page-template | Left Side Column | f101/readable/application/shared_components/theme_42/page_templates.yaml:1464 |
| page-template | Right Side Column | f101/readable/application/shared_components/theme_42/page_templates.yaml:1856 |
| page-template | Left and Right Side Columns | f101/readable/application/shared_components/theme_42/page_templates.yaml:2252 |
| page-template | Minimal (No Navigation) | f101/readable/application/shared_components/theme_42/page_templates.yaml:2666 |
| page-template | Standard | f101/readable/application/shared_components/theme_42/page_templates.yaml:3040 |
| popup-lov-template | Search Dialog | f101/readable/application/shared_components/theme_42/popup_lov_templates.yaml:2 |
| region-template | Alert | f101/readable/application/shared_components/theme_42/region_templates.yaml:2 |
| region-template | Blank with Attributes | f101/readable/application/shared_components/theme_42/region_templates.yaml:259 |
| region-template | Blank with Attributes (No Grid) | f101/readable/application/shared_components/theme_42/region_templates.yaml:276 |
| region-template | Buttons Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:293 |
| region-template | Cards Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:402 |
| region-template | Carousel Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:494 |
| region-template | Collapsible | f101/readable/application/shared_components/theme_42/region_templates.yaml:964 |
| region-template | Content Block | f101/readable/application/shared_components/theme_42/region_templates.yaml:1505 |
| region-template | Hero | f101/readable/application/shared_components/theme_42/region_templates.yaml:1708 |
| region-template | Image | f101/readable/application/shared_components/theme_42/region_templates.yaml:1865 |
| region-template | Inline Dialog | f101/readable/application/shared_components/theme_42/region_templates.yaml:2174 |
| region-template | Inline Drawer | f101/readable/application/shared_components/theme_42/region_templates.yaml:2351 |
| region-template | Inline Popup | f101/readable/application/shared_components/theme_42/region_templates.yaml:2534 |
| region-template | Interactive Report | f101/readable/application/shared_components/theme_42/region_templates.yaml:2789 |
| region-template | Item Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:2852 |
| region-template | Login | f101/readable/application/shared_components/theme_42/region_templates.yaml:2963 |
| region-template | Search Results Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:3055 |
| region-template | Standard | f101/readable/application/shared_components/theme_42/region_templates.yaml:3187 |
| region-template | Tabs Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:3715 |
| region-template | Title Bar | f101/readable/application/shared_components/theme_42/region_templates.yaml:3837 |
| region-template | Wizard Container | f101/readable/application/shared_components/theme_42/region_templates.yaml:3954 |
| theme | Universal Theme | f101/readable/application/shared_components/theme_42/universal_theme.yaml:3 |

Static application files:

| file | mime type | source |
|---|---|---|
| icons/app-icon-32.png | image/png | f101/readable/application/shared_components/app_static_files.yaml:2 |
| icons/app-icon-192.png | image/png | f101/readable/application/shared_components/app_static_files.yaml:11 |
| icons/app-icon-512.png | image/png | f101/readable/application/shared_components/app_static_files.yaml:20 |
| icons/app-icon-256-rounded.p | image/png | f101/readable/application/shared_components/app_static_files.yaml:29 |
| icons/app-icon-144-rounded.p | image/png | f101/readable/application/shared_components/app_static_files.yaml:38 |
<!-- /GEN:templates -->

## 4. Authentication and authorization

### 4.1 Authentication schemes and ACL roles (generated)

<!-- GEN:auth -->
| authentication scheme | type | settings | current? | source |
|---|---|---|---|---|
| No Authentication | No Authentication | type=No Authentication; username=nobody | no | f101/readable/application/shared_components/authentications.yaml:2 |
| Oracle APEX Accounts | Oracle APEX Accounts | type=Oracle APEX Accounts | yes | f101/readable/application/shared_components/authentications.yaml:20 |
| JWT | Custom | type=Custom; sentry-function-name=validate_token; enable-legacy-authentication-attributes=false | no | f101/readable/application/shared_components/authentications.yaml:40 |

| ACL role | static id | source |
|---|---|---|
| Admin Role | ADMIN_ROLE | f101/readable/application/shared_components/acl_roles.yaml:2 |
| User Role | USER_ROLE | f101/readable/application/shared_components/acl_roles.yaml:13 |
<!-- /GEN:auth -->

### 4.2 Authorization schemes and every use (generated)

<!-- GEN:authz -->
| scheme | type | exact definition | evaluation | source |
|---|---|---|---|---|
| Admin Auth Scheme | Is In Role or Group | Application Role: Admin Role |  | f101/readable/application/shared_components/authorizations.yaml:2 |
| User Auth Scheme | Is In Role or Group | Application Role: Admin Role,User Role |  | f101/readable/application/shared_components/authorizations.yaml:20 |

Usage of authorization schemes (every reference in f101):

| scheme | page | component | source |
|---|---|---|---|
| Must Not Be Public User | 2 | region.column:EDIT | f101/readable/application/pages/p00002.yaml:349 |
| Must Not Be Public User | 3 | button:DELETE | f101/readable/application/pages/p00003.yaml:859 |
| Must Not Be Public User | 3 | button:SAVE | f101/readable/application/pages/p00003.yaml:895 |
| Must Not Be Public User | 3 | button:CREATE | f101/readable/application/pages/p00003.yaml:931 |
| Must Not Be Public User | 13 | button:DELETE | f101/readable/application/pages/p00013.yaml:438 |
| Must Not Be Public User | 13 | button:SAVE | f101/readable/application/pages/p00013.yaml:474 |
| Must Not Be Public User | 13 | button:CREATE | f101/readable/application/pages/p00013.yaml:510 |
| Must Not Be Public User | 14 | button:DELETE | f101/readable/application/pages/p00014.yaml:668 |
| Must Not Be Public User | 14 | button:SAVE | f101/readable/application/pages/p00014.yaml:704 |
| Must Not Be Public User | 14 | button:CREATE | f101/readable/application/pages/p00014.yaml:740 |
| Must Not Be Public User | 15 | button:CREATE | f101/readable/application/pages/p00015.yaml:621 |
| Must Not Be Public User | 16 | button:UPDATE-BEFORE-SUBMIT | f101/readable/application/pages/p00016.yaml:634 |
| Must Not Be Public User | 16 | button:INSERT-BEFORE-SUBMIT | f101/readable/application/pages/p00016.yaml:671 |
| Must Not Be Public User | 16 | button:DELETE | f101/readable/application/pages/p00016.yaml:739 |
| Must Not Be Public User | 16 | button:UPDATE | f101/readable/application/pages/p00016.yaml:776 |
| Must Not Be Public User | 16 | button:INSERT | f101/readable/application/pages/p00016.yaml:813 |
| Admin Auth Scheme | menu | list entry Workflows | f101/readable/application/shared_components/lists.yaml:289 |
| Admin Auth Scheme | menu | list entry Tasks | f101/readable/application/shared_components/lists.yaml:320 |
<!-- /GEN:authz -->

### 4.3 Roles ADMIN, MANAGER, EMPLOYEE

The export does **not** define ADMIN, MANAGER or EMPLOYEE. It defines two application roles
(`acl_roles.yaml`): `Admin Role` (static id `ADMIN_ROLE`) and `User Role` (`USER_ROLE`), and two
schemes: `Admin Auth Scheme` = in role `Admin Role`; `User Auth Scheme` = in role
`Admin Role, User Role`. What the export lets each actor do:

| actor in the export | may do (evidence) |
|---|---|
| anonymous (public user), f101 only | open the 16 pages marked `Page Is Public` and read their data; every create/edit/delete/submit button and edit link is hidden by the built-in `Must Not Be Public User` (section 4.2) |
| any authenticated user | everything an anonymous user may, plus all buttons/links guarded by `Must Not Be Public User`: create, edit, delete employees, departments, locations, requests; submit a request (starts the workflow) |
| `Admin Role` | additionally sees the "Workflows" (p18) and "Tasks" (p21) menu entries via `Admin Auth Scheme`; pages 18, 19, 21, 7 themselves have no page authorization, so the URL is reachable by any user and the APEX engine filters the data |
| `User Role` | nothing beyond an authenticated user: `User Auth Scheme` (Admin Role, User Role) is defined but referenced by no component |
| task potential owners `HR_DEV` (f101 only), `HR_ADMIN`, `ALICE` (user names) | approve/reject Request Approval tasks (p7, p21) |
| task/workflow business administrators `HR_DEV` (f101), `HR_ADMIN`, `ALICE`; workflow owner `ALICE`; workflow administrator `HR_ADMIN` | administer tasks and workflow instances (p7 actions, p19 actions), enforced by the APEX engine |

No user-to-role assignment and no MANAGER/EMPLOYEE distinction exists in the export: see A2, A10.

## 5. Workflows and tasks

One workflow, `Request Workflow` (static id in `workflows.yaml`), with two versions per
application, and one task definition, `Request Approval` (`task_definitions.yaml`).

**Parallel approvals: none. Escalations: none. Due dates: none** (every activity and the task
definition have `deadline.due-on-type: None`; there is no parallel/fork activity type; one
human-task activity). The workflow is linear with two switches, so Phase 2 can implement it as a
state machine without a workflow engine.

### 5.1 Request status state machine (f101 active version 1.3)

`REQUESTS.STATUS` values found in the export: `Draft` (default of `P16_STATUS`,
`pages/p00016.yaml`), `Submitted`, `Under Review`, `Approved`, `Rejected` (UPDATE statements in
the workflow activities).

| from | to | event | who may trigger | guard / condition | source |
|---|---|---|---|---|---|
| (none) | Draft | p16 `INSERT` "Save Only" or create with Submit | authenticated user (`Must Not Be Public User`) | — | `f101/readable/application/pages/p00016.yaml` |
| Draft | Draft | p16 `UPDATE` "Save Only" | authenticated user | button shown only while status = `Draft` | p00016.yaml |
| Draft | Submitted | p16 `INSERT-BEFORE-SUBMIT` / `UPDATE-BEFORE-SUBMIT` "Submit Request" → process `Request Workflow` (Workflow - Start) → activity "Request Submitted" | authenticated user | `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')` | p00016.yaml, workflows.yaml |
| Submitted | Approved | automatic, switch "More than 1 day ?" = FALSE | workflow engine | `SUM(trunc(end_date)-trunc(start_date)+1) > 1` returns no row | workflows.yaml |
| Submitted | Under Review | automatic, switch = TRUE; creates task "Manual Approval" | workflow engine | rows returned | workflows.yaml |
| Under Review | Approved | task outcome, switch "Approved ?" on `TASK_OUTCOME` | task potential owner (`HR_DEV`, `HR_ADMIN`, `ALICE`); initiator may complete (activity setting) | outcome = approved | workflows.yaml, task_definitions.yaml |
| Under Review | Rejected | task outcome | same | outcome ≠ approved | same |

Exact activities, transitions and conditions of every version (generated):

<!-- GEN:workflow -->
#### f101 Version 1.4 — state: In Development (f101/readable/application/shared_components/workflows.yaml:41)

| activity | type | what it does | deadline | source |
|---|---|---|---|---|
| Start | Workflow Start |  | None | f101/readable/application/shared_components/workflows.yaml:50 |
| Request Submitted | Execute Code | `UPDATE requests SET status = 'Submitted' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:76 |
| More than 1 day ? | Switch | `SELECT NULL FROM requests WHERE request_id = :request_id HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1` | None | f101/readable/application/shared_components/workflows.yaml:110 |
| Request Under Review | Execute Code | `UPDATE requests SET status = 'Under Review' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:163 |
| Manual Approval | Human Task - Create | `SELECT e.first_name \|\| ' ' \|\| e.last_name AS employee, r.reason, r.start_date, r.end_date FROM requests r JOIN employees e ON r.employee_id = e.employee_id WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:197 |
| Approved ? | Switch | compare TASK_OUTCOME | None | f101/readable/application/shared_components/workflows.yaml:282 |
| Request Approved | Execute Code | `UPDATE requests SET status = 'Approved' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:328 |
| Request Rejected | Execute Code | `UPDATE requests SET status = 'Rejected' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:362 |
| End | Workflow End | end state Completed | None | f101/readable/application/shared_components/workflows.yaml:396 |

| transition | from | to | condition | source |
|---|---|---|---|---|
| Start | Start | Request Submitted | always | f101/readable/application/shared_components/workflows.yaml:66 |
| Evaluate days | Request Submitted | More than 1 day ? | always | f101/readable/application/shared_components/workflows.yaml:100 |
| FALSE | More than 1 day ? | Request Approved | switch result False | f101/readable/application/shared_components/workflows.yaml:141 |
| TRUE | More than 1 day ? | Request Under Review | switch result True | f101/readable/application/shared_components/workflows.yaml:152 |
| Manual Approval | Request Under Review | Manual Approval | always | f101/readable/application/shared_components/workflows.yaml:187 |
| Manual Approval | Manual Approval | Approved ? | always | f101/readable/application/shared_components/workflows.yaml:235 |
| REJECTED | Approved ? | Request Rejected | Is Not Equal To APPROVED | f101/readable/application/shared_components/workflows.yaml:304 |
| APPROVED | Approved ? | Request Approved | Is Equal To APPROVED | f101/readable/application/shared_components/workflows.yaml:316 |
| Request Approved | Request Approved | End | always | f101/readable/application/shared_components/workflows.yaml:352 |
| Request Rejected | Request Rejected | End | always | f101/readable/application/shared_components/workflows.yaml:386 |

| participant / variable | type | value | source |
|---|---|---|---|
| Workflow Administrator | Workflow Administrator | HR_ADMIN | f101/readable/application/shared_components/workflows.yaml:430 |
| Workflow Owner | Workflow Owner | ALICE | f101/readable/application/shared_components/workflows.yaml:440 |
| Task Outcome | variable | VARCHAR2 | f101/readable/application/shared_components/workflows.yaml:415 |

#### f101 Version 1.3 — state: Active (f101/readable/application/shared_components/workflows.yaml:450)

| activity | type | what it does | deadline | source |
|---|---|---|---|---|
| Start | Workflow Start |  | None | f101/readable/application/shared_components/workflows.yaml:459 |
| Request Submitted | Execute Code | `UPDATE requests SET status = 'Submitted' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:485 |
| More than 1 day ? | Switch | `SELECT NULL FROM requests WHERE request_id = :request_id HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1` | None | f101/readable/application/shared_components/workflows.yaml:519 |
| Request Under Review | Execute Code | `UPDATE requests SET status = 'Under Review' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:572 |
| Manual Approval | Human Task - Create | `SELECT e.first_name \|\| ' ' \|\| e.last_name AS employee, r.reason, r.start_date, r.end_date FROM requests r JOIN employees e ON r.employee_id = e.employee_id WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:606 |
| Approved ? | Switch | compare TASK_OUTCOME | None | f101/readable/application/shared_components/workflows.yaml:691 |
| Request Approved | Execute Code | `UPDATE requests SET status = 'Approved' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:737 |
| Request Rejected | Execute Code | `UPDATE requests SET status = 'Rejected' WHERE request_id = :REQUEST_ID;` | None | f101/readable/application/shared_components/workflows.yaml:771 |
| End | Workflow End | end state Completed | None | f101/readable/application/shared_components/workflows.yaml:805 |

| transition | from | to | condition | source |
|---|---|---|---|---|
| Start | Start | Request Submitted | always | f101/readable/application/shared_components/workflows.yaml:475 |
| Evaluate days | Request Submitted | More than 1 day ? | always | f101/readable/application/shared_components/workflows.yaml:509 |
| FALSE | More than 1 day ? | Request Approved | switch result False | f101/readable/application/shared_components/workflows.yaml:550 |
| TRUE | More than 1 day ? | Request Under Review | switch result True | f101/readable/application/shared_components/workflows.yaml:561 |
| Manual Approval | Request Under Review | Manual Approval | always | f101/readable/application/shared_components/workflows.yaml:596 |
| Manual Approval | Manual Approval | Approved ? | always | f101/readable/application/shared_components/workflows.yaml:644 |
| REJECTED | Approved ? | Request Rejected | Is Not Equal To APPROVED | f101/readable/application/shared_components/workflows.yaml:713 |
| APPROVED | Approved ? | Request Approved | Is Equal To APPROVED | f101/readable/application/shared_components/workflows.yaml:725 |
| Request Approved | Request Approved | End | always | f101/readable/application/shared_components/workflows.yaml:761 |
| Request Rejected | Request Rejected | End | always | f101/readable/application/shared_components/workflows.yaml:795 |

| participant / variable | type | value | source |
|---|---|---|---|
| Workflow Administrator | Workflow Administrator | HR_ADMIN | f101/readable/application/shared_components/workflows.yaml:839 |
| Workflow Owner | Workflow Owner | ALICE | f101/readable/application/shared_components/workflows.yaml:849 |
| Task Outcome | variable | VARCHAR2 | f101/readable/application/shared_components/workflows.yaml:824 |

#### f102 Version 1.2 — state: In Development (f102/readable/application/shared_components/workflows.yaml:41)

| activity | type | what it does | deadline | source |
|---|---|---|---|---|
| Start | Workflow Start |  | None | f102/readable/application/shared_components/workflows.yaml:50 |
| Request Submitted | Execute Code | `UPDATE requests SET status = 'Submitted' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:76 |
| More than 1 day ? | Switch | `SELECT NULL FROM requests WHERE request_id = :request_id HAVING SUM(trunc(end_date) - trunc(start_date) + 1) > 1` | None | f102/readable/application/shared_components/workflows.yaml:110 |
| Request Under Review | Execute Code | `UPDATE requests SET status = 'Under Review' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:163 |
| Manual Approval | Human Task - Create | `SELECT e.first_name \|\| ' ' \|\| e.last_name AS employee, r.reason, r.start_date, r.end_date FROM requests r JOIN employees e ON r.employee_id = e.employee_id WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:197 |
| Approved ? | Switch | compare TASK_OUTCOME | None | f102/readable/application/shared_components/workflows.yaml:282 |
| Request Approved | Execute Code | `UPDATE requests SET status = 'Approved' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:328 |
| Request Rejected | Execute Code | `UPDATE requests SET status = 'Rejected' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:362 |
| End | Workflow End | end state Completed | None | f102/readable/application/shared_components/workflows.yaml:396 |

| transition | from | to | condition | source |
|---|---|---|---|---|
| Start | Start | Request Submitted | always | f102/readable/application/shared_components/workflows.yaml:66 |
| Evaluate days | Request Submitted | More than 1 day ? | always | f102/readable/application/shared_components/workflows.yaml:100 |
| FALSE | More than 1 day ? | Request Approved | switch result False | f102/readable/application/shared_components/workflows.yaml:141 |
| TRUE | More than 1 day ? | Request Under Review | switch result True | f102/readable/application/shared_components/workflows.yaml:152 |
| Manual Approval | Request Under Review | Manual Approval | always | f102/readable/application/shared_components/workflows.yaml:187 |
| Manual Approval | Manual Approval | Approved ? | always | f102/readable/application/shared_components/workflows.yaml:235 |
| REJECTED | Approved ? | Request Rejected | Is Not Equal To APPROVED | f102/readable/application/shared_components/workflows.yaml:304 |
| APPROVED | Approved ? | Request Approved | Is Equal To APPROVED | f102/readable/application/shared_components/workflows.yaml:316 |
| Request Approved | Request Approved | End | always | f102/readable/application/shared_components/workflows.yaml:352 |
| Request Rejected | Request Rejected | End | always | f102/readable/application/shared_components/workflows.yaml:386 |

| participant / variable | type | value | source |
|---|---|---|---|
| Workflow Administrator | Workflow Administrator | HR_ADMIN | f102/readable/application/shared_components/workflows.yaml:430 |
| Workflow Owner | Workflow Owner | ALICE | f102/readable/application/shared_components/workflows.yaml:440 |
| Task Outcome | variable | VARCHAR2 | f102/readable/application/shared_components/workflows.yaml:415 |

#### f102 Version 1.1 — state: Active (f102/readable/application/shared_components/workflows.yaml:450)

| activity | type | what it does | deadline | source |
|---|---|---|---|---|
| Start | Workflow Start |  | None | f102/readable/application/shared_components/workflows.yaml:459 |
| Request Submitted | Execute Code | `UPDATE requests SET status = 'Submitted' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:485 |
| More than 1 day ? | Switch | `SELECT trunc(end_date) - trunc(start_date) as days FROM requests WHERE request_id = :request_id AND trunc(end_date) - trunc(start_date) > 1;` | None | f102/readable/application/shared_components/workflows.yaml:519 |
| Request Under Review | Execute Code | `UPDATE requests SET status = 'Under Review' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:571 |
| Manual Approval | Human Task - Create | `SELECT e.first_name \|\| ' ' \|\| e.last_name AS employee, r.reason, r.start_date, r.end_date FROM requests r JOIN employees e ON r.employee_id = e.employee_id WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:605 |
| Approved ? | Switch | compare TASK_OUTCOME | None | f102/readable/application/shared_components/workflows.yaml:690 |
| Request Approved | Execute Code | `UPDATE requests SET status = 'Approved' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:736 |
| Request Rejected | Execute Code | `UPDATE requests SET status = 'Rejected' WHERE request_id = :REQUEST_ID;` | None | f102/readable/application/shared_components/workflows.yaml:770 |
| End | Workflow End | end state Completed | None | f102/readable/application/shared_components/workflows.yaml:804 |

| transition | from | to | condition | source |
|---|---|---|---|---|
| Start | Start | Request Submitted | always | f102/readable/application/shared_components/workflows.yaml:475 |
| Evaluate days | Request Submitted | More than 1 day ? | always | f102/readable/application/shared_components/workflows.yaml:509 |
| TRUE | More than 1 day ? | Request Under Review | switch result True | f102/readable/application/shared_components/workflows.yaml:549 |
| FALSE | More than 1 day ? | Request Approved | switch result False | f102/readable/application/shared_components/workflows.yaml:560 |
| Manual Approval | Request Under Review | Manual Approval | always | f102/readable/application/shared_components/workflows.yaml:595 |
| Manual Approval | Manual Approval | Approved ? | always | f102/readable/application/shared_components/workflows.yaml:643 |
| REJECTED | Approved ? | Request Rejected | Is Not Equal To APPROVED | f102/readable/application/shared_components/workflows.yaml:712 |
| APPROVED | Approved ? | Request Approved | Is Equal To APPROVED | f102/readable/application/shared_components/workflows.yaml:724 |
| Request Approved | Request Approved | End | always | f102/readable/application/shared_components/workflows.yaml:760 |
| Request Rejected | Request Rejected | End | always | f102/readable/application/shared_components/workflows.yaml:794 |

| participant / variable | type | value | source |
|---|---|---|---|
| Workflow Administrator | Workflow Administrator | HR_ADMIN | f102/readable/application/shared_components/workflows.yaml:838 |
| Workflow Owner | Workflow Owner | ALICE | f102/readable/application/shared_components/workflows.yaml:848 |
| Task Outcome | variable | VARCHAR2 | f102/readable/application/shared_components/workflows.yaml:823 |

<!-- /GEN:workflow -->

```mermaid
stateDiagram-v2
  [*] --> Draft: p16 Save Only (authenticated)
  Draft --> Draft: p16 Save Only
  Draft --> Submitted: p16 Submit Request / Workflow - Start
  Submitted --> Approved: duration <= 1 day (switch FALSE)
  Submitted --> UnderReview: duration > 1 day (switch TRUE) / create task
  UnderReview --> Approved: task outcome APPROVED (potential owner)
  UnderReview --> Rejected: task outcome REJECTED (potential owner)
  Approved --> [*]
  Rejected --> [*]
  state "Under Review" as UnderReview
```

### 5.2 Task definitions (generated)

<!-- GEN:tasks -->
#### f101 task definition Request Approval (f101/readable/application/shared_components/task_definitions.yaml:2)

| attribute | value |
|---|---|
| settings.subject | Request Approval |
| settings.task-type | Approval Task |
| settings.initiator-can-complete | N |
| settings.priority | 3-Medium |
| settings.details-page.url | f?p=&APP_ID.:7:&SESSION.::&DEBUG.:RP,7:P7_TASK_ID:&TASK_ID. |
| settings.details-page.page | 7 |
| settings.details-page.clear-cache | RP,7 |
| settings.details-page.values.p7_task_id | &TASK_ID. |
| deadline.due-on-type | None |
| source.table-owner | HR |
| source.table-name | REQUESTS |
| column-mapping.primary-key-column | REQUEST_ID |
| advanced.static-id | REQUEST_APPROVAL |

| participant type | value | source |
|---|---|---|
| Potential Owner | HR_DEV | f101/readable/application/shared_components/task_definitions.yaml:98 |
| Business Administrator | HR_DEV | f101/readable/application/shared_components/task_definitions.yaml:107 |
| Business Administrator | HR_ADMIN | f101/readable/application/shared_components/task_definitions.yaml:116 |
| Potential Owner | HR_ADMIN | f101/readable/application/shared_components/task_definitions.yaml:125 |
| Potential Owner | ALICE | f101/readable/application/shared_components/task_definitions.yaml:134 |
| Business Administrator | ALICE | f101/readable/application/shared_components/task_definitions.yaml:143 |

| parameter | static id | required | updatable | source |
|---|---|---|---|---|
| 1. Employee | EMPLOYEE | true | false | f101/readable/application/shared_components/task_definitions.yaml:33 |
| 2. Reason | REASON | true | false | f101/readable/application/shared_components/task_definitions.yaml:49 |
| 3. Start Date | START_DATE | true | false | f101/readable/application/shared_components/task_definitions.yaml:65 |
| 4. End Date | END_DATE | true | false | f101/readable/application/shared_components/task_definitions.yaml:81 |

#### f102 task definition Request Approval (f102/readable/application/shared_components/task_definitions.yaml:2)

| attribute | value |
|---|---|
| settings.subject | Request Approval |
| settings.task-type | Approval Task |
| settings.initiator-can-complete | N |
| settings.priority | 3-Medium |
| settings.details-page.url | f?p=&APP_ID.:7:&SESSION.::&DEBUG.:RP,7:P7_TASK_ID:&TASK_ID. |
| settings.details-page.page | 7 |
| settings.details-page.clear-cache | RP,7 |
| settings.details-page.values.p7_task_id | &TASK_ID. |
| deadline.due-on-type | None |
| source.table-owner | HR |
| source.table-name | REQUESTS |
| column-mapping.primary-key-column | REQUEST_ID |
| advanced.static-id | REQUEST_APPROVAL |

| participant type | value | source |
|---|---|---|
| Business Administrator | HR_ADMIN | f102/readable/application/shared_components/task_definitions.yaml:98 |
| Potential Owner | HR_ADMIN | f102/readable/application/shared_components/task_definitions.yaml:107 |
| Potential Owner | ALICE | f102/readable/application/shared_components/task_definitions.yaml:116 |
| Business Administrator | ALICE | f102/readable/application/shared_components/task_definitions.yaml:125 |

| parameter | static id | required | updatable | source |
|---|---|---|---|---|
| 1. Employee | EMPLOYEE | true | false | f102/readable/application/shared_components/task_definitions.yaml:33 |
| 2. Reason | REASON | true | false | f102/readable/application/shared_components/task_definitions.yaml:49 |
| 3. Start Date | START_DATE | true | false | f102/readable/application/shared_components/task_definitions.yaml:65 |
| 4. End Date | END_DATE | true | false | f102/readable/application/shared_components/task_definitions.yaml:81 |
<!-- /GEN:tasks -->

## 6. Database objects

No DDL, sequences, triggers, packages or seed data exist anywhere in the repository (the
`supporting_objects` contain only the `APP_NAME` substitution; `sql/` contains only
`purge_tasks.sql`). Every application object below is **referenced but missing**.

### 6.1 Objects referenced (generated)

<!-- GEN:dbrefs -->
| object | kind | referenced by (f101 page: component) | DDL in repository |
|---|---|---|---|
| EMPLOYEES | table | p1: Employee Distribution; p1: Shipping; p1: Sales; p1: IT; p1: Purchasing; p1: Finance; p1: KPI Cards; p1: Salary Distribution; p1: Employee; p2: Employees; p3: Employee Form; p5: Details; p5: Department; p5: Hierarchy; p5: Select First and Last Name; p8: Current Employees; p8: Past Employees; p9: Employees by Job Title; p9: Average Salary by Job Title; p10: Employee Drill Down; p16: Request Subject; p17: Calendar; p22: Quick Edit; lov: MANAGERS; lov: EMPLOYEES; workflow.version.activity: Manual Approval | **missing** |
| DEPARTMENTS | table | p1: Employee Distribution; p1: Shipping; p1: Sales; p1: IT; p1: Purchasing; p1: Finance; p1: Salary Distribution; p5: Job History; p5: Department; p6: Search Results; p11: Locations; p13: Department Form; lov: DEPARTMENTS | **missing** |
| JOBS | table | p1: Employee Distribution; p5: Job History; p5: Hierarchy; p9: Employees by Job Title; p9: Average Salary by Job Title; p9: Min; p9: Max; p9: Minimum and Maximum Salary for Each Job Title; lov: JOBS | **missing** |
| JOB_HISTORY | table | p5: Job History; p8: Past Employees | **missing** |
| LOCATIONS | table | p5: Department; p6: Search Results; p11: Locations; p14: Location Form; lov: LOCATIONS | **missing** |
| COUNTRIES | table | p5: Department; p6: Search Results; lov: COUNTRIES | **missing** |
| REGIONS | table | p5: Department; p6: Search Results | **missing** |
| REQUESTS | table | p15: Requests; p16: Request Form; p16: Request Subject; p17: Calendar; task-definition: Request Approval; workflow.version.activity: Request Submitted; workflow.version.activity: More than 1 day ?; workflow.version.activity: Request Under Review; workflow.version.activity: Manual Approval; workflow.version.activity: Request Approved; workflow.version.activity: Request Rejected | **missing** |
| JOB_DETAILS_VIEW | view | p8: Job Titles | **missing** |
| EMP_HIERARCHY_VIEW | view | p4: Hierarchy | **missing** |
| APEX_TASKS | APEX dictionary view (runtime) | p7: Comments; p7: P7_NEW_PRIORITY; p7: P7_NEW_DUE_DATE; p7: P7_ALL_COMMENTS; p7: P7_ALL_HISTORY | n/a (APEX engine) |
| APEX_TASK_COMMENTS | APEX dictionary view (runtime) | p7: Comments | n/a (APEX engine) |
| APEX_TASK_PARAMETERS | APEX dictionary view (runtime) | p7: Details; p7: P7_PARAMETER; p7: (inline) P7_PARAMETER | n/a (APEX engine) |
| APEX_WORKFLOW_ACTIVITIES | APEX dictionary view (runtime) | p19: Activities | n/a (APEX engine) |
| APEX_WORKFLOW_AUDIT | APEX dictionary view (runtime) | p19: Activity Audit; p19: History | n/a (APEX engine) |
| APEX_WORKFLOW_VARIABLES | APEX dictionary view (runtime) | p19: Variables; p19: Parameters | n/a (APEX engine) |
| APEX_WORKFLOWS | APEX dictionary view (runtime) |  | n/a (APEX engine) |
<!-- /GEN:dbrefs -->

Packages/procedures referenced: `APEX_AUTHENTICATION.LOGIN` and `APEX_AUTHENTICATION.SEND_LOGIN_USERNAME_COOKIE`
(p9999), `apex_approval.*`, `apex_workflow.*` (p7, p18, p19, p21, `sql/purge_tasks.sql`),
`validate_token` (JWT sentry function, `shared_components/authentications.yaml:50`) — the last
has no source (A6).

### 6.2 Columns evidenced by form/grid metadata (generated)

Types come from `source.data-type` of form items and grid columns; everything else (lengths,
nullability, keys, sequences) is not in the export.

<!-- GEN:columns -->
| table | column | type / flags from export metadata | evidence (first 3) |
|---|---|---|---|
| DEPARTMENTS | DEPARTMENT_ID | NUMBER PK | f101/readable/application/pages/p00013.yaml:132 |
| DEPARTMENTS | DEPARTMENT_NAME | VARCHAR2 required max 30 | f101/readable/application/pages/p00013.yaml:184 |
| DEPARTMENTS | LOCATION_ID | NUMBER | f101/readable/application/pages/p00013.yaml:308 |
| DEPARTMENTS | MANAGER_ID | NUMBER | f101/readable/application/pages/p00013.yaml:244 |
| EMPLOYEES | APEX$ROW_ACTION |  | f101/readable/application/pages/p00022.yaml:191 |
| EMPLOYEES | APEX$ROW_SELECTOR |  | f101/readable/application/pages/p00022.yaml:200 |
| EMPLOYEES | COMMISSION_PCT | NUMBER max 255; NUMBER | f101/readable/application/pages/p00003.yaml:608, f101/readable/application/pages/p00005.yaml:435, f101/readable/application/pages/p00010.yaml:394 |
| EMPLOYEES | DEPARTMENT_ID | NUMBER required; NUMBER | f101/readable/application/pages/p00003.yaml:729, f101/readable/application/pages/p00005.yaml:486, f101/readable/application/pages/p00010.yaml:430 |
| EMPLOYEES | EMAIL | VARCHAR2 required max 25 | f101/readable/application/pages/p00003.yaml:304, f101/readable/application/pages/p00005.yaml:265, f101/readable/application/pages/p00010.yaml:231 |
| EMPLOYEES | EMPLOYEE_ID | NUMBER PK; PK | f101/readable/application/pages/p00003.yaml:132, f101/readable/application/pages/p00005.yaml:169, f101/readable/application/pages/p00010.yaml:131 |
| EMPLOYEES | FIRST_NAME | VARCHAR2 required max 20; VARCHAR2 max 20 | f101/readable/application/pages/p00003.yaml:184, f101/readable/application/pages/p00005.yaml:201, f101/readable/application/pages/p00010.yaml:149 |
| EMPLOYEES | HIRE_DATE | DATE required max 255; DATE required | f101/readable/application/pages/p00003.yaml:424, f101/readable/application/pages/p00005.yaml:329, f101/readable/application/pages/p00010.yaml:290 |
| EMPLOYEES | JOB_ID | VARCHAR2 required | f101/readable/application/pages/p00003.yaml:486, f101/readable/application/pages/p00005.yaml:364, f101/readable/application/pages/p00010.yaml:335 |
| EMPLOYEES | LAST_NAME | VARCHAR2 required max 25 | f101/readable/application/pages/p00003.yaml:244, f101/readable/application/pages/p00005.yaml:233, f101/readable/application/pages/p00010.yaml:190 |
| EMPLOYEES | MANAGER_ID | NUMBER | f101/readable/application/pages/p00003.yaml:665, f101/readable/application/pages/p00005.yaml:450, f101/readable/application/pages/p00010.yaml:412 |
| EMPLOYEES | PHONE_NUMBER | VARCHAR2 max 20 | f101/readable/application/pages/p00003.yaml:364, f101/readable/application/pages/p00005.yaml:297, f101/readable/application/pages/p00010.yaml:272 |
| EMPLOYEES | SALARY | NUMBER required max 255; NUMBER | f101/readable/application/pages/p00003.yaml:550, f101/readable/application/pages/p00005.yaml:400, f101/readable/application/pages/p00010.yaml:376 |
| JOB_DETAILS_VIEW | AVG_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:971 |
| JOB_DETAILS_VIEW | CURRENT_EMPLOYEES | NUMBER | f101/readable/application/pages/p00008.yaml:827 |
| JOB_DETAILS_VIEW | JOB_ID | VARCHAR2 PK required max 10 | f101/readable/application/pages/p00008.yaml:717 |
| JOB_DETAILS_VIEW | JOB_TITLE | VARCHAR2 required max 35 | f101/readable/application/pages/p00008.yaml:772 |
| JOB_DETAILS_VIEW | MAX_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:1021 |
| JOB_DETAILS_VIEW | MIN_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:921 |
| JOB_DETAILS_VIEW | PAST_EMPLOYEES | NUMBER | f101/readable/application/pages/p00008.yaml:874 |
| LOCATIONS | CITY | VARCHAR2 required max 30 | f101/readable/application/pages/p00014.yaml:304 |
| LOCATIONS | COUNTRY_ID | VARCHAR2 | f101/readable/application/pages/p00014.yaml:424 |
| LOCATIONS | LATITUDE | NUMBER max 255 | f101/readable/application/pages/p00014.yaml:488 |
| LOCATIONS | LOCATION_ID | NUMBER PK | f101/readable/application/pages/p00014.yaml:132 |
| LOCATIONS | LONGITUDE | NUMBER max 255 | f101/readable/application/pages/p00014.yaml:545 |
| LOCATIONS | POSTAL_CODE | VARCHAR2 max 12 | f101/readable/application/pages/p00014.yaml:244 |
| LOCATIONS | STATE_PROVINCE | VARCHAR2 max 25 | f101/readable/application/pages/p00014.yaml:364 |
| LOCATIONS | STREET_ADDRESS | VARCHAR2 max 40 | f101/readable/application/pages/p00014.yaml:184 |
| REQUESTS | CREATED | DATE | f101/readable/application/pages/p00015.yaml:202, f101/readable/application/pages/p00016.yaml:492 |
| REQUESTS | EMPLOYEE_ID | NUMBER required | f101/readable/application/pages/p00015.yaml:161, f101/readable/application/pages/p00016.yaml:184 |
| REQUESTS | END_DATE | DATE required max 255 | f101/readable/application/pages/p00015.yaml:375, f101/readable/application/pages/p00016.yaml:310 |
| REQUESTS | REASON | VARCHAR2 required | f101/readable/application/pages/p00015.yaml:420, f101/readable/application/pages/p00016.yaml:372 |
| REQUESTS | REQUEST_ID | PK; NUMBER PK | f101/readable/application/pages/p00015.yaml:289, f101/readable/application/pages/p00016.yaml:132 |
| REQUESTS | START_DATE | DATE required max 255 | f101/readable/application/pages/p00015.yaml:330, f101/readable/application/pages/p00016.yaml:248 |
| REQUESTS | STATUS | VARCHAR2 | f101/readable/application/pages/p00015.yaml:461, f101/readable/application/pages/p00016.yaml:436 |
| REQUESTS | UPDATED | DATE | f101/readable/application/pages/p00015.yaml:244, f101/readable/application/pages/p00016.yaml:545 |
<!-- /GEN:columns -->

## 7. f101 versus f102 (generated)

<!-- GEN:f102diff -->
| page | name | authentication f101 | authentication f102 | f101 regions/items/buttons/processes/DAs | f102 regions/items/buttons/processes/DAs |
|---|---|---|---|---|---|
| 0 | Global Page |  |  | 0/0/0/0/0 | 0/0/0/0/0 |
| 1 | Home | Page Is Public | Page Requires Authentication | 6/0/0/0/0 | 6/0/0/0/0 |
| 2 | Employees | Page Is Public | Page Requires Authentication | 2/0/1/0/1 | 2/0/1/0/1 |
| 3 | Employee Form | Page Requires Authentication | Page Requires Authentication | 2/11/4/3/1 | 2/11/4/3/1 |
| 4 | Employee Hierarchy | Page Is Public | Page Requires Authentication | 2/0/2/0/2 | 2/0/2/0/2 |
| 5 | Employee Details | Page Is Public | Page Requires Authentication | 7/3/1/1/1 | 7/3/1/1/1 |
| 6 | Departments | Page Is Public | Page Requires Authentication | 4/1/1/0/0 | 4/1/1/0/0 |
| 7 | Task Details | Page Requires Authentication | Page Requires Authentication | 17/14/25/16/13 | 17/14/25/16/13 |
| 8 | Job Titles | Page Is Public | Page Requires Authentication | 5/0/0/0/0 | 5/0/0/0/0 |
| 9 | Charts | Page Is Public | absent | 5/0/0/0/0 | absent |
| 10 | Employee Drill Down | Page Is Public | absent | 1/2/0/0/0 | absent |
| 11 | Locations | Page Is Public | Page Requires Authentication | 4/0/1/0/0 | 4/0/1/0/0 |
| 13 | Department Form | Page Is Public | Page Requires Authentication | 2/4/4/3/1 | 2/4/4/3/1 |
| 14 | Location Form | Page Is Public | Page Requires Authentication | 2/8/4/3/1 | 2/8/4/3/1 |
| 15 | Requests | Page Is Public | Page Requires Authentication | 2/0/1/0/1 | 2/0/1/0/1 |
| 16 | Request Form | Page Is Public | Page Requires Authentication | 2/8/6/4/1 | 2/8/6/4/1 |
| 17 | Calendar | Page Is Public | Page Requires Authentication | 2/0/0/0/0 | 2/0/0/0/0 |
| 18 | Workflows | Page Requires Authentication | Page Requires Authentication | 3/2/0/0/1 | 3/2/0/0/1 |
| 19 | Workflow Form | Page Requires Authentication | Page Requires Authentication | 9/6/8/6/6 | 9/6/8/6/6 |
| 21 | Tasks | Page Requires Authentication | Page Requires Authentication | 3/3/0/0/6 | 3/3/0/0/6 |
| 22 | Quick Edit | Page Is Public | absent | 2/0/0/1/0 | absent |
| 9999 | Login Page | Page Is Public | Page Is Public | 1/3/1/4/0 | 1/3/1/4/0 |
<!-- /GEN:f102diff -->

Other differences (from comparing the YAML): f102 has no `No Authentication` scheme; the f102
task definition has no `HR_DEV` participants; f102 active workflow 1.1 uses
`trunc(end_date) - trunc(start_date) > 1` (excludes the start day) and subject
`Request from &EMPLOYEE.`; f101 active 1.3 uses `SUM(trunc(end_date)-trunc(start_date)+1) > 1`.

## 8. Embedded PL/SQL, SQL and JavaScript (f101, generated)

<!-- GEN:code -->
- **p1 region.series "Employee Distribution"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:129) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Shipping"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:250) — sql; Oracle/APEX constructs: SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Sales"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:328) — sql; Oracle/APEX constructs: SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "IT"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:406) — sql; Oracle/APEX constructs: SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Purchasing"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:484) — sql; Oracle/APEX constructs: SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Finance"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:562) — sql; Oracle/APEX constructs: SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Employee Distribution"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:766) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES, JOBS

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
- **p1 region "KPI Cards"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:806) — sql; Oracle/APEX constructs: SYSDATE, TO_CHAR; tables: EMPLOYEES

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
- **p1 region.series "Salary Distribution"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:999) — sql; Oracle/APEX constructs: MEDIAN; tables: EMPLOYEES, DEPARTMENTS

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
- **p1 region.series "Employee"** `source.sql-query` (f101/readable/application/pages/p00001.yaml:1163) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES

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
- **p2 region "Employees"** `source.sql-query` (f101/readable/application/pages/p00002.yaml:50) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES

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
- **p4 region "Hierarchy"** `source.sql-query` (f101/readable/application/pages/p00004.yaml:93) — sql; Oracle/APEX constructs: USER, hierarchical query (CONNECT BY); tables: EMP_HIERARCHY_VIEW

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
- **p5 region "Job History"** `source.sql-query` (f101/readable/application/pages/p00005.yaml:616) — sql; Oracle/APEX constructs: MONTHS_BETWEEN/ADD_MONTHS, bind variables (:ITEM); tables: DEPARTMENTS, JOBS, JOB_HISTORY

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
- **p5 region "Department"** `source.sql-query` (f101/readable/application/pages/p00005.yaml:885) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: EMPLOYEES, DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS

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
- **p5 region "Hierarchy"** `source.sql-query` (f101/readable/application/pages/p00005.yaml:1277) — sql; Oracle/APEX constructs: USER, hierarchical query (CONNECT BY), bind variables (:ITEM); tables: EMPLOYEES, JOBS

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
- **p5 process "Select First and Last Name"** `source.pl/sql-code` (f101/readable/application/pages/p00005.yaml:1530) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: EMPLOYEES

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
- **p6 region "Search Results"** `source.sql-query` (f101/readable/application/pages/p00006.yaml:93) — sql; Oracle/APEX constructs: NVL/NVL2; tables: DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS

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
- **p7 region "Subject"** `source.pl/sql-function-body-returning-a-clob` (f101/readable/application/pages/p00007.yaml:51) — plsql; Oracle/APEX constructs: APEX approvals API, CLOB, TABLE() pipelined function, bind variables (:ITEM); tables: none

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
- **p7 region "Overview"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:127) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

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
- **p7 region "Details"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:450) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASK_PARAMETERS

  ```sql
  select param_label,
         param_value
    from apex_task_parameters
   where task_id = :P7_TASK_ID
     and is_visible = 'Y';
  ```
- **p7 region "Delegate"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:674) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_delegate )
  ```
- **p7 region "Priority"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:726) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_priority )
  ```
- **p7 region "Due"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:778) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_due_date )
  ```
- **p7 region "Request Information"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:830) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_request_info )
  ```
- **p7 region "Submit Information"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:882) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_submit_info )
  ```
- **p7 region "Invite Participant"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:934) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_add_owner )
  ```
- **p7 region "Remove Participant"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:986) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_remove_owner )
  ```
- **p7 region "Cancel Task"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:1043) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_cancel )
  ```
- **p7 region "Edit Parameters"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:1095) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_params )
  ```
- **p7 region "Comments"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:1117) — sql; Oracle/APEX constructs: apex_string, hierarchical query (CONNECT BY), NVL/NVL2, ORA_HASH, bind variables (:ITEM); tables: APEX_TASKS, APEX_TASK_COMMENTS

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
- **p7 region "History"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:1659) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

  ```sql
  select event_type,
         event_timestamp,
         event_creator,
         display_msg
    from table ( apex_approval.get_task_history (
                     p_task_id     => :P7_TASK_ID,
                     p_include_all => :P7_ALL_HISTORY ) )
  ```
- **p7 item "P7_NEW_OWNER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2022) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
  ```
- **p7 item "P7_NEW_PRIORITY"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:2092) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASKS

  ```sql
  select priority
    from apex_tasks
   where task_id = :P7_TASK_ID
  ```
- **p7 item "P7_NEW_DUE_DATE"** `source.sql-query` (f101/readable/application/pages/p00007.yaml:2156) — sql; Oracle/APEX constructs: bind variables (:ITEM), TO_CHAR; tables: APEX_TASKS

  ```sql
  select to_char(due_on, 'YYYY-MM-DD HH24:MI')
    from apex_tasks
   where task_id = :P7_TASK_ID
  ```
- **p7 item "P7_POTENTIAL_OWNER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2385) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
  ```
- **p7 item "P7_PARAMETER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2449) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASK_PARAMETERS

  ```sql
  select param_label,
         param_static_id
    from apex_task_parameters
   where task_id = :P7_TASK_ID
     and is_updatable = 'Y'
  ```
- **p7 item "P7_ALL_COMMENTS"** `server-side-condition.sql-query` (f101/readable/application/pages/p00007.yaml:2581) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASKS

  ```sql
  select task_id 
    from apex_tasks
   where task_id = :P7_TASK_ID
     and previous_task_id is not null
  ```
- **p7 item "P7_ALL_HISTORY"** `server-side-condition.sql-query` (f101/readable/application/pages/p00007.yaml:2702) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASKS

  ```sql
  select task_id 
    from apex_tasks
   where task_id = :P7_TASK_ID
     and previous_task_id is not null
  ```
- **p7 button "RELEASE"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2750) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_release )
  ```
- **p7 button "OPEN_DELEGATE_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2789) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_delegate )
  ```
- **p7 button "OPEN_PRIORITY_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2828) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_priority )
  ```
- **p7 button "OPEN_DUE_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2867) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_due_date )
  ```
- **p7 button "OPEN_REQUEST_INFORMATION_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2906) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_request_info )
  ```
- **p7 button "OPEN_SUBMIT_INFORMATION_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2945) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_submit_info )
  ```
- **p7 button "OPEN_INVITE_PARTICIPANT_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:2984) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_add_owner )
  ```
- **p7 button "OPEN_REMOVE_PARTICIPANT_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3023) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_remove_owner )
  ```
- **p7 button "OPEN_CANCEL_TASK_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3062) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_cancel )
  ```
- **p7 button "RENEW"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3103) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_renew )
  ```
- **p7 button "OPEN_EDIT_PARAMETERS_DIALOG"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3143) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_set_params )
  ```
- **p7 button "CLAIM"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3486) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_claim )
  ```
- **p7 button "REJECT"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3526) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_reject )
  ```
- **p7 button "APPROVE"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00007.yaml:3565) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.is_allowed (
      p_task_id   => :P7_TASK_ID,
      p_operation => apex_approval.c_task_op_approve )
  ```
- **p7 process "Set Success Message"** `source.pl/sql-code` (f101/readable/application/pages/p00007.yaml:4471) — plsql; Oracle/APEX constructs: apex_application globals, bind variables (:ITEM); tables: none

  ```sql
  :P7_SUCCESS_MESSAGE := apex_application.g_print_success_message;
  ```
- **p7 dynamic-action.action "Execute Server-side Code"** `settings.pl/sql-code` (f101/readable/application/pages/p00007.yaml:3941) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.add_task_comment(
      p_task_id => :P7_TASK_ID,
      p_text    => :P7_COMMENT_TEXT);
  ```
- **p8 region "Current Employees"** `source.sql-query` (f101/readable/application/pages/p00008.yaml:90) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES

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
- **p8 region "Past Employees"** `source.sql-query` (f101/readable/application/pages/p00008.yaml:1118) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES, JOB_HISTORY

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
- **p9 region.series "Employees by Job Title"** `source.sql-query` (f101/readable/application/pages/p00009.yaml:172) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES, JOBS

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
- **p9 region.series "Average Salary by Job Title"** `source.sql-query` (f101/readable/application/pages/p00009.yaml:285) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES, JOBS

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
- **p9 region.series "Min"** `source.sql-query` (f101/readable/application/pages/p00009.yaml:449) — sql; Oracle/APEX constructs: none; tables: JOBS

  ```sql
  SELECT 
      J.JOB_TITLE AS "Job Title",
      J.MIN_SALARY AS "Min Salary",
      J.MAX_SALARY AS "Max Salary"
  FROM 
      JOBS J
  ```
- **p9 region.series "Max"** `source.sql-query` (f101/readable/application/pages/p00009.yaml:490) — sql; Oracle/APEX constructs: none; tables: JOBS

  ```sql
  SELECT 
      J.JOB_TITLE AS "Job Title",
      J.MIN_SALARY AS "Min Salary",
      J.MAX_SALARY AS "Max Salary"
  FROM 
      JOBS J
  ```
- **p9 region.series "Minimum and Maximum Salary for Each Job Title"** `source.sql-query` (f101/readable/application/pages/p00009.yaml:650) — sql; Oracle/APEX constructs: none; tables: JOBS

  ```sql
  SELECT 
      J.JOB_TITLE AS "Job Title",
      J.MIN_SALARY AS "Min Salary",
      J.MAX_SALARY AS "Max Salary"
  FROM 
      JOBS J
  ```
- **p11 region "Locations"** `source.sql-query` (f101/readable/application/pages/p00011.yaml:93) — sql; Oracle/APEX constructs: NVL/NVL2; tables: DEPARTMENTS, LOCATIONS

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
- **p16 button "UPDATE-BEFORE-SUBMIT"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00016.yaml:631) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
  ```
- **p16 button "INSERT-BEFORE-SUBMIT"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00016.yaml:668) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :P16_REQUEST_ID IS NULL
  ```
- **p16 button "UPDATE"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00016.yaml:773) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
  ```
- **p16 button "INSERT"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00016.yaml:810) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :P16_REQUEST_ID IS NULL
  ```
- **p16 process "Request Workflow"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00016.yaml:919) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')
  ```
- **p16 process.parameter "Request Subject"** `value.sql-query` (f101/readable/application/pages/p00016.yaml:932) — sql; Oracle/APEX constructs: bind variables (:ITEM), TO_CHAR; tables: EMPLOYEES, REQUESTS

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
- **p17 region "Calendar"** `source.sql-query` (f101/readable/application/pages/p00017.yaml:93) — sql; Oracle/APEX constructs: TRUNC(date); tables: EMPLOYEES, REQUESTS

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
- **p18 region "My Workflows  - Report"** `source.sql-query` (f101/readable/application/pages/p00018.yaml:595) — sql; Oracle/APEX constructs: APEX workflow API, TABLE() pipelined function; tables: none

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
- **p19 region "Subject"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:52) — sql; Oracle/APEX constructs: APEX workflow API, TABLE() pipelined function, bind variables (:ITEM); tables: none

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
- **p19 region "Activities"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:218) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_WORKFLOW_ACTIVITIES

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
- **p19 region "Activity Audit"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:549) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_WORKFLOW_AUDIT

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
- **p19 region "Variables"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:695) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_WORKFLOW_VARIABLES

  ```sql
  select static_id,
         label,
         display_value
    from apex_workflow_variables
   where workflow_id = :P19_WORKFLOW_ID
     and variable_type = 'VARIABLE'
   order by label
  ```
- **p19 region.action "Edit"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00019.yaml:841) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.is_allowed (
      p_instance_id => :P19_WORKFLOW_ID,
      p_operation   => apex_workflow.c_workflow$_op_update_var )
  ```
- **p19 region "Parameters"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:896) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_WORKFLOW_VARIABLES

  ```sql
  select label,
         display_value
    from apex_workflow_variables
   where workflow_id = :P19_WORKFLOW_ID
     and variable_type = 'PARAMETER'
   order by label
  ```
- **p19 region "History"** `source.sql-query` (f101/readable/application/pages/p00019.yaml:1008) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_WORKFLOW_AUDIT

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
- **p19 button "SUSPEND"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00019.yaml:1596) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.is_allowed (
      p_instance_id => :P19_WORKFLOW_ID,
      p_operation   => apex_workflow.c_workflow$_op_suspend )
  ```
- **p19 button "RESUME"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00019.yaml:1634) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.is_allowed (
      p_instance_id => :P19_WORKFLOW_ID,
      p_operation   => apex_workflow.c_workflow$_op_resume )
  ```
- **p19 button "TERMINATE"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00019.yaml:1672) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.is_allowed (
      p_instance_id => :P19_WORKFLOW_ID,
      p_operation   => apex_workflow.c_workflow$_op_terminate )
  ```
- **p19 button "RETRY"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00019.yaml:1710) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.is_allowed (
      p_instance_id => :P19_WORKFLOW_ID,
      p_operation   => apex_workflow.c_workflow$_op_retry )
  ```
- **p19 process "Update Variable"** `source.pl/sql-code` (f101/readable/application/pages/p00019.yaml:2091) — plsql; Oracle/APEX constructs: APEX workflow API, bind variables (:ITEM); tables: none

  ```sql
  apex_workflow.update_variables (
      p_instance_id    => :P19_WORKFLOW_ID,
      p_changed_params => apex_workflow.t_workflow_parameters (
          1 => apex_workflow.t_workflow_parameter (
                  static_id    => :P19_VARIABLE_ID,
                  string_value => :P19_NEW_VALUE ) ) );
  ```
- **p19 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00019.yaml:1754) — javascript; Oracle/APEX constructs: APEX JavaScript API; tables: none

  ```javascript
  apex.jQuery(this.triggeringElement).attr("data-id")
  ```
- **p19 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00019.yaml:1870) — javascript; Oracle/APEX constructs: APEX JavaScript API; tables: none

  ```javascript
  apex.jQuery(this.triggeringElement).attr("data-id")
  ```
- **p19 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00019.yaml:1893) — javascript; Oracle/APEX constructs: APEX JavaScript API; tables: none

  ```javascript
  apex.jQuery(this.triggeringElement).attr("data-label")
  ```
- **p19 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00019.yaml:1916) — javascript; Oracle/APEX constructs: APEX JavaScript API; tables: none

  ```javascript
  apex.jQuery(this.triggeringElement).attr("data-value")
  ```
- **p19 dynamic-action "Disable/Enable Update Button"** `client-side-condition.javascript-expression` (f101/readable/application/pages/p00019.yaml:2047) — javascript; Oracle/APEX constructs: APEX JavaScript API; tables: none

  ```javascript
  apex.items.P19_NEW_VALUE.value != apex.items.P19_CURRENT_VALUE.value
  ```
- **p21 region "My Tasks - Report"** `source.sql-query` (f101/readable/application/pages/p00021.yaml:932) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function; tables: none

  ```sql
  SELECT
      *
  FROM
      TABLE ( apex_approval.get_tasks(p_context => 'MY_TASKS') )
  ```
- **p21 region.action "Claim"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00021.yaml:1083) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :STATE_CODE = 'UNASSIGNED'
  ```
- **p21 region.action "Approve"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00021.yaml:1111) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :TASK_TYPE = 'APPROVAL'
  ```
- **p21 region.action "Reject"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p00021.yaml:1139) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  :TASK_TYPE = 'APPROVAL'
  ```
- **p21 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00021.yaml:1350) — javascript; Oracle/APEX constructs: none; tables: none

  ```javascript
  this.triggeringElement.dataset.id
  ```
- **p21 dynamic-action.action "Execute Server-side Code"** `settings.pl/sql-code` (f101/readable/application/pages/p00021.yaml:1373) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.claim_task (
      p_task_id   => :P21_TASK_ID );
  ```
- **p21 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00021.yaml:1459) — javascript; Oracle/APEX constructs: none; tables: none

  ```javascript
  this.triggeringElement.dataset.id
  ```
- **p21 dynamic-action.action "Execute Server-side Code"** `settings.pl/sql-code` (f101/readable/application/pages/p00021.yaml:1482) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.approve_task (
      p_task_id   => :P21_TASK_ID,
      p_autoclaim => true );
  ```
- **p21 dynamic-action.action "Set Value"** `settings.javascript-expression` (f101/readable/application/pages/p00021.yaml:1568) — javascript; Oracle/APEX constructs: none; tables: none

  ```javascript
  this.triggeringElement.dataset.id
  ```
- **p21 dynamic-action.action "Execute Server-side Code"** `settings.pl/sql-code` (f101/readable/application/pages/p00021.yaml:1591) — plsql; Oracle/APEX constructs: APEX approvals API, bind variables (:ITEM); tables: none

  ```sql
  apex_approval.reject_task (
      p_task_id   => :P21_TASK_ID,
      p_autoclaim => true );
  ```
- **p9999 item "P9999_REMEMBER"** `server-side-condition.pl/sql-expression` (f101/readable/application/pages/p09999.yaml:244) — plsql; Oracle/APEX constructs: APEX authentication API; tables: none

  ```sql
  apex_authentication.persistent_cookies_enabled
  ```
- **p9999 process.parameter "p_username"** `value.pl/sql-expression` (f101/readable/application/pages/p09999.yaml:388) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: none

  ```sql
  lower( :P9999_USERNAME )
  ```
- **p9999 process "Get Username Cookie"** `source.pl/sql-code` (f101/readable/application/pages/p09999.yaml:420) — plsql; Oracle/APEX constructs: APEX authentication API, bind variables (:ITEM); tables: none

  ```sql
  :P9999_USERNAME := apex_authentication.get_login_username_cookie;
  :P9999_REMEMBER := case when :P9999_USERNAME is not null then 'Y' end;
  ```
- **p7 lov "(inline) P7_NEW_OWNER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2022) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
  ```
- **p7 lov "(inline) P7_POTENTIAL_OWNER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2385) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function, bind variables (:ITEM); tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
  ```
- **p7 lov "(inline) P7_PARAMETER"** `list-of-values.sql-query` (f101/readable/application/pages/p00007.yaml:2449) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: APEX_TASK_PARAMETERS

  ```sql
  select param_label,
         param_static_id
    from apex_task_parameters
   where task_id = :P7_TASK_ID
     and is_updatable = 'Y'
  ```
- **lov lov "MANAGERS"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:13) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES

  ```sql
  SELECT
      employee_id,
      first_name || ' ' || last_name as first_and_last_name
  FROM
      employees
  ;
  ```
- **lov lov "LOCATIONS"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:38) — sql; Oracle/APEX constructs: NVL/NVL2; tables: LOCATIONS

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
- **lov lov "EMPLOYEES"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:86) — sql; Oracle/APEX constructs: none; tables: EMPLOYEES

  ```sql
  SELECT
      employee_id as id,
      first_name || ' ' || last_name as name
  FROM
      employees
  ```
- **lov lov "UNIFIED_TASK_LIST.LOV.PRIORITY"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:151) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function; tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_lov_priority )
   order by insert_order
  ```
- **lov lov "WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:173) — sql; Oracle/APEX constructs: APEX workflow API, TABLE() pipelined function; tables: none

  ```sql
  select disp,
         val
    from table ( apex_workflow.get_lov_workflow_state )
   order by insert_order
  ```
- **lov lov "UNIFIED_TASK_LIST.LOV.TYPE"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:296) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function; tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_lov_type )
   order by insert_order
  ```
- **lov lov "UNIFIED_TASK_LIST.LOV.STATE"** `source.sql-query` (f101/readable/application/shared_components/lovs.yaml:318) — sql; Oracle/APEX constructs: APEX approvals API, TABLE() pipelined function; tables: none

  ```sql
  select disp,
         val
    from table ( apex_approval.get_lov_state )
   order by insert_order
  ```
- **workflow workflow.version.activity "Request Submitted"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:85) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Submitted'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "More than 1 day ?"** `condition.sql-query` (f101/readable/application/shared_components/workflows.yaml:121) — sql; Oracle/APEX constructs: TRUNC(date), bind variables (:ITEM); tables: REQUESTS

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
- **workflow workflow.version.activity "Request Under Review"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:172) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Under Review'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "Manual Approval"** `additional-data.sql-query` (f101/readable/application/shared_components/workflows.yaml:211) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: EMPLOYEES, REQUESTS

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
- **workflow workflow.version.activity "Request Approved"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:337) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Approved'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "Request Rejected"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:371) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Rejected'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "Request Submitted"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:494) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Submitted'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "More than 1 day ?"** `condition.sql-query` (f101/readable/application/shared_components/workflows.yaml:530) — sql; Oracle/APEX constructs: TRUNC(date), bind variables (:ITEM); tables: REQUESTS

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
- **workflow workflow.version.activity "Request Under Review"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:581) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Under Review'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "Manual Approval"** `additional-data.sql-query` (f101/readable/application/shared_components/workflows.yaml:620) — sql; Oracle/APEX constructs: bind variables (:ITEM); tables: EMPLOYEES, REQUESTS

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
- **workflow workflow.version.activity "Request Approved"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:746) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Approved'
  WHERE request_id = :REQUEST_ID;
  ```
- **workflow workflow.version.activity "Request Rejected"** `source.pl/sql-code` (f101/readable/application/shared_components/workflows.yaml:780) — plsql; Oracle/APEX constructs: bind variables (:ITEM); tables: REQUESTS

  ```sql
  UPDATE requests
     SET status = 'Rejected'
  WHERE request_id = :REQUEST_ID;
  ```
<!-- /GEN:code -->

## 9. Cross dependencies

### 9.1 Page → component → table (generated)

<!-- GEN:page-tables -->
| page | component | tables / views | access |
|---|---|---|---|
| 1 | region.series Employee Distribution | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Shipping | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Sales | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series IT | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Purchasing | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Finance | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Employee Distribution | EMPLOYEES, JOBS | read |
| 1 | region KPI Cards | EMPLOYEES | read |
| 1 | region.series Salary Distribution | EMPLOYEES, DEPARTMENTS | read |
| 1 | region.series Employee | EMPLOYEES | read |
| 2 | region Employees | EMPLOYEES | read |
| 3 | region Employee Form | EMPLOYEES | read/write via form/grid |
| 4 | region Hierarchy | EMP_HIERARCHY_VIEW | read |
| 5 | region Details | EMPLOYEES | read |
| 5 | region Job History | DEPARTMENTS, JOBS, JOB_HISTORY | read |
| 5 | region Department | EMPLOYEES, DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS | read |
| 5 | region Hierarchy | EMPLOYEES, JOBS | read |
| 5 | process Select First and Last Name | EMPLOYEES | read |
| 6 | region Search Results | DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS | read |
| 7 | region Details | APEX_TASK_PARAMETERS | read |
| 7 | region Comments | APEX_TASKS, APEX_TASK_COMMENTS | read |
| 7 | item P7_NEW_PRIORITY | APEX_TASKS | read |
| 7 | item P7_NEW_DUE_DATE | APEX_TASKS | read |
| 7 | item P7_PARAMETER | APEX_TASK_PARAMETERS | read |
| 7 | item P7_ALL_COMMENTS | APEX_TASKS | read |
| 7 | item P7_ALL_HISTORY | APEX_TASKS | read |
| 8 | region Current Employees | EMPLOYEES | read/write via form/grid |
| 8 | region Job Titles | JOB_DETAILS_VIEW | read/write via form/grid |
| 8 | region Past Employees | EMPLOYEES, JOB_HISTORY | read/write via form/grid |
| 9 | region.series Employees by Job Title | EMPLOYEES, JOBS | read |
| 9 | region.series Average Salary by Job Title | EMPLOYEES, JOBS | read |
| 9 | region.series Min | JOBS | read |
| 9 | region.series Max | JOBS | read |
| 9 | region.series Minimum and Maximum Salary for Each Job Title | JOBS | read |
| 10 | region Employee Drill Down | EMPLOYEES | read |
| 11 | region Locations | DEPARTMENTS, LOCATIONS | read |
| 13 | region Department Form | DEPARTMENTS | read/write via form/grid |
| 14 | region Location Form | LOCATIONS | read/write via form/grid |
| 15 | region Requests | REQUESTS | read |
| 16 | region Request Form | REQUESTS | read/write via form/grid |
| 16 | process.parameter Request Subject | EMPLOYEES, REQUESTS | read |
| 17 | region Calendar | EMPLOYEES, REQUESTS | read |
| 19 | region Activities | APEX_WORKFLOW_ACTIVITIES | read |
| 19 | region Activity Audit | APEX_WORKFLOW_AUDIT | read |
| 19 | region Variables | APEX_WORKFLOW_VARIABLES | read |
| 19 | region Parameters | APEX_WORKFLOW_VARIABLES | read |
| 19 | region History | APEX_WORKFLOW_AUDIT | read |
| 22 | region Quick Edit | EMPLOYEES | read/write via form/grid |
| 7 | lov (inline) P7_PARAMETER | APEX_TASK_PARAMETERS | read |
<!-- /GEN:page-tables -->

### 9.2 Process → package, workflow → page/process, f101 → f102

| from | to | kind | source |
|---|---|---|---|
| p16 process `Request Workflow` (Workflow - Start) | workflow `Request Workflow` | starts instance, passes `REQUEST_SUBJECT` | `f101/.../pages/p00016.yaml` |
| workflow activity `Manual Approval` | task definition `Request Approval` | creates task | workflows.yaml |
| task definition `Request Approval` | page 7 | details page | task_definitions.yaml |
| workflow activities | table `REQUESTS` | UPDATE status | workflows.yaml |
| p7 / p21 processes | `apex_approval` | approve, reject, claim, delegate, comment, priority, due date | p00007.yaml, p00021.yaml |
| p18 / p19 processes | `apex_workflow` | terminate, suspend, resume, retry, update variable | p00019.yaml |
| p9999 processes | `APEX_AUTHENTICATION` | login, username cookie | p09999.yaml |
| `sql/purge_tasks.sql` | `apex_workflow`, `REQUESTS` | removes dev instances, deletes rows | sql/purge_tasks.sql |
| f101 | f102 | none: no link, no shared object; same `HR` schema | f101.yaml, f102.yaml |

```mermaid
flowchart LR
  P15[p15 Requests] --> P16[p16 Request Form]
  P17[p17 Calendar] --> P16
  P16 -- Process Form DML --> REQ[(REQUESTS)]
  P16 -- Workflow Start --> WF{{Request Workflow}}
  WF -- UPDATE status --> REQ
  WF -- Manual Approval --> TASK[[Request Approval task]]
  TASK -- details page --> P7[p7 Task Details]
  P21[p21 Tasks] --> P7
  P7 -- apex_approval --> TASK
  P18[p18 Workflows] --> P19[p19 Workflow Details]
  P19 -- apex_workflow --> WF
  PURGE[sql/purge_tasks.sql] -- remove_development_instances --> WF
  PURGE -- delete --> REQ
  P2[p2 Employees] --> P3[p3 Employee Form] -- DML --> EMP[(EMPLOYEES)]
  P22[p22 Quick Edit grid] -- DML --> EMP
  P6[p6 Departments] --> P13[p13 Department Form] -- DML --> DEP[(DEPARTMENTS)]
  P11[p11 Locations map] --> P14[p14 Location Form] -- DML --> LOC[(LOCATIONS)]
```

## 10. `sql/purge_tasks.sql`

1. `apex_workflow.remove_development_instances(p_application_id => 101)` — removes the workflow
   instances (and their tasks) that were started from workflow versions in development mode of
   application 101.
2. `delete from requests;` — deletes **every** row of `REQUESTS`, unconditionally.
3. `commit;`

Tables touched: `REQUESTS`, plus the APEX workflow/task engine tables. Schedule: none in the
repository (no `dbms_scheduler` job, no automation in the export); it is a manual reset script
for f101 only. See A11.

## 11. Assumptions and open questions

Each item names its source and the decision needed. Units that depend on one carry it in
`openQuestions` in `docs/migration-manifest.json`; later code must cite it as `// ASSUMPTION: A<n>`.

- **A1** Which application is the migration baseline? f101 (24.1.7, 22 pages, workflow 1.3, 16 public pages) or f102 (24.1.0, 19 pages, workflow 1.1, login everywhere). Source `f101/readable/application/f101.yaml:1`, `f102/readable/application/f102.yaml:1`. Decision: baseline app; proposed default f101 with f102 differences documented.
- **A2** Roles ADMIN, MANAGER, EMPLOYEE are not in the export; it has only `Admin Role`/`User Role` (`f101/readable/application/shared_components/acl_roles.yaml:1`) and named task users. Decision: mapping of target roles to these (e.g. ADMIN = Admin Role, EMPLOYEE = User Role, MANAGER = task potential owner) and what each may do. Phase 2 must not invent this.
- **A3** No DDL for `EMPLOYEES`, `DEPARTMENTS`, `JOBS`, `JOB_HISTORY`, `LOCATIONS`, `COUNTRIES`, `REGIONS` (section 6). Source: `f101/readable/application/f101.yaml` (parsing schema `HR`), `README.md`. Decision: may Phase 1 reconstruct them from the public Oracle HR sample schema that the README names, plus the columns of section 6.2?
- **A4** `REQUESTS` is not part of the HR sample schema and has no DDL; only columns `REQUEST_ID, EMPLOYEE_ID, START_DATE, END_DATE, REASON, STATUS, CREATED, UPDATED` are evidenced (`f101/readable/application/pages/p00016.yaml`). Decision: lengths, nullability, key generation, who sets `CREATED`/`UPDATED`.
- **A5** Views `JOB_DETAILS_VIEW` (`f101/readable/application/pages/p00008.yaml:631`) and `EMP_HIERARCHY_VIEW` (`f101/readable/application/pages/p00004.yaml:104`) have no definition. Decision: approve a reconstruction from the columns the pages use, or supply the DDL.
- **A6** `validate_token` (JWT sentry function, `f101/readable/application/shared_components/authentications.yaml:50`) has no source; the JWT scheme is not current. Decision: confirm it is not needed.
- **A7** f101 marks 16 pages `Page Is Public` (anonymous read of salaries etc.), f102 requires login (section 7). Decision: keep anonymous read access or require login.
- **A8** Workflow version: f101 active 1.3 vs development 1.4; f102 active 1.1 with a different duration rule (section 7). Source `f101/readable/application/shared_components/workflows.yaml`, `f102/.../workflows.yaml`. Decision: which version's rule is the business rule.
- **A9** Task outcome values compared by switch "Approved ?" come from the APEX engine (`APPROVED`/`REJECTED`), not from the export (`f101/readable/application/shared_components/workflows.yaml:282`). Decision: confirm these two outcomes only.
- **A10** Approvers are the user names `HR_DEV`, `HR_ADMIN`, `ALICE` (`f101/readable/application/shared_components/task_definitions.yaml`); no users exist in the export. Decision: how approvers are identified in the target (role vs named users) and seed users.
- **A11** `sql/purge_tasks.sql:1` deletes all requests and has no schedule. Decision: port as an admin/dev reset, schedule it, or drop it.
- **A12** Engine behaviour not in the export: claim/delegate/cancel task, terminate/suspend/resume/retry workflow, effect of cancelling a task on the request status (`f101/readable/application/pages/p00007.yaml`, `p00019.yaml`). Decision: which of these actions to port.
- **A13** APEX dictionary views and engine LOVs (`APEX_TASKS`, `APEX_WORKFLOW_*`, task priority/state LOVs) have no PostgreSQL equivalent; their values are APEX built-ins, not in the export. Decision: target tables for tasks/history (Phase 1/2 design).
- **A14** p1 charts use `SYSDATE` and hard-coded year windows (`f101/readable/application/pages/p00001.yaml:270`, `:845`); results depend on seed data dates. Decision: seed data source and date shifting.
- **A15** No request validation (end date before start date, overlapping requests) exists in the export (`p00016.yaml`). Decision: keep the absence of validation (faithful) or add rules (a change).
- **A16** Delete of a request in any status is allowed by p16 `DELETE` (guarded only by `Must Not Be Public User`); workflow instances are not removed. Source `p00016.yaml`. Decision: keep or restrict.

## 12. Risk tiers (generated)

Tier 1 = static or read-only; Tier 2 = CRUD with validation; Tier 3 = workflow across
transactions, authorization, authentication, data deletion jobs. Tier 3 units need a written flow
(sections 5, 10) and human sign-off before Phase 2.

<!-- GEN:risk -->
| unit | kind | name | tier | why | source | open questions |
|---|---|---|---|---|---|---|
| P1.page | page | Home | Tier 1 | static or read-only | f101/readable/application/pages/p00001.yaml:3 | A14 |
| P2.page | page | Employees | Tier 1 | static or read-only | f101/readable/application/pages/p00002.yaml:3 |  |
| P3.page | page | Employee Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00003.yaml:3 |  |
| P3.initialize-form-employee-form | process | Initialize form Employee Form | Tier 1 | static or read-only | f101/readable/application/pages/p00003.yaml:962 |  |
| P3.process-form-employee-form | process | Process form Employee Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00003.yaml:975 |  |
| P3.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00003.yaml:997 |  |
| P4.page | page | Employee Hierarchy | Tier 1 | static or read-only | f101/readable/application/pages/p00004.yaml:3 | A5 |
| P5.page | page | Employee Details | Tier 1 | static or read-only | f101/readable/application/pages/p00005.yaml:3 |  |
| P5.select-first-and-last-name | process | Select First and Last Name | Tier 1 | static or read-only | f101/readable/application/pages/p00005.yaml:1520 |  |
| P6.page | page | Departments | Tier 1 | static or read-only | f101/readable/application/pages/p00006.yaml:3 |  |
| P7.page | page | Task Details | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:3 | A2, A10, A12, A13 |
| P7.claim | process | Claim | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4090 |  |
| P7.approve | process | Approve | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4113 |  |
| P7.reject | process | Reject | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4139 |  |
| P7.release | process | Release | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4165 |  |
| P7.delegate | process | Delegate | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4191 |  |
| P7.change-priority | process | Change Priority | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4218 |  |
| P7.change-due-date | process | Change Due Date | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4245 |  |
| P7.request-information | process | Request Information | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4272 |  |
| P7.submit-information | process | Submit Information | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4299 |  |
| P7.invite-participant | process | Invite Participant | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4326 |  |
| P7.remove-participant | process | Remove Participant | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4353 |  |
| P7.cancel-task | process | Cancel Task | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4380 |  |
| P7.renew-task | process | Renew Task | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4406 |  |
| P7.update-parameter | process | Update Parameter | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4433 |  |
| P7.set-success-message | process | Set Success Message | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00007.yaml:4461 |  |
| P7.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00007.yaml:4482 |  |
| P8.page | page | Job Titles | Tier 1 | static or read-only | f101/readable/application/pages/p00008.yaml:3 | A5 |
| P9.page | page | Charts | Tier 1 | static or read-only | f101/readable/application/pages/p00009.yaml:3 |  |
| P10.page | page | Employee Drill Down | Tier 1 | static or read-only | f101/readable/application/pages/p00010.yaml:3 |  |
| P11.page | page | Locations | Tier 1 | static or read-only | f101/readable/application/pages/p00011.yaml:3 |  |
| P13.page | page | Department Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00013.yaml:3 |  |
| P13.initialize-form-department-form | process | Initialize form Department Form | Tier 1 | static or read-only | f101/readable/application/pages/p00013.yaml:541 |  |
| P13.process-form-department-form | process | Process form Department Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00013.yaml:554 |  |
| P13.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00013.yaml:576 |  |
| P14.page | page | Location Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00014.yaml:3 |  |
| P14.initialize-form-location-form | process | Initialize form Location Form | Tier 1 | static or read-only | f101/readable/application/pages/p00014.yaml:771 |  |
| P14.process-form-location-form | process | Process form Location Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00014.yaml:784 |  |
| P14.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00014.yaml:806 |  |
| P15.page | page | Requests | Tier 1 | static or read-only | f101/readable/application/pages/p00015.yaml:3 | A4 |
| P16.page | page | Request Form | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00016.yaml:3 | A4, A15, A16 |
| P16.initialize-form | process | Initialize Form | Tier 1 | static or read-only | f101/readable/application/pages/p00016.yaml:844 |  |
| P16.process-form | process | Process Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00016.yaml:857 |  |
| P16.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00016.yaml:879 |  |
| P16.request-workflow | process | Request Workflow | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00016.yaml:897 | A8 |
| P17.page | page | Calendar | Tier 1 | static or read-only | f101/readable/application/pages/p00017.yaml:3 |  |
| P18.page | page | Workflows | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00018.yaml:3 | A2, A12, A13 |
| P19.page | page | Workflow Form | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:3 | A12, A13 |
| P19.update-variable | process | Update Variable | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:2081 |  |
| P19.suspend | process | Suspend | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:2114 |  |
| P19.resume | process | Resume | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:2140 |  |
| P19.terminate | process | Terminate | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:2166 |  |
| P19.retry | process | Retry | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00019.yaml:2192 |  |
| P19.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00019.yaml:2218 |  |
| P21.page | page | Tasks | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p00021.yaml:3 | A2, A10, A13 |
| P22.page | page | Quick Edit | Tier 2 | CRUD with validation | f101/readable/application/pages/p00022.yaml:3 |  |
| P22.quick-edit-save-interactive-grid-data | process | Quick Edit - Save Interactive Grid Data | Tier 2 | CRUD with validation | f101/readable/application/pages/p00022.yaml:839 |  |
| P9999.page | page | Login Page | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p09999.yaml:3 | A2, A7 |
| P9999.login | process | Login | Tier 1 | static or read-only | f101/readable/application/pages/p09999.yaml:281 |  |
| P9999.set-username-cookie | process | Set Username Cookie | Tier 1 | static or read-only | f101/readable/application/pages/p09999.yaml:353 |  |
| P9999.get-username-cookie | process | Get Username Cookie | Tier 3 | workflow/approval/authentication across transactions | f101/readable/application/pages/p09999.yaml:410 |  |
| P9999.clear-page-s-cache | process | Clear Page(s) Cache | Tier 1 | static or read-only | f101/readable/application/pages/p09999.yaml:429 |  |
| WF.request-workflow | workflow | Request Workflow | Tier 3 | workflow or security | f101/readable/application/shared_components/workflows.yaml:2 | A8, A9, A12 |
| TASK.request-approval | task-definition | Request Approval | Tier 3 | workflow or security | f101/readable/application/shared_components/task_definitions.yaml:2 | A9, A10 |
| JOB.purge-tasks | scheduled-job | sql/purge_tasks.sql | Tier 3 | deletes data, runs outside a request | sql/purge_tasks.sql:1 | A11 |
| AUTHZ.admin-auth-scheme | authorization-scheme | Admin Auth Scheme | Tier 3 | workflow or security | f101/readable/application/shared_components/authorizations.yaml:2 | A2 |
| AUTHZ.user-auth-scheme | authorization-scheme | User Auth Scheme | Tier 3 | workflow or security | f101/readable/application/shared_components/authorizations.yaml:20 | A2 |
| AUTHN.no-authentication | authentication-scheme | No Authentication | Tier 3 | workflow or security | f101/readable/application/shared_components/authentications.yaml:2 |  |
| AUTHN.oracle-apex-accounts | authentication-scheme | Oracle APEX Accounts | Tier 3 | workflow or security | f101/readable/application/shared_components/authentications.yaml:20 | A2, A7 |
| AUTHN.jwt | authentication-scheme | JWT | Tier 3 | workflow or security | f101/readable/application/shared_components/authentications.yaml:40 | A6 |
| LOV.managers | lov | MANAGERS | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:2 |  |
| LOV.locations | lov | LOCATIONS | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:27 |  |
| LOV.countries | lov | COUNTRIES | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:55 |  |
| LOV.employees | lov | EMPLOYEES | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:75 |  |
| LOV.jobs | lov | JOBS | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:100 |  |
| LOV.departments | lov | DEPARTMENTS | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:120 |  |
| LOV.unified-task-list-lov-priority | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:140 |  |
| LOV.workflow-console-lov-workflow-state | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:162 |  |
| LOV.workflow-console-lov-initiated | lov | WORKFLOW_CONSOLE.LOV.INITIATED | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:184 |  |
| LOV.unified-task-list-lov-due | lov | UNIFIED_TASK_LIST.LOV.DUE | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:231 |  |
| LOV.unified-task-list-lov-type | lov | UNIFIED_TASK_LIST.LOV.TYPE | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:285 |  |
| LOV.unified-task-list-lov-state | lov | UNIFIED_TASK_LIST.LOV.STATE | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:307 |  |
| LOV.unified-task-list-lov-initiated | lov | UNIFIED_TASK_LIST.LOV.INITIATED | Tier 1 | static or read-only | f101/readable/application/shared_components/lovs.yaml:329 |  |
| LIST.navigation-menu | list | Navigation Menu | Tier 1 | static or read-only | f101/readable/application/shared_components/lists.yaml:2 |  |
| LIST.navigation-bar | list | Navigation Bar | Tier 1 | static or read-only | f101/readable/application/shared_components/lists.yaml:351 |  |
| THEME.universal-theme-42 | theme | Universal Theme 42 | Tier 1 | static or read-only | f101/readable/application/shared_components/theme_42/universal_theme.yaml:1 |  |
<!-- /GEN:risk -->
