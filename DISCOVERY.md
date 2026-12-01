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

All pages from both exports (generated). Authorization column = page-level authorization scheme; component
level schemes are in section 4.

<!-- GEN:pages -->
| app | id | name | alias | mode / template | authentication | page authorization scheme | regions (type) | items | processes | dynamic actions | buttons | validations | branches | source |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| f101 | 0 | Global Page |  | Global / Theme Default |  | none |  | 0 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00000.yaml:3 |
| f101 | 1 | Home | HOME | Normal / Theme Default | Page Is Public | none | Employees Distribution by Department (Chart); Salary Growth Over the Years by Department (Chart); Employees Distribution by Job Title (Chart); KPI Cards (Cards); Salary Distribution by Department (Chart); Employees by Hire Date (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00001.yaml:3 |
| f101 | 2 | Employees | EMPLOYEES | Normal / Theme Default | Page Is Public | none | Employees (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | f101/readable/application/pages/p00002.yaml:3 |
| f101 | 3 | Employee Form | EMPLOYEE-FORM | Modal Dialog / Drawer | Page Requires Authentication | none | Employee Form (Form); Buttons (Static Content) | 11 | 3 | 1 | 4 | 0 | 0 | f101/readable/application/pages/p00003.yaml:3 |
| f101 | 4 | Employee Hierarchy | EMPLOYEE-HIERARCHY | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Hierarchy (Tree) | 0 | 0 | 2 | 2 | 0 | 0 | f101/readable/application/pages/p00004.yaml:3 |
| f101 | 5 | Employee Details | EMPLOYEE-DETAILS | Normal / Left Side Column | Page Is Public | none | Employee (Static Content); Details (Classic Report); Breadcrumb (Breadcrumb); Region Display Selector (Region Display Selector); Job History (Classic Report); Department (Classic Report); Hierarchy (Tree) | 3 | 1 | 1 | 1 | 0 | 0 | f101/readable/application/pages/p00005.yaml:3 |
| f101 | 6 | Departments | DEPARTMENTS | Normal / Left Side Column | Page Is Public | none | Breadcrumb (Breadcrumb); Search Results (Cards); Search (Faceted Search); Button Bar (Static Content) | 1 + 5 facets | 0 | 0 | 1 | 0 | 0 | f101/readable/application/pages/p00006.yaml:3 |
| f101 | 7 | Task Details |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Dynamic Content); Overview (Classic Report); Details (Classic Report); Edit Task (Static Content); Delegate (Static Content); Priority (Static Content); Due (Static Content); Request Information (Static Content); Submit Information (Static Content); Invite Participant (Static Content); Remove Participant (Static Content); Cancel Task (Static Content); Edit Parameters (Static Content); Comments (Classic Report); History (Static Content); History (Classic Report); Buttons (Static Content) | 14 | 16 | 13 | 25 | 2 | 1 | f101/readable/application/pages/p00007.yaml:3 |
| f101 | 8 | Job Titles | JOB-TITLES | Normal / Theme Default | Page Is Public | none | Region Display Selector (Region Display Selector); Current Employees (Interactive Grid); Breadcrumb (Breadcrumb); Job Titles (Interactive Grid); Past Employees (Interactive Grid) | 0 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00008.yaml:3 |
| f101 | 9 | Charts | CHARTS | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Percentage of Employees by Job Title (Chart); Average Salary by Job Title (Chart); Salary Range for Each Job (Chart); Minimum and Maximum Salary for Each Job Title (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00009.yaml:3 |
| f101 | 10 | Employee Drill Down | EMPLOYEE-DRILL-DOWN | Modal Dialog / Theme Default | Page Is Public | none | Employee Drill Down (Interactive Report) | 2 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00010.yaml:3 |
| f101 | 11 | Locations | LOCATIONS | Normal / Left Side Column | Page Is Public | none | Breadcrumb (Breadcrumb); Locations (Map); Search (Faceted Search); Button Bar (Static Content) | 0 + 5 facets | 0 | 0 | 1 | 0 | 0 | f101/readable/application/pages/p00011.yaml:3 |
| f101 | 13 | Department Form | DEPARTMENT-FORM | Modal Dialog / Theme Default | Page Is Public | none | Department Form (Form); Buttons (Static Content) | 4 | 3 | 1 | 4 | 0 | 0 | f101/readable/application/pages/p00013.yaml:3 |
| f101 | 14 | Location Form | LOCATION-FORM | Modal Dialog / Theme Default | Page Is Public | none | Location Form (Form); Buttons (Static Content) | 8 | 3 | 1 | 4 | 0 | 0 | f101/readable/application/pages/p00014.yaml:3 |
| f101 | 15 | Requests | REQUESTS | Normal / Theme Default | Page Is Public | none | Requests (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | f101/readable/application/pages/p00015.yaml:3 |
| f101 | 16 | Request Form | REQUEST-FORM | Modal Dialog / Theme Default | Page Is Public | none | Request Form (Form); Buttons (Static Content) | 8 | 4 | 1 | 6 | 0 | 0 | f101/readable/application/pages/p00016.yaml:3 |
| f101 | 17 | Calendar | CALENDAR | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Calendar (Calendar) | 0 | 0 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00017.yaml:3 |
| f101 | 18 | Workflows | WORKFLOWS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Initiated by Me - Smart Filters (Smart Filters); My Workflows  - Report (Content Row) | 2 + 6 facets | 0 | 1 | 0 | 0 | 0 | f101/readable/application/pages/p00018.yaml:3 |
| f101 | 19 | Workflow Form |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Content Row); Activities (Content Row); Activity Audit (Comments); Variables (Content Row); Edit Variable (Static Content); Parameters (Content Row); History (Comments); Workflow Diagram (Workflow Diagram); Buttons (Static Content) | 6 | 6 | 6 | 8 | 0 | 0 | f101/readable/application/pages/p00019.yaml:3 |
| f101 | 21 | Tasks | TASKS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); My Tasks - Smart Filters (Smart Filters); My Tasks - Report (Cards) | 3 + 10 facets | 0 | 6 | 0 | 0 | 0 | f101/readable/application/pages/p00021.yaml:3 |
| f101 | 22 | Quick Edit | QUICK-EDIT | Normal / Theme Default | Page Is Public | none | Breadcrumb (Breadcrumb); Quick Edit (Interactive Grid) | 0 | 1 | 0 | 0 | 0 | 0 | f101/readable/application/pages/p00022.yaml:3 |
| f101 | 9999 | Login Page | LOGIN | Normal / Login | Page Is Public | none | HR APP (Static Content) | 3 | 4 | 0 | 1 | 0 | 0 | f101/readable/application/pages/p09999.yaml:3 |
| f102 | 0 | Global Page |  | Global / Theme Default |  | none |  | 0 | 0 | 0 | 0 | 0 | 0 | f102/readable/application/pages/p00000.yaml:3 |
| f102 | 1 | Home | HOME | Normal / Theme Default | Page Requires Authentication | none | Employees Distribution by Department (Chart); Salary Growth Over the Years by Department (Chart); Employees Distribution by Job Title (Chart); KPI Cards (Cards); Salary Distribution by Department (Chart); Employees by Hire Date (Chart) | 0 | 0 | 0 | 0 | 0 | 0 | f102/readable/application/pages/p00001.yaml:3 |
| f102 | 2 | Employees | EMPLOYEES | Normal / Theme Default | Page Requires Authentication | none | Employees (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | f102/readable/application/pages/p00002.yaml:3 |
| f102 | 3 | Employee Form | EMPLOYEE-FORM | Modal Dialog / Drawer | Page Requires Authentication | none | Employee Form (Form); Buttons (Static Content) | 11 | 3 | 1 | 4 | 0 | 0 | f102/readable/application/pages/p00003.yaml:3 |
| f102 | 4 | Employee Hierarchy | EMPLOYEE-HIERARCHY | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Hierarchy (Tree) | 0 | 0 | 2 | 2 | 0 | 0 | f102/readable/application/pages/p00004.yaml:3 |
| f102 | 5 | Employee Details | EMPLOYEE-DETAILS | Normal / Left Side Column | Page Requires Authentication | none | Employee (Static Content); Details (Classic Report); Breadcrumb (Breadcrumb); Region Display Selector (Region Display Selector); Job History (Classic Report); Department (Classic Report); Hierarchy (Tree) | 3 | 1 | 1 | 1 | 0 | 0 | f102/readable/application/pages/p00005.yaml:3 |
| f102 | 6 | Departments | DEPARTMENTS | Normal / Left Side Column | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Search Results (Cards); Search (Faceted Search); Button Bar (Static Content) | 1 + 5 facets | 0 | 0 | 1 | 0 | 0 | f102/readable/application/pages/p00006.yaml:3 |
| f102 | 7 | Task Details |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Dynamic Content); Overview (Classic Report); Details (Classic Report); Edit Task (Static Content); Delegate (Static Content); Priority (Static Content); Due (Static Content); Request Information (Static Content); Submit Information (Static Content); Invite Participant (Static Content); Remove Participant (Static Content); Cancel Task (Static Content); Edit Parameters (Static Content); Comments (Classic Report); History (Static Content); History (Classic Report); Buttons (Static Content) | 14 | 16 | 13 | 25 | 2 | 1 | f102/readable/application/pages/p00007.yaml:3 |
| f102 | 8 | Job Titles | JOB-TITLES | Normal / Theme Default | Page Requires Authentication | none | Region Display Selector (Region Display Selector); Current Employees (Interactive Grid); Breadcrumb (Breadcrumb); Job Titles (Interactive Grid); Past Employees (Interactive Grid) | 0 | 0 | 0 | 0 | 0 | 0 | f102/readable/application/pages/p00008.yaml:3 |
| f102 | 11 | Locations | LOCATIONS | Normal / Left Side Column | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Locations (Map); Search (Faceted Search); Button Bar (Static Content) | 0 + 5 facets | 0 | 0 | 1 | 0 | 0 | f102/readable/application/pages/p00011.yaml:3 |
| f102 | 13 | Department Form | DEPARTMENT-FORM | Modal Dialog / Theme Default | Page Requires Authentication | none | Department Form (Form); Buttons (Static Content) | 4 | 3 | 1 | 4 | 0 | 0 | f102/readable/application/pages/p00013.yaml:3 |
| f102 | 14 | Location Form | LOCATION-FORM | Modal Dialog / Theme Default | Page Requires Authentication | none | Location Form (Form); Buttons (Static Content) | 8 | 3 | 1 | 4 | 0 | 0 | f102/readable/application/pages/p00014.yaml:3 |
| f102 | 15 | Requests | REQUESTS | Normal / Theme Default | Page Requires Authentication | none | Requests (Interactive Report); Breadcrumb (Breadcrumb) | 0 | 0 | 1 | 1 | 0 | 0 | f102/readable/application/pages/p00015.yaml:3 |
| f102 | 16 | Request Form | REQUEST-FORM | Modal Dialog / Theme Default | Page Requires Authentication | none | Request Form (Form); Buttons (Static Content) | 8 | 4 | 1 | 6 | 0 | 0 | f102/readable/application/pages/p00016.yaml:3 |
| f102 | 17 | Calendar | CALENDAR | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Calendar (Calendar) | 0 | 0 | 0 | 0 | 0 | 0 | f102/readable/application/pages/p00017.yaml:3 |
| f102 | 18 | Workflows | WORKFLOWS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); Initiated by Me - Smart Filters (Smart Filters); My Workflows  - Report (Content Row) | 2 + 6 facets | 0 | 1 | 0 | 0 | 0 | f102/readable/application/pages/p00018.yaml:3 |
| f102 | 19 | Workflow Form |  | Modal Dialog / Drawer | Page Requires Authentication | none | Subject (Content Row); Activities (Content Row); Activity Audit (Comments); Variables (Content Row); Edit Variable (Static Content); Parameters (Content Row); History (Comments); Workflow Diagram (Workflow Diagram); Buttons (Static Content) | 6 | 6 | 6 | 8 | 0 | 0 | f102/readable/application/pages/p00019.yaml:3 |
| f102 | 21 | Tasks | TASKS | Normal / Theme Default | Page Requires Authentication | none | Breadcrumb (Breadcrumb); My Tasks - Smart Filters (Smart Filters); My Tasks - Report (Cards) | 3 + 10 facets | 0 | 6 | 0 | 0 | 0 | f102/readable/application/pages/p00021.yaml:3 |
| f102 | 9999 | Login Page | LOGIN | Normal / Login | Page Is Public | none | HR APP (Static Content) | 3 | 4 | 0 | 1 | 0 | 0 | f102/readable/application/pages/p09999.yaml:3 |
<!-- /GEN:pages -->

### 2.1 Page components and what each does (both applications, generated)

<!-- GEN:page-details -->
#### f101 Page 0: Global Page

Global Page: no page components defined.

#### f101 Page 1: Home

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employees Distribution by Department | Chart |  |  | f101/readable/application/pages/p00001.yaml:41 |
| Salary Growth Over the Years by Department | Chart |  |  | f101/readable/application/pages/p00001.yaml:158 |
| Employees Distribution by Job Title | Chart |  |  | f101/readable/application/pages/p00001.yaml:678 |
| KPI Cards | Cards | SQL Query |  | f101/readable/application/pages/p00001.yaml:797 |
| Salary Distribution by Department | Chart |  |  | f101/readable/application/pages/p00001.yaml:910 |
| Employees by Hire Date | Chart |  |  | f101/readable/application/pages/p00001.yaml:1073 |

#### f101 Page 2: Employees

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employees | Interactive Report | SQL Query |  | f101/readable/application/pages/p00002.yaml:41 |
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00002.yaml:774 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 3 (Employee Form) | if User is Authenticated (not public) | f101/readable/application/pages/p00002.yaml:818 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Employees | Refresh: Employees | f101/readable/application/pages/p00002.yaml:853 |

#### f101 Page 3: Employee Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employee Form | Form | Table / View / EMPLOYEES |  | f101/readable/application/pages/p00003.yaml:44 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00003.yaml:93 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00003.yaml:794 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:820 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:861 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P3_EMPLOYEE_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00003.yaml:897 |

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

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Employee Form | Form - Initialization | Before Header |  | Employee Form |  |  | f101/readable/application/pages/p00003.yaml:962 |
| Process form Employee Form | Form - Automatic Row Processing (DML) | Processing |  | Employee Form |  |  | f101/readable/application/pages/p00003.yaml:975 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f101/readable/application/pages/p00003.yaml:997 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00003.yaml:934 |

#### f101 Page 4: Employee Hierarchy

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00004.yaml:41 |
| Hierarchy | Tree | SQL Query |  | f101/readable/application/pages/p00004.yaml:84 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CONTRACT_ALL | Collapse All | Defined by Dynamic Action: Collapse Tree: Hierarchy |  | f101/readable/application/pages/p00004.yaml:165 |
| EXPAND_ALL | Expand All | Defined by Dynamic Action: Expand Tree: Hierarchy |  | f101/readable/application/pages/p00004.yaml:189 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| CONTRACT_ALL | Click | Button CONTRACT_ALL | Collapse Tree: Hierarchy | f101/readable/application/pages/p00004.yaml:214 |
| EXPAND_ALL | Click | Button EXPAND_ALL | Expand Tree: Hierarchy | f101/readable/application/pages/p00004.yaml:245 |

#### f101 Page 5: Employee Details

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employee | Static Content |  |  | f101/readable/application/pages/p00005.yaml:41 |
| Details | Classic Report | Table / View / EMPLOYEES |  | f101/readable/application/pages/p00005.yaml:81 |
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00005.yaml:522 |
| Region Display Selector | Region Display Selector |  |  | f101/readable/application/pages/p00005.yaml:567 |
| Job History | Classic Report | SQL Query |  | f101/readable/application/pages/p00005.yaml:607 |
| Department | Classic Report | SQL Query |  | f101/readable/application/pages/p00005.yaml:876 |
| Hierarchy | Tree | SQL Query |  | f101/readable/application/pages/p00005.yaml:1268 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| Up | Navigate Up | Redirect to Page in this Application → page 2 (Employees) |  | f101/readable/application/pages/p00005.yaml:1458 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P5_EMPLOYEE_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1367 |
| P5_FIRST_NAME | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1397 |
| P5_LAST_NAME | Hidden |  |  |  |  |  | f101/readable/application/pages/p00005.yaml:1427 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Select First and Last Name | Execute Code | Before Header |  | EMPLOYEES |  |  | f101/readable/application/pages/p00005.yaml:1520 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Expand Tree | Page Load |  | Expand Tree: Hierarchy | f101/readable/application/pages/p00005.yaml:1490 |

#### f101 Page 6: Departments

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00006.yaml:41 |
| Search Results | Cards | SQL Query |  | f101/readable/application/pages/p00006.yaml:84 |
| Search | Faceted Search |  |  | f101/readable/application/pages/p00006.yaml:206 |
| Button Bar | Static Content |  |  | f101/readable/application/pages/p00006.yaml:646 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 6 (Departments) |  | f101/readable/application/pages/p00006.yaml:756 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P6_ORDER_BY | Select List | Order By | yes |  | STATIC2:Department Name;DEPARTMENT_NAME; default DEPARTMENT_NAME |  | f101/readable/application/pages/p00006.yaml:690 |

#### f101 Page 7: Task Details

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Subject | Dynamic Content |  |  | f101/readable/application/pages/p00007.yaml:43 |
| Overview | Classic Report | SQL Query |  | f101/readable/application/pages/p00007.yaml:118 |
| Details | Classic Report | SQL Query |  | f101/readable/application/pages/p00007.yaml:441 |
| Edit Task | Static Content |  |  | f101/readable/application/pages/p00007.yaml:595 |
| Delegate | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:635 |
| Priority | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:687 |
| Due | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:739 |
| Request Information | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:791 |
| Submit Information | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:843 |
| Invite Participant | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:895 |
| Remove Participant | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:947 |
| Cancel Task | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:999 |
| Edit Parameters | Static Content |  | if Expression | f101/readable/application/pages/p00007.yaml:1056 |
| Comments | Classic Report | SQL Query |  | f101/readable/application/pages/p00007.yaml:1108 |
| History | Static Content |  |  | f101/readable/application/pages/p00007.yaml:1608 |
| History | Classic Report | SQL Query |  | f101/readable/application/pages/p00007.yaml:1650 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00007.yaml:1881 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RELEASE | Release | Submit Page: process Release (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f101/readable/application/pages/p00007.yaml:2714 |
| OPEN_DELEGATE_DIALOG | Delegate | Defined by Dynamic Action: Open Region: Delegate | if Expression | f101/readable/application/pages/p00007.yaml:2755 |
| OPEN_PRIORITY_DIALOG | Change Priority | Defined by Dynamic Action: Open Region: Priority | if Expression | f101/readable/application/pages/p00007.yaml:2794 |
| OPEN_DUE_DIALOG | Change Due Date | Defined by Dynamic Action: Open Region: Due | if Expression | f101/readable/application/pages/p00007.yaml:2833 |
| OPEN_REQUEST_INFORMATION_DIALOG | Request Information | Defined by Dynamic Action: Open Region: Request Information | if Expression | f101/readable/application/pages/p00007.yaml:2872 |
| OPEN_SUBMIT_INFORMATION_DIALOG | Submit Information | Defined by Dynamic Action: Open Region: Submit Information | if Expression | f101/readable/application/pages/p00007.yaml:2911 |
| OPEN_INVITE_PARTICIPANT_DIALOG | Invite Participant | Defined by Dynamic Action: Open Region: Invite Participant | if Expression | f101/readable/application/pages/p00007.yaml:2950 |
| OPEN_REMOVE_PARTICIPANT_DIALOG | Remove Participant | Defined by Dynamic Action: Open Region: Remove Participant | if Expression | f101/readable/application/pages/p00007.yaml:2989 |
| OPEN_CANCEL_TASK_DIALOG | Cancel Task | Defined by Dynamic Action: Open Region: Cancel Task | if Expression | f101/readable/application/pages/p00007.yaml:3028 |
| RENEW | Renew Task | Submit Page: process Renew Task (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page | if Expression | f101/readable/application/pages/p00007.yaml:3067 |
| OPEN_EDIT_PARAMETERS_DIALOG | Edit | Defined by Dynamic Action: Open Region: Edit Parameters | if Expression | f101/readable/application/pages/p00007.yaml:3108 |
| DELEGATE | Delegate | Submit Page: process Delegate (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3148 |
| SET_PRIORITY | Change Priority | Submit Page: process Change Priority (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3176 |
| SET_DUE | Change Due Date | Submit Page: process Change Due Date (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3204 |
| REQUEST_INFORMATION | Request Information | Submit Page: process Request Information (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3232 |
| SUBMIT_INFORMATION | Submit Information | Submit Page: process Submit Information (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3260 |
| INVITE_PARTICIPANT | Invite Participant | Submit Page: process Invite Participant (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3288 |
| REMOVE_PARTICIPANT | Remove Participant | Submit Page: process Remove Participant (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3316 |
| CANCEL_TASK | Cancel Task | Submit Page: process Cancel Task (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3344 |
| UPDATE_PARAMETER | Apply Changes | Submit Page: process Update Parameter (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f101/readable/application/pages/p00007.yaml:3374 |
| ADD_COMMENT | Add Comment | Defined by Dynamic Action: Execute Server-side Code (Adds a comment to the human task via apex_approval.add_task_comment), Refresh: Comments, Clear: P7_COMMENT_TEXT, Set Focus: P7_COMMENT_TEXT, Refresh: History |  | f101/readable/application/pages/p00007.yaml:3402 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00007.yaml:3429 |
| CLAIM | Claim Task | Submit Page: process Claim (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page | if Expression | f101/readable/application/pages/p00007.yaml:3455 |
| REJECT | Reject | Submit Page: process Reject (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f101/readable/application/pages/p00007.yaml:3491 |
| APPROVE | Approve | Submit Page: process Approve (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f101/readable/application/pages/p00007.yaml:3531 |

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

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Claim | Human Task - Manage | Processing | when button CLAIM pressed |  |  | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4107] | f101/readable/application/pages/p00007.yaml:4090 |
| Approve | Human Task - Manage | Processing | when button APPROVE pressed |  | Task approved [f101/readable/application/pages/p00007.yaml:4130] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4133] | f101/readable/application/pages/p00007.yaml:4113 |
| Reject | Human Task - Manage | Processing | when button REJECT pressed |  | Task rejected [f101/readable/application/pages/p00007.yaml:4156] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4159] | f101/readable/application/pages/p00007.yaml:4139 |
| Release | Human Task - Manage | Processing | when button RELEASE pressed |  | Task released - can now be claimed by others [f101/readable/application/pages/p00007.yaml:4182] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4185] | f101/readable/application/pages/p00007.yaml:4165 |
| Delegate | Human Task - Manage | Processing | when button DELEGATE pressed |  | Task delegated to &P7_NEW_OWNER!HTML. [f101/readable/application/pages/p00007.yaml:4209] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4212] | f101/readable/application/pages/p00007.yaml:4191 |
| Change Priority | Human Task - Manage | Processing | when button SET_PRIORITY pressed |  | Task priority changed [f101/readable/application/pages/p00007.yaml:4236] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4239] | f101/readable/application/pages/p00007.yaml:4218 |
| Change Due Date | Human Task - Manage | Processing | when button SET_DUE pressed |  | Task due date updated [f101/readable/application/pages/p00007.yaml:4263] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4266] | f101/readable/application/pages/p00007.yaml:4245 |
| Request Information | Human Task - Manage | Processing | when button REQUEST_INFORMATION pressed |  | Information requested [f101/readable/application/pages/p00007.yaml:4290] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4293] | f101/readable/application/pages/p00007.yaml:4272 |
| Submit Information | Human Task - Manage | Processing | when button SUBMIT_INFORMATION pressed |  | Information submitted [f101/readable/application/pages/p00007.yaml:4317] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4320] | f101/readable/application/pages/p00007.yaml:4299 |
| Invite Participant | Human Task - Manage | Processing | when button INVITE_PARTICIPANT pressed |  | Participant &P7_NEW_POTENTIAL_OWNER!HTML. added to task as potential owner [f101/readable/application/pages/p00007.yaml:4344] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4347] | f101/readable/application/pages/p00007.yaml:4326 |
| Remove Participant | Human Task - Manage | Processing | when button REMOVE_PARTICIPANT pressed |  | Participant &P7_POTENTIAL_OWNER!HTML. removed from task. [f101/readable/application/pages/p00007.yaml:4371] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4374] | f101/readable/application/pages/p00007.yaml:4353 |
| Cancel Task | Human Task - Manage | Processing | when button CANCEL_TASK pressed |  | Task canceled [f101/readable/application/pages/p00007.yaml:4397] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4400] | f101/readable/application/pages/p00007.yaml:4380 |
| Renew Task | Human Task - Manage | Processing | when button RENEW pressed |  | Task renewed [f101/readable/application/pages/p00007.yaml:4424] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4427] | f101/readable/application/pages/p00007.yaml:4406 |
| Update Parameter | Human Task - Manage | Processing | when button UPDATE_PARAMETER pressed |  | Parameter updated [f101/readable/application/pages/p00007.yaml:4452] | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4455] | f101/readable/application/pages/p00007.yaml:4433 |
| Set Success Message | Execute Code | Processing |  |  |  | #SQLERRM_TEXT# [f101/readable/application/pages/p00007.yaml:4479] | f101/readable/application/pages/p00007.yaml:4461 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE` |  | &P7_SUCCESS_MESSAGE. [f101/readable/application/pages/p00007.yaml:4498] |  | f101/readable/application/pages/p00007.yaml:4482 |

| validation | type | item | message (verbatim) | condition | source |
|---|---|---|---|---|---|
| New Potential Owner | Item is NOT NULL | P7_NEW_POTENTIAL_OWNER | Please provide a new potential owner [f101/readable/application/pages/p00007.yaml:4061] | when button INVITE_PARTICIPANT pressed | f101/readable/application/pages/p00007.yaml:4047 |
| New Value | Item is NOT NULL | P7_NEW_VALUE | Please provide a new parameter value [f101/readable/application/pages/p00007.yaml:4082] | when button UPDATE_PARAMETER pressed | f101/readable/application/pages/p00007.yaml:4068 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Delegate | Click | Button OPEN_DELEGATE_DIALOG | Open Region: Delegate | f101/readable/application/pages/p00007.yaml:3571 |
| Change Priority | Click | Button OPEN_PRIORITY_DIALOG | Open Region: Priority | f101/readable/application/pages/p00007.yaml:3602 |
| Change Due Date | Click | Button OPEN_DUE_DIALOG | Open Region: Due | f101/readable/application/pages/p00007.yaml:3633 |
| Request Information | Click | Button OPEN_REQUEST_INFORMATION_DIALOG | Open Region: Request Information | f101/readable/application/pages/p00007.yaml:3664 |
| Submit Information | Click | Button OPEN_SUBMIT_INFORMATION_DIALOG | Open Region: Submit Information | f101/readable/application/pages/p00007.yaml:3695 |
| Invite Participant | Click | Button OPEN_INVITE_PARTICIPANT_DIALOG | Open Region: Invite Participant | f101/readable/application/pages/p00007.yaml:3726 |
| Remove Participant | Click | Button OPEN_REMOVE_PARTICIPANT_DIALOG | Open Region: Remove Participant | f101/readable/application/pages/p00007.yaml:3757 |
| Open Cancel Task Dialog | Click | Button OPEN_CANCEL_TASK_DIALOG | Open Region: Cancel Task | f101/readable/application/pages/p00007.yaml:3788 |
| Edit Parameters | Click | Button OPEN_EDIT_PARAMETERS_DIALOG | Open Region: Edit Parameters | f101/readable/application/pages/p00007.yaml:3819 |
| Refresh - Comments | Change | Item(s) P7_ALL_COMMENTS | Refresh: Comments | f101/readable/application/pages/p00007.yaml:3850 |
| Refresh - History | Change | Item(s) P7_ALL_HISTORY | Refresh: History | f101/readable/application/pages/p00007.yaml:3882 |
| Add Comment | Click | Button ADD_COMMENT | Execute Server-side Code (Adds a comment to the human task via apex_approval.add_task_comment); Refresh: Comments; Clear: P7_COMMENT_TEXT; Set Focus: P7_COMMENT_TEXT; Refresh: History | f101/readable/application/pages/p00007.yaml:3914 |
| Cancel | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00007.yaml:4019 |

| branch | type | target | source |
|---|---|---|---|
| Reload Dialog | Page or URL (Redirect) | f?p=&APP_ID.:&APP_PAGE_ID.:&APP_SESSION.::&DEBUG.::P7_TASK_ID:&P7_TASK_ID.&success_msg=#SUCCESS_MSG# | f101/readable/application/pages/p00007.yaml:4508 |

#### f101 Page 8: Job Titles

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Region Display Selector | Region Display Selector |  |  | f101/readable/application/pages/p00008.yaml:41 |
| Current Employees | Interactive Grid | SQL Query |  | f101/readable/application/pages/p00008.yaml:81 |
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00008.yaml:578 |
| Job Titles | Interactive Grid | Table / View / JOB_DETAILS_VIEW |  | f101/readable/application/pages/p00008.yaml:621 |
| Past Employees | Interactive Grid | SQL Query |  | f101/readable/application/pages/p00008.yaml:1109 |

#### f101 Page 9: Charts

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00009.yaml:41 |
| Percentage of Employees by Job Title | Chart |  |  | f101/readable/application/pages/p00009.yaml:84 |
| Average Salary by Job Title | Chart |  |  | f101/readable/application/pages/p00009.yaml:195 |
| Salary Range for Each Job | Chart |  |  | f101/readable/application/pages/p00009.yaml:359 |
| Minimum and Maximum Salary for Each Job Title | Chart |  |  | f101/readable/application/pages/p00009.yaml:561 |

#### f101 Page 10: Employee Drill Down

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employee Drill Down | Interactive Report | Table / View / EMPLOYEES |  | f101/readable/application/pages/p00010.yaml:44 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P10_DEPARTMENT_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00010.yaml:472 |
| P10_JOB_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00010.yaml:502 |

#### f101 Page 11: Locations

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00011.yaml:41 |
| Locations | Map | SQL Query |  | f101/readable/application/pages/p00011.yaml:84 |
| Search | Faceted Search |  |  | f101/readable/application/pages/p00011.yaml:215 |
| Button Bar | Static Content |  |  | f101/readable/application/pages/p00011.yaml:655 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 11 (Locations) |  | f101/readable/application/pages/p00011.yaml:699 |

#### f101 Page 13: Department Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Department Form | Form | Table / View / DEPARTMENTS |  | f101/readable/application/pages/p00013.yaml:44 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00013.yaml:93 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00013.yaml:373 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:399 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:440 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P13_DEPARTMENT_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00013.yaml:476 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P13_DEPARTMENT_ID | Display Only | Department ID |  | DEPARTMENT_ID |  |  | f101/readable/application/pages/p00013.yaml:132 |
| P13_DEPARTMENT_NAME | Text Field | Department Name | yes | DEPARTMENT_NAME | max 30 |  | f101/readable/application/pages/p00013.yaml:184 |
| P13_MANAGER_ID | Select List | Manager |  | MANAGER_ID | MANAGERS |  | f101/readable/application/pages/p00013.yaml:244 |
| P13_LOCATION_ID | Select List | Location |  | LOCATION_ID | LOCATIONS |  | f101/readable/application/pages/p00013.yaml:308 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Department Form | Form - Initialization | Before Header |  | Department Form |  |  | f101/readable/application/pages/p00013.yaml:541 |
| Process form Department Form | Form - Automatic Row Processing (DML) | Processing |  | Department Form |  |  | f101/readable/application/pages/p00013.yaml:554 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f101/readable/application/pages/p00013.yaml:576 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00013.yaml:513 |

#### f101 Page 14: Location Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Location Form | Form | Table / View / LOCATIONS |  | f101/readable/application/pages/p00014.yaml:44 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00014.yaml:93 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00014.yaml:603 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:629 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:670 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P14_LOCATION_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00014.yaml:706 |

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

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Location Form | Form - Initialization | Before Header |  | Location Form |  |  | f101/readable/application/pages/p00014.yaml:771 |
| Process form Location Form | Form - Automatic Row Processing (DML) | Processing |  | Location Form |  |  | f101/readable/application/pages/p00014.yaml:784 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f101/readable/application/pages/p00014.yaml:806 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00014.yaml:743 |

#### f101 Page 15: Requests

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Requests | Interactive Report | Table / View / REQUESTS |  | f101/readable/application/pages/p00015.yaml:41 |
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00015.yaml:545 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 16 (Request Form) | authorization: Must Not Be Public User | f101/readable/application/pages/p00015.yaml:589 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Requests | Refresh: Requests | f101/readable/application/pages/p00015.yaml:624 |

#### f101 Page 16: Request Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Request Form | Form | Table / View / REQUESTS |  | f101/readable/application/pages/p00016.yaml:44 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00016.yaml:93 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| UPDATE-BEFORE-SUBMIT | Submit Request | Submit Page (SQL UPDATE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog); process Request Workflow (Workflow) [if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`] | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:599 |
| INSERT-BEFORE-SUBMIT | Submit Request | Submit Page (SQL INSERT action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog); process Request Workflow (Workflow) [if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`] | if Expression `:P16_REQUEST_ID IS NULL`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:636 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00016.yaml:673 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Item is NOT NULL `P16_REQUEST_ID`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:699 |
| UPDATE | Save Only | Submit Page (SQL UPDATE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:741 |
| INSERT | Save Only | Submit Page (SQL INSERT action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Expression `:P16_REQUEST_ID IS NULL`; authorization: Must Not Be Public User | f101/readable/application/pages/p00016.yaml:778 |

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

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize Form | Form - Initialization | Before Header |  | Request Form |  |  | f101/readable/application/pages/p00016.yaml:844 |
| Process Form | Form - Automatic Row Processing (DML) | Processing |  | Request Form |  |  | f101/readable/application/pages/p00016.yaml:857 |
| Close Dialog | Close Dialog | Processing |  |  |  |  | f101/readable/application/pages/p00016.yaml:879 |
| Request Workflow | Workflow | Processing | if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')` |  |  |  | f101/readable/application/pages/p00016.yaml:897 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00016.yaml:816 |

#### f101 Page 17: Calendar

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00017.yaml:41 |
| Calendar | Calendar | SQL Query |  | f101/readable/application/pages/p00017.yaml:84 |

#### f101 Page 18: Workflows

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00018.yaml:40 |
| Initiated by Me - Smart Filters | Smart Filters |  |  | f101/readable/application/pages/p00018.yaml:83 |
| My Workflows  - Report | Content Row | SQL Query |  | f101/readable/application/pages/p00018.yaml:586 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P18_WORKFLOW_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00018.yaml:925 |
| P18_SORT_BY | Select List | Sort By |  |  | STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON |  | f101/readable/application/pages/p00018.yaml:955 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Refresh - Initiated by Me - Report | Dialog Closed or Canceled | Region My Workflows  - Report | Refresh: My Workflows  - Report; Refresh: Initiated by Me - Smart Filters | f101/readable/application/pages/p00018.yaml:1021 |

#### f101 Page 19: Workflow Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Subject | Content Row | SQL Query |  | f101/readable/application/pages/p00019.yaml:43 |
| Activities | Content Row | SQL Query |  | f101/readable/application/pages/p00019.yaml:209 |
| Activity Audit | Comments | SQL Query |  | f101/readable/application/pages/p00019.yaml:540 |
| Variables | Content Row | SQL Query |  | f101/readable/application/pages/p00019.yaml:686 |
| Edit Variable | Static Content |  |  | f101/readable/application/pages/p00019.yaml:847 |
| Parameters | Content Row | SQL Query |  | f101/readable/application/pages/p00019.yaml:887 |
| History | Comments | SQL Query |  | f101/readable/application/pages/p00019.yaml:999 |
| Workflow Diagram | Workflow Diagram |  |  | f101/readable/application/pages/p00019.yaml:1145 |
| Buttons | Static Content |  |  | f101/readable/application/pages/p00019.yaml:1187 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL_ACTIVITY_AUDIT | Cancel | Defined by Dynamic Action: Close Region: Activity Audit |  | f101/readable/application/pages/p00019.yaml:1457 |
| CANCEL_EDIT_VARIABLE | Cancel | Defined by Dynamic Action: Set Value: P48_NEW_VALUE, Close Region: Edit Variable |  | f101/readable/application/pages/p00019.yaml:1483 |
| UPDATE_VARIABLE | Apply Changes | Submit Page: process Update Variable (Execute Code) |  | f101/readable/application/pages/p00019.yaml:1509 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f101/readable/application/pages/p00019.yaml:1537 |
| SUSPEND | Suspend | Submit Page: process Suspend (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f101/readable/application/pages/p00019.yaml:1563 |
| RESUME | Resume | Submit Page: process Resume (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f101/readable/application/pages/p00019.yaml:1601 |
| TERMINATE | Terminate | Submit Page: process Terminate (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f101/readable/application/pages/p00019.yaml:1639 |
| RETRY | Retry | Submit Page: process Retry (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f101/readable/application/pages/p00019.yaml:1677 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P19_WORKFLOW_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1229 |
| P19_ACTIVITY_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1259 |
| P19_VARIABLE_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1289 |
| P19_VARIABLE_LABEL | Display Only | Variable |  |  |  |  | f101/readable/application/pages/p00019.yaml:1319 |
| P19_CURRENT_VALUE | Hidden |  |  |  |  |  | f101/readable/application/pages/p00019.yaml:1368 |
| P19_NEW_VALUE | Textarea | New Value |  |  | max 4000 |  | f101/readable/application/pages/p00019.yaml:1398 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Update Variable | Execute Code | Processing | when button UPDATE_VARIABLE pressed |  | Variable updated [f101/readable/application/pages/p00019.yaml:2105] | #SQLERRM_TEXT# [f101/readable/application/pages/p00019.yaml:2108] | f101/readable/application/pages/p00019.yaml:2081 |
| Suspend | Workflow | Processing | when button SUSPEND pressed |  | Workflow suspended [f101/readable/application/pages/p00019.yaml:2131] | #SQLERRM_TEXT# [f101/readable/application/pages/p00019.yaml:2134] | f101/readable/application/pages/p00019.yaml:2114 |
| Resume | Workflow | Processing | when button RESUME pressed |  | Workflow resumed [f101/readable/application/pages/p00019.yaml:2157] | #SQLERRM_TEXT# [f101/readable/application/pages/p00019.yaml:2160] | f101/readable/application/pages/p00019.yaml:2140 |
| Terminate | Workflow | Processing | when button TERMINATE pressed |  | Workflow terminated [f101/readable/application/pages/p00019.yaml:2183] | #SQLERRM_TEXT# [f101/readable/application/pages/p00019.yaml:2186] | f101/readable/application/pages/p00019.yaml:2166 |
| Retry | Workflow | Processing | when button RETRY pressed |  | Workflow retried [f101/readable/application/pages/p00019.yaml:2209] | #SQLERRM_TEXT# [f101/readable/application/pages/p00019.yaml:2212] | f101/readable/application/pages/p00019.yaml:2192 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `UPDATE_VARIABLE` |  |  |  | f101/readable/application/pages/p00019.yaml:2218 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Activity Audit | Click | jQuery Selector a.audit | Open Region: Activity Audit; Set Value: P19_ACTIVITY_ID (Reads the triggering element's data-id for Activity Audit); Refresh: Activity Audit | f101/readable/application/pages/p00019.yaml:1716 |
| Cancel Activity Audit | Click | Button CANCEL_ACTIVITY_AUDIT | Close Region: Activity Audit | f101/readable/application/pages/p00019.yaml:1785 |
| Edit Variable | Click | jQuery Selector a.variable | Open Region: Edit Variable; Disable; Set Value: P19_VARIABLE_ID (Reads the triggering element's data-id for Edit Variable); Set Value: P19_VARIABLE_LABEL (Reads the triggering element's data-label for Edit Variable); Set Value: P19_CURRENT_VALUE, P19_NEW_VALUE (Reads the triggering element's data-value for Edit Variable); Set Focus: P19_NEW_VALUE | f101/readable/application/pages/p00019.yaml:1816 |
| Cancel Edit Variable | Click | Button CANCEL_EDIT_VARIABLE | Set Value: P48_NEW_VALUE; Close Region: Edit Variable | f101/readable/application/pages/p00019.yaml:1949 |
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f101/readable/application/pages/p00019.yaml:2002 |
| Disable/Enable Update Button | Key Release | Item(s) P19_NEW_VALUE | Enable; Disable | f101/readable/application/pages/p00019.yaml:2029 |

#### f101 Page 21: Tasks

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00021.yaml:40 |
| My Tasks - Smart Filters | Smart Filters |  |  | f101/readable/application/pages/p00021.yaml:83 |
| My Tasks - Report | Cards | SQL Query |  | f101/readable/application/pages/p00021.yaml:923 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P21_TASK_ID | Hidden |  |  |  |  |  | f101/readable/application/pages/p00021.yaml:1143 |
| P21_SORT_BY | Select List | Sort by |  |  | STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON |  | f101/readable/application/pages/p00021.yaml:1173 |
| P21_SHOW_EXPIRED | Checkbox | Show expired tasks |  |  |  |  | f101/readable/application/pages/p00021.yaml:1238 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Show Success Message | Dialog Closed or Canceled | jQuery Selector body | Execute JavaScript Code (Displays the success text supplied by the triggering event) | f101/readable/application/pages/p00021.yaml:1293 |
| Claim | Click | jQuery Selector a.claim | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Claim); Execute Server-side Code (Claims the human task via apex_approval.claim_task); Execute JavaScript Code (Displays the success message “Task claimed”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f101/readable/application/pages/p00021.yaml:1326 |
| Approve | Click | jQuery Selector a.approve | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Approve); Execute Server-side Code (Approves the human task via apex_approval.approve_task); Execute JavaScript Code (Displays the success message “Task approved”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f101/readable/application/pages/p00021.yaml:1435 |
| Reject | Click | jQuery Selector a.reject | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Reject); Execute Server-side Code (Rejects the human task via apex_approval.reject_task); Execute JavaScript Code (Displays the success message “Task rejected”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f101/readable/application/pages/p00021.yaml:1544 |
| Refresh - My Tasks - Report | Dialog Closed or Canceled | Region My Tasks - Report | Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters | f101/readable/application/pages/p00021.yaml:1653 |
| Refresh - My Tasks - Report | Change | Item(s) P21_SHOW_EXPIRED | Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters | f101/readable/application/pages/p00021.yaml:1699 |

#### f101 Page 22: Quick Edit

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f101/readable/application/pages/p00022.yaml:41 |
| Quick Edit | Interactive Grid | Table / View / EMPLOYEES |  | f101/readable/application/pages/p00022.yaml:84 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Quick Edit - Save Interactive Grid Data | Interactive Grid - Automatic Row Processing (DML) | Processing |  | Quick Edit |  |  | f101/readable/application/pages/p00022.yaml:839 |

#### f101 Page 9999: Login Page

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| HR APP | Static Content |  |  | f101/readable/application/pages/p09999.yaml:41 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| LOGIN | Sign In | Submit Page: process Login (Invoke API); process Set Username Cookie (Invoke API); process Clear Page(s) Cache (Clear Session State) |  | f101/readable/application/pages/p09999.yaml:252 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P9999_USERNAME | Text Field | Username |  |  | max 100 |  | f101/readable/application/pages/p09999.yaml:83 |
| P9999_PASSWORD | Password | Password |  |  | max 100 |  | f101/readable/application/pages/p09999.yaml:144 |
| P9999_REMEMBER | Checkbox | Remember username |  |  |  | if Expression `apex_authentication.persistent_cookies_enabled` | f101/readable/application/pages/p09999.yaml:198 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Login | Invoke API | Processing |  |  |  |  | f101/readable/application/pages/p09999.yaml:281 |
| Set Username Cookie | Invoke API | Processing |  |  |  |  | f101/readable/application/pages/p09999.yaml:353 |
| Get Username Cookie | Execute Code | Before Header |  |  |  |  | f101/readable/application/pages/p09999.yaml:410 |
| Clear Page(s) Cache | Clear Session State | Processing |  |  |  |  | f101/readable/application/pages/p09999.yaml:429 |

#### f102 Page 0: Global Page

Global Page: no page components defined.

#### f102 Page 1: Home

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employees Distribution by Department | Chart |  |  | f102/readable/application/pages/p00001.yaml:40 |
| Salary Growth Over the Years by Department | Chart |  |  | f102/readable/application/pages/p00001.yaml:147 |
| Employees Distribution by Job Title | Chart |  |  | f102/readable/application/pages/p00001.yaml:667 |
| KPI Cards | Cards | SQL Query |  | f102/readable/application/pages/p00001.yaml:776 |
| Salary Distribution by Department | Chart |  |  | f102/readable/application/pages/p00001.yaml:889 |
| Employees by Hire Date | Chart |  |  | f102/readable/application/pages/p00001.yaml:1052 |

#### f102 Page 2: Employees

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employees | Interactive Report | SQL Query |  | f102/readable/application/pages/p00002.yaml:40 |
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00002.yaml:772 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 3 (Employee Form) |  | f102/readable/application/pages/p00002.yaml:816 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Employees | Refresh: Employees | f102/readable/application/pages/p00002.yaml:848 |

#### f102 Page 3: Employee Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employee Form | Form | Table / View / EMPLOYEES |  | f102/readable/application/pages/p00003.yaml:44 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00003.yaml:93 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00003.yaml:794 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P3_EMPLOYEE_ID` | f102/readable/application/pages/p00003.yaml:820 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P3_EMPLOYEE_ID` | f102/readable/application/pages/p00003.yaml:857 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Employee Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P3_EMPLOYEE_ID` | f102/readable/application/pages/p00003.yaml:890 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P3_EMPLOYEE_ID | Display Only | Employee Id |  | EMPLOYEE_ID |  |  | f102/readable/application/pages/p00003.yaml:132 |
| P3_FIRST_NAME | Text Field | First Name | yes | FIRST_NAME | max 20 |  | f102/readable/application/pages/p00003.yaml:184 |
| P3_LAST_NAME | Text Field | Last Name | yes | LAST_NAME | max 25 |  | f102/readable/application/pages/p00003.yaml:244 |
| P3_EMAIL | Text Field | Email | yes | EMAIL | max 25 |  | f102/readable/application/pages/p00003.yaml:304 |
| P3_PHONE_NUMBER | Text Field | Phone Number |  | PHONE_NUMBER | max 20 |  | f102/readable/application/pages/p00003.yaml:364 |
| P3_HIRE_DATE | Date Picker | Hire Date | yes | HIRE_DATE | YYYY-MM-DD; max 255 |  | f102/readable/application/pages/p00003.yaml:424 |
| P3_JOB_ID | Select List | Job | yes | JOB_ID | JOBS |  | f102/readable/application/pages/p00003.yaml:486 |
| P3_SALARY | Number Field | Salary | yes | SALARY | FML999G999G999G999G990D00; max 255 |  | f102/readable/application/pages/p00003.yaml:550 |
| P3_COMMISSION_PCT | Number Field | Commission % |  | COMMISSION_PCT | max 255 |  | f102/readable/application/pages/p00003.yaml:608 |
| P3_MANAGER_ID | Select List | Manager |  | MANAGER_ID | MANAGERS |  | f102/readable/application/pages/p00003.yaml:665 |
| P3_DEPARTMENT_ID | Select List | Department | yes | DEPARTMENT_ID | DEPARTMENTS |  | f102/readable/application/pages/p00003.yaml:729 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Employee Form | Form - Initialization | Before Header |  | Employee Form |  |  | f102/readable/application/pages/p00003.yaml:952 |
| Process form Employee Form | Form - Automatic Row Processing (DML) | Processing |  | Employee Form |  |  | f102/readable/application/pages/p00003.yaml:965 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f102/readable/application/pages/p00003.yaml:987 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00003.yaml:924 |

#### f102 Page 4: Employee Hierarchy

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00004.yaml:40 |
| Hierarchy | Tree | SQL Query |  | f102/readable/application/pages/p00004.yaml:83 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CONTRACT_ALL | Collapse All | Defined by Dynamic Action: Collapse Tree: Hierarchy |  | f102/readable/application/pages/p00004.yaml:164 |
| EXPAND_ALL | Expand All | Defined by Dynamic Action: Expand Tree: Hierarchy |  | f102/readable/application/pages/p00004.yaml:188 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| CONTRACT_ALL | Click | Button CONTRACT_ALL | Collapse Tree: Hierarchy | f102/readable/application/pages/p00004.yaml:213 |
| EXPAND_ALL | Click | Button EXPAND_ALL | Expand Tree: Hierarchy | f102/readable/application/pages/p00004.yaml:244 |

#### f102 Page 5: Employee Details

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Employee | Static Content |  |  | f102/readable/application/pages/p00005.yaml:40 |
| Details | Classic Report | Table / View / EMPLOYEES |  | f102/readable/application/pages/p00005.yaml:80 |
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00005.yaml:521 |
| Region Display Selector | Region Display Selector |  |  | f102/readable/application/pages/p00005.yaml:566 |
| Job History | Classic Report | SQL Query |  | f102/readable/application/pages/p00005.yaml:606 |
| Department | Classic Report | SQL Query |  | f102/readable/application/pages/p00005.yaml:875 |
| Hierarchy | Tree | SQL Query |  | f102/readable/application/pages/p00005.yaml:1267 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| Up | Navigate Up | Redirect to Page in this Application → page 2 (Employees) |  | f102/readable/application/pages/p00005.yaml:1457 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P5_EMPLOYEE_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00005.yaml:1366 |
| P5_FIRST_NAME | Hidden |  |  |  |  |  | f102/readable/application/pages/p00005.yaml:1396 |
| P5_LAST_NAME | Hidden |  |  |  |  |  | f102/readable/application/pages/p00005.yaml:1426 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Select First and Last Name | Execute Code | Before Header |  | EMPLOYEES |  |  | f102/readable/application/pages/p00005.yaml:1519 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Expand Tree | Page Load |  | Expand Tree: Hierarchy | f102/readable/application/pages/p00005.yaml:1489 |

#### f102 Page 6: Departments

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00006.yaml:40 |
| Search Results | Cards | SQL Query |  | f102/readable/application/pages/p00006.yaml:83 |
| Search | Faceted Search |  |  | f102/readable/application/pages/p00006.yaml:205 |
| Button Bar | Static Content |  |  | f102/readable/application/pages/p00006.yaml:645 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 6 (Departments) |  | f102/readable/application/pages/p00006.yaml:755 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P6_ORDER_BY | Select List | Order By | yes |  | STATIC2:Department Name;DEPARTMENT_NAME; default DEPARTMENT_NAME |  | f102/readable/application/pages/p00006.yaml:689 |

#### f102 Page 7: Task Details

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Subject | Dynamic Content |  |  | f102/readable/application/pages/p00007.yaml:43 |
| Overview | Classic Report | SQL Query |  | f102/readable/application/pages/p00007.yaml:118 |
| Details | Classic Report | SQL Query |  | f102/readable/application/pages/p00007.yaml:441 |
| Edit Task | Static Content |  |  | f102/readable/application/pages/p00007.yaml:595 |
| Delegate | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:635 |
| Priority | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:687 |
| Due | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:739 |
| Request Information | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:791 |
| Submit Information | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:843 |
| Invite Participant | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:895 |
| Remove Participant | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:947 |
| Cancel Task | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:999 |
| Edit Parameters | Static Content |  | if Expression | f102/readable/application/pages/p00007.yaml:1056 |
| Comments | Classic Report | SQL Query |  | f102/readable/application/pages/p00007.yaml:1108 |
| History | Static Content |  |  | f102/readable/application/pages/p00007.yaml:1608 |
| History | Classic Report | SQL Query |  | f102/readable/application/pages/p00007.yaml:1650 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00007.yaml:1881 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RELEASE | Release | Submit Page: process Release (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f102/readable/application/pages/p00007.yaml:2714 |
| OPEN_DELEGATE_DIALOG | Delegate | Defined by Dynamic Action: Open Region: Delegate | if Expression | f102/readable/application/pages/p00007.yaml:2755 |
| OPEN_PRIORITY_DIALOG | Change Priority | Defined by Dynamic Action: Open Region: Priority | if Expression | f102/readable/application/pages/p00007.yaml:2794 |
| OPEN_DUE_DIALOG | Change Due Date | Defined by Dynamic Action: Open Region: Due | if Expression | f102/readable/application/pages/p00007.yaml:2833 |
| OPEN_REQUEST_INFORMATION_DIALOG | Request Information | Defined by Dynamic Action: Open Region: Request Information | if Expression | f102/readable/application/pages/p00007.yaml:2872 |
| OPEN_SUBMIT_INFORMATION_DIALOG | Submit Information | Defined by Dynamic Action: Open Region: Submit Information | if Expression | f102/readable/application/pages/p00007.yaml:2911 |
| OPEN_INVITE_PARTICIPANT_DIALOG | Invite Participant | Defined by Dynamic Action: Open Region: Invite Participant | if Expression | f102/readable/application/pages/p00007.yaml:2950 |
| OPEN_REMOVE_PARTICIPANT_DIALOG | Remove Participant | Defined by Dynamic Action: Open Region: Remove Participant | if Expression | f102/readable/application/pages/p00007.yaml:2989 |
| OPEN_CANCEL_TASK_DIALOG | Cancel Task | Defined by Dynamic Action: Open Region: Cancel Task | if Expression | f102/readable/application/pages/p00007.yaml:3028 |
| RENEW | Renew Task | Submit Page: process Renew Task (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page | if Expression | f102/readable/application/pages/p00007.yaml:3067 |
| OPEN_EDIT_PARAMETERS_DIALOG | Edit | Defined by Dynamic Action: Open Region: Edit Parameters | if Expression | f102/readable/application/pages/p00007.yaml:3108 |
| DELEGATE | Delegate | Submit Page: process Delegate (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3148 |
| SET_PRIORITY | Change Priority | Submit Page: process Change Priority (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3176 |
| SET_DUE | Change Due Date | Submit Page: process Change Due Date (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3204 |
| REQUEST_INFORMATION | Request Information | Submit Page: process Request Information (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3232 |
| SUBMIT_INFORMATION | Submit Information | Submit Page: process Submit Information (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3260 |
| INVITE_PARTICIPANT | Invite Participant | Submit Page: process Invite Participant (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3288 |
| REMOVE_PARTICIPANT | Remove Participant | Submit Page: process Remove Participant (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3316 |
| CANCEL_TASK | Cancel Task | Submit Page: process Cancel Task (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3344 |
| UPDATE_PARAMETER | Apply Changes | Submit Page: process Update Parameter (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page |  | f102/readable/application/pages/p00007.yaml:3374 |
| ADD_COMMENT | Add Comment | Defined by Dynamic Action: Execute Server-side Code (Adds a comment to the human task via apex_approval.add_task_comment), Refresh: Comments, Clear: P7_COMMENT_TEXT, Set Focus: P7_COMMENT_TEXT, Refresh: History |  | f102/readable/application/pages/p00007.yaml:3402 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00007.yaml:3429 |
| CLAIM | Claim Task | Submit Page: process Claim (Human Task - Manage); process Set Success Message (Execute Code); branch Reload Dialog → current page | if Expression | f102/readable/application/pages/p00007.yaml:3455 |
| REJECT | Reject | Submit Page: process Reject (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f102/readable/application/pages/p00007.yaml:3491 |
| APPROVE | Approve | Submit Page: process Approve (Human Task - Manage); process Set Success Message (Execute Code); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE`]; branch Reload Dialog → current page | if Expression | f102/readable/application/pages/p00007.yaml:3531 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P7_TASK_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00007.yaml:1923 |
| P7_SUCCESS_MESSAGE | Hidden |  |  |  |  |  | f102/readable/application/pages/p00007.yaml:1953 |
| P7_NEW_OWNER | Select List | New Owner |  |  |  |  | f102/readable/application/pages/p00007.yaml:1983 |
| P7_NEW_PRIORITY | Radio Group | New Priority |  |  | UNIFIED_TASK_LIST.LOV.PRIORITY |  | f102/readable/application/pages/p00007.yaml:2047 |
| P7_NEW_DUE_DATE | Date Picker | New Due Date |  |  | YYYY-MM-DD HH24:MI |  | f102/readable/application/pages/p00007.yaml:2107 |
| P7_REQUEST_TEXT | Textarea | Message |  |  | max 4000 |  | f102/readable/application/pages/p00007.yaml:2173 |
| P7_SUBMIT_TEXT | Textarea | Message |  |  | max 4000 |  | f102/readable/application/pages/p00007.yaml:2231 |
| P7_NEW_POTENTIAL_OWNER | Text Field | New Potential Owner |  |  | max 100 |  | f102/readable/application/pages/p00007.yaml:2289 |
| P7_POTENTIAL_OWNER | Select List | Potential Owner |  |  |  |  | f102/readable/application/pages/p00007.yaml:2346 |
| P7_PARAMETER | Select List | Parameter |  |  |  |  | f102/readable/application/pages/p00007.yaml:2410 |
| P7_NEW_VALUE | Text Field | New Value |  |  | max 100 |  | f102/readable/application/pages/p00007.yaml:2476 |
| P7_ALL_COMMENTS | Checkbox | Include comments from expired tasks |  |  |  | if Rows returned | f102/readable/application/pages/p00007.yaml:2533 |
| P7_COMMENT_TEXT | Textarea | Comment |  |  | max 2000 |  | f102/readable/application/pages/p00007.yaml:2592 |
| P7_ALL_HISTORY | Checkbox | Include history from expired tasks |  |  |  | if Rows returned | f102/readable/application/pages/p00007.yaml:2651 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Claim | Human Task - Manage | Processing | when button CLAIM pressed |  |  | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4107] | f102/readable/application/pages/p00007.yaml:4090 |
| Approve | Human Task - Manage | Processing | when button APPROVE pressed |  | Task approved [f102/readable/application/pages/p00007.yaml:4130] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4133] | f102/readable/application/pages/p00007.yaml:4113 |
| Reject | Human Task - Manage | Processing | when button REJECT pressed |  | Task rejected [f102/readable/application/pages/p00007.yaml:4156] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4159] | f102/readable/application/pages/p00007.yaml:4139 |
| Release | Human Task - Manage | Processing | when button RELEASE pressed |  | Task released - can now be claimed by others [f102/readable/application/pages/p00007.yaml:4182] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4185] | f102/readable/application/pages/p00007.yaml:4165 |
| Delegate | Human Task - Manage | Processing | when button DELEGATE pressed |  | Task delegated to &P7_NEW_OWNER!HTML. [f102/readable/application/pages/p00007.yaml:4209] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4212] | f102/readable/application/pages/p00007.yaml:4191 |
| Change Priority | Human Task - Manage | Processing | when button SET_PRIORITY pressed |  | Task priority changed [f102/readable/application/pages/p00007.yaml:4236] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4239] | f102/readable/application/pages/p00007.yaml:4218 |
| Change Due Date | Human Task - Manage | Processing | when button SET_DUE pressed |  | Task due date updated [f102/readable/application/pages/p00007.yaml:4263] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4266] | f102/readable/application/pages/p00007.yaml:4245 |
| Request Information | Human Task - Manage | Processing | when button REQUEST_INFORMATION pressed |  | Information requested [f102/readable/application/pages/p00007.yaml:4290] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4293] | f102/readable/application/pages/p00007.yaml:4272 |
| Submit Information | Human Task - Manage | Processing | when button SUBMIT_INFORMATION pressed |  | Information submitted [f102/readable/application/pages/p00007.yaml:4317] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4320] | f102/readable/application/pages/p00007.yaml:4299 |
| Invite Participant | Human Task - Manage | Processing | when button INVITE_PARTICIPANT pressed |  | Participant &P7_NEW_POTENTIAL_OWNER!HTML. added to task as potential owner [f102/readable/application/pages/p00007.yaml:4344] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4347] | f102/readable/application/pages/p00007.yaml:4326 |
| Remove Participant | Human Task - Manage | Processing | when button REMOVE_PARTICIPANT pressed |  | Participant &P7_POTENTIAL_OWNER!HTML. removed from task. [f102/readable/application/pages/p00007.yaml:4371] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4374] | f102/readable/application/pages/p00007.yaml:4353 |
| Cancel Task | Human Task - Manage | Processing | when button CANCEL_TASK pressed |  | Task canceled [f102/readable/application/pages/p00007.yaml:4397] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4400] | f102/readable/application/pages/p00007.yaml:4380 |
| Renew Task | Human Task - Manage | Processing | when button RENEW pressed |  | Task renewed [f102/readable/application/pages/p00007.yaml:4424] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4427] | f102/readable/application/pages/p00007.yaml:4406 |
| Update Parameter | Human Task - Manage | Processing | when button UPDATE_PARAMETER pressed |  | Parameter updated [f102/readable/application/pages/p00007.yaml:4452] | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4455] | f102/readable/application/pages/p00007.yaml:4433 |
| Set Success Message | Execute Code | Processing |  |  |  | #SQLERRM_TEXT# [f102/readable/application/pages/p00007.yaml:4479] | f102/readable/application/pages/p00007.yaml:4461 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `CLAIM,SET_PRIORITY,SET_DUE,INVITE_PARTICIPANT,REMOVE_PARTICIPANT,RENEW,UPDATE_PARAMETER,SAVE` |  | &P7_SUCCESS_MESSAGE. [f102/readable/application/pages/p00007.yaml:4498] |  | f102/readable/application/pages/p00007.yaml:4482 |

| validation | type | item | message (verbatim) | condition | source |
|---|---|---|---|---|---|
| New Potential Owner | Item is NOT NULL | P7_NEW_POTENTIAL_OWNER | Please provide a new potential owner [f102/readable/application/pages/p00007.yaml:4061] | when button INVITE_PARTICIPANT pressed | f102/readable/application/pages/p00007.yaml:4047 |
| New Value | Item is NOT NULL | P7_NEW_VALUE | Please provide a new parameter value [f102/readable/application/pages/p00007.yaml:4082] | when button UPDATE_PARAMETER pressed | f102/readable/application/pages/p00007.yaml:4068 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Delegate | Click | Button OPEN_DELEGATE_DIALOG | Open Region: Delegate | f102/readable/application/pages/p00007.yaml:3571 |
| Change Priority | Click | Button OPEN_PRIORITY_DIALOG | Open Region: Priority | f102/readable/application/pages/p00007.yaml:3602 |
| Change Due Date | Click | Button OPEN_DUE_DIALOG | Open Region: Due | f102/readable/application/pages/p00007.yaml:3633 |
| Request Information | Click | Button OPEN_REQUEST_INFORMATION_DIALOG | Open Region: Request Information | f102/readable/application/pages/p00007.yaml:3664 |
| Submit Information | Click | Button OPEN_SUBMIT_INFORMATION_DIALOG | Open Region: Submit Information | f102/readable/application/pages/p00007.yaml:3695 |
| Invite Participant | Click | Button OPEN_INVITE_PARTICIPANT_DIALOG | Open Region: Invite Participant | f102/readable/application/pages/p00007.yaml:3726 |
| Remove Participant | Click | Button OPEN_REMOVE_PARTICIPANT_DIALOG | Open Region: Remove Participant | f102/readable/application/pages/p00007.yaml:3757 |
| Open Cancel Task Dialog | Click | Button OPEN_CANCEL_TASK_DIALOG | Open Region: Cancel Task | f102/readable/application/pages/p00007.yaml:3788 |
| Edit Parameters | Click | Button OPEN_EDIT_PARAMETERS_DIALOG | Open Region: Edit Parameters | f102/readable/application/pages/p00007.yaml:3819 |
| Refresh - Comments | Change | Item(s) P7_ALL_COMMENTS | Refresh: Comments | f102/readable/application/pages/p00007.yaml:3850 |
| Refresh - History | Change | Item(s) P7_ALL_HISTORY | Refresh: History | f102/readable/application/pages/p00007.yaml:3882 |
| Add Comment | Click | Button ADD_COMMENT | Execute Server-side Code (Adds a comment to the human task via apex_approval.add_task_comment); Refresh: Comments; Clear: P7_COMMENT_TEXT; Set Focus: P7_COMMENT_TEXT; Refresh: History | f102/readable/application/pages/p00007.yaml:3914 |
| Cancel | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00007.yaml:4019 |

| branch | type | target | source |
|---|---|---|---|
| Reload Dialog | Page or URL (Redirect) | f?p=&APP_ID.:&APP_PAGE_ID.:&APP_SESSION.::&DEBUG.::P7_TASK_ID:&P7_TASK_ID.&success_msg=#SUCCESS_MSG# | f102/readable/application/pages/p00007.yaml:4508 |

#### f102 Page 8: Job Titles

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Region Display Selector | Region Display Selector |  |  | f102/readable/application/pages/p00008.yaml:40 |
| Current Employees | Interactive Grid | SQL Query |  | f102/readable/application/pages/p00008.yaml:80 |
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00008.yaml:577 |
| Job Titles | Interactive Grid | Table / View / JOB_DETAILS_VIEW |  | f102/readable/application/pages/p00008.yaml:620 |
| Past Employees | Interactive Grid | SQL Query |  | f102/readable/application/pages/p00008.yaml:1108 |

#### f102 Page 11: Locations

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00011.yaml:40 |
| Locations | Map | SQL Query |  | f102/readable/application/pages/p00011.yaml:83 |
| Search | Faceted Search |  |  | f102/readable/application/pages/p00011.yaml:214 |
| Button Bar | Static Content |  |  | f102/readable/application/pages/p00011.yaml:654 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| RESET | Reset | Redirect to Page in this Application → page 11 (Locations) |  | f102/readable/application/pages/p00011.yaml:698 |

#### f102 Page 13: Department Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Department Form | Form | Table / View / DEPARTMENTS |  | f102/readable/application/pages/p00013.yaml:43 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00013.yaml:92 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00013.yaml:372 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P13_DEPARTMENT_ID` | f102/readable/application/pages/p00013.yaml:398 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P13_DEPARTMENT_ID` | f102/readable/application/pages/p00013.yaml:435 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Department Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P13_DEPARTMENT_ID` | f102/readable/application/pages/p00013.yaml:468 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P13_DEPARTMENT_ID | Display Only | Department ID |  | DEPARTMENT_ID |  |  | f102/readable/application/pages/p00013.yaml:131 |
| P13_DEPARTMENT_NAME | Text Field | Department Name | yes | DEPARTMENT_NAME | max 30 |  | f102/readable/application/pages/p00013.yaml:183 |
| P13_MANAGER_ID | Select List | Manager |  | MANAGER_ID | MANAGERS |  | f102/readable/application/pages/p00013.yaml:243 |
| P13_LOCATION_ID | Select List | Location |  | LOCATION_ID | LOCATIONS |  | f102/readable/application/pages/p00013.yaml:307 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Department Form | Form - Initialization | Before Header |  | Department Form |  |  | f102/readable/application/pages/p00013.yaml:530 |
| Process form Department Form | Form - Automatic Row Processing (DML) | Processing |  | Department Form |  |  | f102/readable/application/pages/p00013.yaml:543 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f102/readable/application/pages/p00013.yaml:565 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00013.yaml:502 |

#### f102 Page 14: Location Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Location Form | Form | Table / View / LOCATIONS |  | f102/readable/application/pages/p00014.yaml:43 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00014.yaml:92 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00014.yaml:602 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P14_LOCATION_ID` | f102/readable/application/pages/p00014.yaml:628 |
| SAVE | Apply Changes | Submit Page (SQL UPDATE action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NOT NULL `P14_LOCATION_ID` | f102/readable/application/pages/p00014.yaml:665 |
| CREATE | Create | Submit Page (SQL INSERT action): process Process form Location Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) [if Request is contained in Value `CREATE,SAVE,DELETE`] | if Item is NULL `P14_LOCATION_ID` | f102/readable/application/pages/p00014.yaml:698 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P14_LOCATION_ID | Display Only | Location ID |  | LOCATION_ID |  |  | f102/readable/application/pages/p00014.yaml:131 |
| P14_STREET_ADDRESS | Text Field | Street Address |  | STREET_ADDRESS | max 40 |  | f102/readable/application/pages/p00014.yaml:183 |
| P14_POSTAL_CODE | Text Field | Postal Code |  | POSTAL_CODE | max 12 |  | f102/readable/application/pages/p00014.yaml:243 |
| P14_CITY | Text Field | City | yes | CITY | max 30 |  | f102/readable/application/pages/p00014.yaml:303 |
| P14_STATE_PROVINCE | Text Field | State Province |  | STATE_PROVINCE | max 25 |  | f102/readable/application/pages/p00014.yaml:363 |
| P14_COUNTRY_ID | Select List | Country |  | COUNTRY_ID | COUNTRIES |  | f102/readable/application/pages/p00014.yaml:423 |
| P14_LATITUDE | Number Field | Latitude |  | LATITUDE | max 255 |  | f102/readable/application/pages/p00014.yaml:487 |
| P14_LONGITUDE | Number Field | Longitude |  | LONGITUDE | max 255 |  | f102/readable/application/pages/p00014.yaml:544 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize form Location Form | Form - Initialization | Before Header |  | Location Form |  |  | f102/readable/application/pages/p00014.yaml:760 |
| Process form Location Form | Form - Automatic Row Processing (DML) | Processing |  | Location Form |  |  | f102/readable/application/pages/p00014.yaml:773 |
| Close Dialog | Close Dialog | Processing | if Request is contained in Value `CREATE,SAVE,DELETE` |  |  |  | f102/readable/application/pages/p00014.yaml:795 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00014.yaml:732 |

#### f102 Page 15: Requests

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Requests | Interactive Report | SQL Query |  | f102/readable/application/pages/p00015.yaml:40 |
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00015.yaml:465 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CREATE | Create | Redirect to Page in this Application → page 16 (Request Form) |  | f102/readable/application/pages/p00015.yaml:509 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Edit Report - Dialog Closed | Dialog Closed | Region Requests | Refresh: Requests | f102/readable/application/pages/p00015.yaml:541 |

#### f102 Page 16: Request Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Request Form | Form | Table / View / REQUESTS |  | f102/readable/application/pages/p00016.yaml:43 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00016.yaml:92 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| UPDATE-BEFORE-SUBMIT | Submit Request | Submit Page (SQL UPDATE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog); process Request Workflow (Workflow) [if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`] | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'` | f102/readable/application/pages/p00016.yaml:598 |
| INSERT-BEFORE-SUBMIT | Submit Request | Submit Page (SQL INSERT action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog); process Request Workflow (Workflow) [if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')`] | if Expression `:P16_REQUEST_ID IS NULL` | f102/readable/application/pages/p00016.yaml:632 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00016.yaml:666 |
| DELETE | Delete | Submit Page (SQL DELETE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Item is NOT NULL `P16_REQUEST_ID` | f102/readable/application/pages/p00016.yaml:692 |
| UPDATE | Save Only | Submit Page (SQL UPDATE action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Expression `:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'` | f102/readable/application/pages/p00016.yaml:729 |
| INSERT | Save Only | Submit Page (SQL INSERT action): process Process Form (Form - Automatic Row Processing (DML)); process Close Dialog (Close Dialog) | if Expression `:P16_REQUEST_ID IS NULL` | f102/readable/application/pages/p00016.yaml:763 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P16_REQUEST_ID | Display Only | Request ID |  | REQUEST_ID |  |  | f102/readable/application/pages/p00016.yaml:131 |
| P16_EMPLOYEE_ID | Select List | Employee | yes | EMPLOYEE_ID | EMPLOYEES |  | f102/readable/application/pages/p00016.yaml:183 |
| P16_START_DATE | Date Picker | Start Date | yes | START_DATE | YYYY-MM-DD; max 255 |  | f102/readable/application/pages/p00016.yaml:247 |
| P16_END_DATE | Date Picker | End Date | yes | END_DATE | YYYY-MM-DD; max 255 |  | f102/readable/application/pages/p00016.yaml:309 |
| P16_REASON | Select List | Reason | yes | REASON | STATIC:Maternity Leave;Maternity Leave,Medical Appointment;Medical Appointment,Sick Leave;Sick Leave,Vacation;Vacation |  | f102/readable/application/pages/p00016.yaml:371 |
| P16_STATUS | Display Only | Status |  | STATUS | default Draft |  | f102/readable/application/pages/p00016.yaml:435 |
| P16_CREATED | Display Only | Created |  | CREATED | YYYY-MM-DD HH24:MI:SS |  | f102/readable/application/pages/p00016.yaml:491 |
| P16_UPDATED | Display Only | Updated |  | UPDATED | YYYY-MM-DD HH24:MI:SS |  | f102/readable/application/pages/p00016.yaml:544 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Initialize Form | Form - Initialization | Before Header |  | Request Form |  |  | f102/readable/application/pages/p00016.yaml:826 |
| Process Form | Form - Automatic Row Processing (DML) | Processing |  | Request Form |  |  | f102/readable/application/pages/p00016.yaml:839 |
| Close Dialog | Close Dialog | Processing |  |  |  |  | f102/readable/application/pages/p00016.yaml:861 |
| Request Workflow | Workflow | Processing | if Expression `:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')` |  |  |  | f102/readable/application/pages/p00016.yaml:879 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00016.yaml:798 |

#### f102 Page 17: Calendar

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00017.yaml:40 |
| Calendar | Calendar | SQL Query |  | f102/readable/application/pages/p00017.yaml:83 |

#### f102 Page 18: Workflows

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00018.yaml:40 |
| Initiated by Me - Smart Filters | Smart Filters |  |  | f102/readable/application/pages/p00018.yaml:83 |
| My Workflows  - Report | Content Row | SQL Query |  | f102/readable/application/pages/p00018.yaml:586 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P18_WORKFLOW_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00018.yaml:925 |
| P18_SORT_BY | Select List | Sort By |  |  | STATIC2:Create Date;CREATED_ON,Last Update;LAST_UPDATED_ON |  | f102/readable/application/pages/p00018.yaml:955 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Refresh - Initiated by Me - Report | Dialog Closed or Canceled | Region My Workflows  - Report | Refresh: My Workflows  - Report; Refresh: Initiated by Me - Smart Filters | f102/readable/application/pages/p00018.yaml:1021 |

#### f102 Page 19: Workflow Form

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Subject | Content Row | SQL Query |  | f102/readable/application/pages/p00019.yaml:43 |
| Activities | Content Row | SQL Query |  | f102/readable/application/pages/p00019.yaml:209 |
| Activity Audit | Comments | SQL Query |  | f102/readable/application/pages/p00019.yaml:540 |
| Variables | Content Row | SQL Query |  | f102/readable/application/pages/p00019.yaml:686 |
| Edit Variable | Static Content |  |  | f102/readable/application/pages/p00019.yaml:847 |
| Parameters | Content Row | SQL Query |  | f102/readable/application/pages/p00019.yaml:887 |
| History | Comments | SQL Query |  | f102/readable/application/pages/p00019.yaml:999 |
| Workflow Diagram | Workflow Diagram |  |  | f102/readable/application/pages/p00019.yaml:1145 |
| Buttons | Static Content |  |  | f102/readable/application/pages/p00019.yaml:1187 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| CANCEL_ACTIVITY_AUDIT | Cancel | Defined by Dynamic Action: Close Region: Activity Audit |  | f102/readable/application/pages/p00019.yaml:1457 |
| CANCEL_EDIT_VARIABLE | Cancel | Defined by Dynamic Action: Set Value: P48_NEW_VALUE, Close Region: Edit Variable |  | f102/readable/application/pages/p00019.yaml:1483 |
| UPDATE_VARIABLE | Apply Changes | Submit Page: process Update Variable (Execute Code) |  | f102/readable/application/pages/p00019.yaml:1509 |
| CANCEL | Cancel | Defined by Dynamic Action: Cancel Dialog |  | f102/readable/application/pages/p00019.yaml:1537 |
| SUSPEND | Suspend | Submit Page: process Suspend (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f102/readable/application/pages/p00019.yaml:1563 |
| RESUME | Resume | Submit Page: process Resume (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f102/readable/application/pages/p00019.yaml:1601 |
| TERMINATE | Terminate | Submit Page: process Terminate (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f102/readable/application/pages/p00019.yaml:1639 |
| RETRY | Retry | Submit Page: process Retry (Workflow); process Close Dialog (Close Dialog) [if Request is NOT contained in Value `UPDATE_VARIABLE`] | if Expression | f102/readable/application/pages/p00019.yaml:1677 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P19_WORKFLOW_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00019.yaml:1229 |
| P19_ACTIVITY_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00019.yaml:1259 |
| P19_VARIABLE_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00019.yaml:1289 |
| P19_VARIABLE_LABEL | Display Only | Variable |  |  |  |  | f102/readable/application/pages/p00019.yaml:1319 |
| P19_CURRENT_VALUE | Hidden |  |  |  |  |  | f102/readable/application/pages/p00019.yaml:1368 |
| P19_NEW_VALUE | Textarea | New Value |  |  | max 4000 |  | f102/readable/application/pages/p00019.yaml:1398 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Update Variable | Execute Code | Processing | when button UPDATE_VARIABLE pressed |  | Variable updated [f102/readable/application/pages/p00019.yaml:2105] | #SQLERRM_TEXT# [f102/readable/application/pages/p00019.yaml:2108] | f102/readable/application/pages/p00019.yaml:2081 |
| Suspend | Workflow | Processing | when button SUSPEND pressed |  | Workflow suspended [f102/readable/application/pages/p00019.yaml:2131] | #SQLERRM_TEXT# [f102/readable/application/pages/p00019.yaml:2134] | f102/readable/application/pages/p00019.yaml:2114 |
| Resume | Workflow | Processing | when button RESUME pressed |  | Workflow resumed [f102/readable/application/pages/p00019.yaml:2157] | #SQLERRM_TEXT# [f102/readable/application/pages/p00019.yaml:2160] | f102/readable/application/pages/p00019.yaml:2140 |
| Terminate | Workflow | Processing | when button TERMINATE pressed |  | Workflow terminated [f102/readable/application/pages/p00019.yaml:2183] | #SQLERRM_TEXT# [f102/readable/application/pages/p00019.yaml:2186] | f102/readable/application/pages/p00019.yaml:2166 |
| Retry | Workflow | Processing | when button RETRY pressed |  | Workflow retried [f102/readable/application/pages/p00019.yaml:2209] | #SQLERRM_TEXT# [f102/readable/application/pages/p00019.yaml:2212] | f102/readable/application/pages/p00019.yaml:2192 |
| Close Dialog | Close Dialog | Processing | if Request is NOT contained in Value `UPDATE_VARIABLE` |  |  |  | f102/readable/application/pages/p00019.yaml:2218 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Activity Audit | Click | jQuery Selector a.audit | Open Region: Activity Audit; Set Value: P19_ACTIVITY_ID (Reads the triggering element's data-id for Activity Audit); Refresh: Activity Audit | f102/readable/application/pages/p00019.yaml:1716 |
| Cancel Activity Audit | Click | Button CANCEL_ACTIVITY_AUDIT | Close Region: Activity Audit | f102/readable/application/pages/p00019.yaml:1785 |
| Edit Variable | Click | jQuery Selector a.variable | Open Region: Edit Variable; Disable; Set Value: P19_VARIABLE_ID (Reads the triggering element's data-id for Edit Variable); Set Value: P19_VARIABLE_LABEL (Reads the triggering element's data-label for Edit Variable); Set Value: P19_CURRENT_VALUE, P19_NEW_VALUE (Reads the triggering element's data-value for Edit Variable); Set Focus: P19_NEW_VALUE | f102/readable/application/pages/p00019.yaml:1816 |
| Cancel Edit Variable | Click | Button CANCEL_EDIT_VARIABLE | Set Value: P48_NEW_VALUE; Close Region: Edit Variable | f102/readable/application/pages/p00019.yaml:1949 |
| Cancel Dialog | Click | Button CANCEL | Cancel Dialog | f102/readable/application/pages/p00019.yaml:2002 |
| Disable/Enable Update Button | Key Release | Item(s) P19_NEW_VALUE | Enable; Disable | f102/readable/application/pages/p00019.yaml:2029 |

#### f102 Page 21: Tasks

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| Breadcrumb | Breadcrumb |  |  | f102/readable/application/pages/p00021.yaml:40 |
| My Tasks - Smart Filters | Smart Filters |  |  | f102/readable/application/pages/p00021.yaml:83 |
| My Tasks - Report | Cards | SQL Query |  | f102/readable/application/pages/p00021.yaml:923 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P21_TASK_ID | Hidden |  |  |  |  |  | f102/readable/application/pages/p00021.yaml:1143 |
| P21_SORT_BY | Select List | Sort by |  |  | STATIC2:Create Date;CREATED_ON,Due Date;DUE_ON |  | f102/readable/application/pages/p00021.yaml:1173 |
| P21_SHOW_EXPIRED | Checkbox | Show expired tasks |  |  |  |  | f102/readable/application/pages/p00021.yaml:1238 |

| dynamic action | event | on | actions | source |
|---|---|---|---|---|
| Show Success Message | Dialog Closed or Canceled | jQuery Selector body | Execute JavaScript Code (Displays the success text supplied by the triggering event) | f102/readable/application/pages/p00021.yaml:1293 |
| Claim | Click | jQuery Selector a.claim | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Claim); Execute Server-side Code (Claims the human task via apex_approval.claim_task); Execute JavaScript Code (Displays the success message “Task claimed”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f102/readable/application/pages/p00021.yaml:1326 |
| Approve | Click | jQuery Selector a.approve | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Approve); Execute Server-side Code (Approves the human task via apex_approval.approve_task); Execute JavaScript Code (Displays the success message “Task approved”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f102/readable/application/pages/p00021.yaml:1435 |
| Reject | Click | jQuery Selector a.reject | Set Value: P21_TASK_ID (Reads the triggering element's data-id for Reject); Execute Server-side Code (Rejects the human task via apex_approval.reject_task); Execute JavaScript Code (Displays the success message “Task rejected”); Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report | f102/readable/application/pages/p00021.yaml:1544 |
| Refresh - My Tasks - Report | Dialog Closed or Canceled | Region My Tasks - Report | Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters | f102/readable/application/pages/p00021.yaml:1653 |
| Refresh - My Tasks - Report | Change | Item(s) P21_SHOW_EXPIRED | Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters; Refresh: My Tasks - Report; Refresh: My Tasks - Smart Filters | f102/readable/application/pages/p00021.yaml:1699 |

#### f102 Page 9999: Login Page

| region | type | source type / object | condition | export source |
|---|---|---|---|---|
| HR APP | Static Content |  |  | f102/readable/application/pages/p09999.yaml:41 |

| button | label | what it does | condition / authorization | source |
|---|---|---|---|---|
| LOGIN | Sign In | Submit Page: process Login (Invoke API); process Set Username Cookie (Invoke API); process Clear Page(s) Cache (Clear Session State) |  | f102/readable/application/pages/p09999.yaml:252 |

| item | type | label | required | column | format / LOV / default | condition | source |
|---|---|---|---|---|---|---|---|
| P9999_USERNAME | Text Field | Username |  |  | max 100 |  | f102/readable/application/pages/p09999.yaml:83 |
| P9999_PASSWORD | Password | Password |  |  | max 100 |  | f102/readable/application/pages/p09999.yaml:144 |
| P9999_REMEMBER | Checkbox | Remember username |  |  |  | if Expression `apex_authentication.persistent_cookies_enabled` | f102/readable/application/pages/p09999.yaml:198 |

| process | type | point | condition | tables / DML | success message (verbatim) | error message (verbatim) | source |
|---|---|---|---|---|---|---|---|
| Login | Invoke API | Processing |  |  |  |  | f102/readable/application/pages/p09999.yaml:281 |
| Set Username Cookie | Invoke API | Processing |  |  |  |  | f102/readable/application/pages/p09999.yaml:353 |
| Get Username Cookie | Execute Code | Before Header |  |  |  |  | f102/readable/application/pages/p09999.yaml:410 |
| Clear Page(s) Cache | Clear Session State | Processing |  |  |  |  | f102/readable/application/pages/p09999.yaml:429 |

<!-- /GEN:page-details -->

### 2.2 Navigation map (both applications, generated)

Every link target found in buttons, branches, report/card links, chart series links, list
entries and breadcrumbs.

<!-- GEN:navmap -->
| app | from | to page | via | source |
|---|---|---|---|---|
| f101 | application | 1 | application HR APP | f101/readable/application/f101.yaml:85 |
| f101 | 1 | 10 | region.series Employee Distribution | f101/readable/application/pages/p00001.yaml:149 |
| f101 | 1 | 10 | region.series Employee Distribution | f101/readable/application/pages/p00001.yaml:788 |
| f101 | 2 | 5 | region.column DETAILS | f101/readable/application/pages/p00002.yaml:274 |
| f101 | 2 | 3 | region.column EDIT | f101/readable/application/pages/p00002.yaml:324 |
| f101 | 2 | 3 | button CREATE | f101/readable/application/pages/p00002.yaml:844 |
| f101 | 4 | 5 | region Hierarchy | f101/readable/application/pages/p00004.yaml:153 |
| f101 | 5 | 5 | region Hierarchy | f101/readable/application/pages/p00005.yaml:1355 |
| f101 | 5 | 2 | button Up | f101/readable/application/pages/p00005.yaml:1485 |
| f101 | 6 | 13 | region.action Full Card | f101/readable/application/pages/p00006.yaml:202 |
| f101 | 6 | 6 | button RESET | f101/readable/application/pages/p00006.yaml:785 |
| f101 | 7 | 7 | branch Reload Dialog | f101/readable/application/pages/p00007.yaml:4521 |
| f101 | 11 | 14 | region.layer Locations | f101/readable/application/pages/p00011.yaml:207 |
| f101 | 11 | 11 | button RESET | f101/readable/application/pages/p00011.yaml:728 |
| f101 | 15 | 16 | region Requests | f101/readable/application/pages/p00015.yaml:90 |
| f101 | 15 | 16 | button CREATE | f101/readable/application/pages/p00015.yaml:615 |
| f101 | 18 | 19 | region.action Title Link | f101/readable/application/pages/p00018.yaml:919 |
| f101 | menu:Navigation Menu | 9 | list.entry Charts | f101/readable/application/shared_components/lists.yaml:34 |
| f101 | menu:Navigation Menu | 8 | list.entry Job Titles | f101/readable/application/shared_components/lists.yaml:61 |
| f101 | menu:Navigation Menu | 11 | list.entry Locations | f101/readable/application/shared_components/lists.yaml:89 |
| f101 | menu:Navigation Menu | 15 | list.entry Requests | f101/readable/application/shared_components/lists.yaml:117 |
| f101 | menu:Navigation Menu | 17 | list.entry Calendar | f101/readable/application/shared_components/lists.yaml:145 |
| f101 | menu:Navigation Menu | 22 | list.entry Quick Edit | f101/readable/application/shared_components/lists.yaml:173 |
| f101 | menu:Navigation Menu | 1 | list.entry Home | f101/readable/application/shared_components/lists.yaml:198 |
| f101 | menu:Navigation Menu | 2 | list.entry Employees | f101/readable/application/shared_components/lists.yaml:226 |
| f101 | menu:Navigation Menu | 4 | list.entry Hierarchy | f101/readable/application/shared_components/lists.yaml:254 |
| f101 | menu:Navigation Menu | 6 | list.entry Departments | f101/readable/application/shared_components/lists.yaml:281 |
| f101 | menu:Navigation Menu | 18 | list.entry Workflows | f101/readable/application/shared_components/lists.yaml:309 |
| f101 | menu:Navigation Menu | 21 | list.entry Tasks | f101/readable/application/shared_components/lists.yaml:340 |
| f101 | breadcrumb.entry | 9 | breadcrumb.entry Charts | f101/readable/application/shared_components/breadcrumbs.yaml:23 |
| f101 | breadcrumb.entry | 5 | breadcrumb.entry &P5_FIRST_NAME. &P5_LAST_NAME. | f101/readable/application/shared_components/breadcrumbs.yaml:37 |
| f101 | breadcrumb.entry | 8 | breadcrumb.entry Job Titles | f101/readable/application/shared_components/breadcrumbs.yaml:51 |
| f101 | breadcrumb.entry | 11 | breadcrumb.entry Locations | f101/readable/application/shared_components/breadcrumbs.yaml:68 |
| f101 | breadcrumb.entry | 15 | breadcrumb.entry Requests | f101/readable/application/shared_components/breadcrumbs.yaml:82 |
| f101 | breadcrumb.entry | 17 | breadcrumb.entry Calendar | f101/readable/application/shared_components/breadcrumbs.yaml:99 |
| f101 | breadcrumb.entry | 22 | breadcrumb.entry Quick Edit | f101/readable/application/shared_components/breadcrumbs.yaml:116 |
| f101 | breadcrumb.entry | 1 | breadcrumb.entry Home | f101/readable/application/shared_components/breadcrumbs.yaml:130 |
| f101 | breadcrumb.entry | 2 | breadcrumb.entry Employees | f101/readable/application/shared_components/breadcrumbs.yaml:144 |
| f101 | breadcrumb.entry | 4 | breadcrumb.entry Hierarchy | f101/readable/application/shared_components/breadcrumbs.yaml:161 |
| f101 | breadcrumb.entry | 6 | breadcrumb.entry Departments | f101/readable/application/shared_components/breadcrumbs.yaml:175 |
| f101 | breadcrumb.entry | 18 | breadcrumb.entry Workflows | f101/readable/application/shared_components/breadcrumbs.yaml:192 |
| f101 | breadcrumb.entry | 21 | breadcrumb.entry Tasks | f101/readable/application/shared_components/breadcrumbs.yaml:209 |
| f101 | task-definition | 7 | task-definition Request Approval | f101/readable/application/shared_components/task_definitions.yaml:14 |
| f101 | — | 0 | Global page, not routed | f101/readable/application/pages/p00000.yaml:3 |
| f101 | — | 9999 | No explicit inbound page target found | f101/readable/application/pages/p09999.yaml:3 |
| f102 | application | 1 | application HR APP | f102/readable/application/f102.yaml:85 |
| f102 | 2 | 5 | region.column DETAILS | f102/readable/application/pages/p00002.yaml:273 |
| f102 | 2 | 3 | region.column EDIT | f102/readable/application/pages/p00002.yaml:323 |
| f102 | 2 | 3 | button CREATE | f102/readable/application/pages/p00002.yaml:842 |
| f102 | 4 | 5 | region Hierarchy | f102/readable/application/pages/p00004.yaml:152 |
| f102 | 5 | 5 | region Hierarchy | f102/readable/application/pages/p00005.yaml:1354 |
| f102 | 5 | 2 | button Up | f102/readable/application/pages/p00005.yaml:1484 |
| f102 | 6 | 13 | region.action Full Card | f102/readable/application/pages/p00006.yaml:201 |
| f102 | 6 | 6 | button RESET | f102/readable/application/pages/p00006.yaml:784 |
| f102 | 7 | 7 | branch Reload Dialog | f102/readable/application/pages/p00007.yaml:4521 |
| f102 | 11 | 14 | region.layer Locations | f102/readable/application/pages/p00011.yaml:206 |
| f102 | 11 | 11 | button RESET | f102/readable/application/pages/p00011.yaml:727 |
| f102 | 15 | 16 | region Requests | f102/readable/application/pages/p00015.yaml:97 |
| f102 | 15 | 16 | button CREATE | f102/readable/application/pages/p00015.yaml:535 |
| f102 | 18 | 19 | region.action Title Link | f102/readable/application/pages/p00018.yaml:919 |
| f102 | menu:Navigation Menu | 8 | list.entry Job Titles | f102/readable/application/shared_components/lists.yaml:33 |
| f102 | menu:Navigation Menu | 11 | list.entry Locations | f102/readable/application/shared_components/lists.yaml:61 |
| f102 | menu:Navigation Menu | 15 | list.entry Requests | f102/readable/application/shared_components/lists.yaml:89 |
| f102 | menu:Navigation Menu | 17 | list.entry Calendar | f102/readable/application/shared_components/lists.yaml:117 |
| f102 | menu:Navigation Menu | 1 | list.entry Home | f102/readable/application/shared_components/lists.yaml:142 |
| f102 | menu:Navigation Menu | 2 | list.entry Employees | f102/readable/application/shared_components/lists.yaml:170 |
| f102 | menu:Navigation Menu | 4 | list.entry Hierarchy | f102/readable/application/shared_components/lists.yaml:198 |
| f102 | menu:Navigation Menu | 6 | list.entry Departments | f102/readable/application/shared_components/lists.yaml:225 |
| f102 | menu:Navigation Menu | 18 | list.entry Workflows | f102/readable/application/shared_components/lists.yaml:253 |
| f102 | menu:Navigation Menu | 21 | list.entry Tasks | f102/readable/application/shared_components/lists.yaml:284 |
| f102 | breadcrumb.entry | 5 | breadcrumb.entry &P5_FIRST_NAME. &P5_LAST_NAME. | f102/readable/application/shared_components/breadcrumbs.yaml:20 |
| f102 | breadcrumb.entry | 8 | breadcrumb.entry Job Titles | f102/readable/application/shared_components/breadcrumbs.yaml:34 |
| f102 | breadcrumb.entry | 11 | breadcrumb.entry Locations | f102/readable/application/shared_components/breadcrumbs.yaml:51 |
| f102 | breadcrumb.entry | 15 | breadcrumb.entry Requests | f102/readable/application/shared_components/breadcrumbs.yaml:65 |
| f102 | breadcrumb.entry | 17 | breadcrumb.entry Calendar | f102/readable/application/shared_components/breadcrumbs.yaml:82 |
| f102 | breadcrumb.entry | 1 | breadcrumb.entry Home | f102/readable/application/shared_components/breadcrumbs.yaml:96 |
| f102 | breadcrumb.entry | 2 | breadcrumb.entry Employees | f102/readable/application/shared_components/breadcrumbs.yaml:110 |
| f102 | breadcrumb.entry | 4 | breadcrumb.entry Hierarchy | f102/readable/application/shared_components/breadcrumbs.yaml:127 |
| f102 | breadcrumb.entry | 6 | breadcrumb.entry Departments | f102/readable/application/shared_components/breadcrumbs.yaml:141 |
| f102 | breadcrumb.entry | 18 | breadcrumb.entry Workflows | f102/readable/application/shared_components/breadcrumbs.yaml:158 |
| f102 | breadcrumb.entry | 21 | breadcrumb.entry Tasks | f102/readable/application/shared_components/breadcrumbs.yaml:175 |
| f102 | task-definition | 7 | task-definition Request Approval | f102/readable/application/shared_components/task_definitions.yaml:14 |
| f102 | — | 0 | Global page, not routed | f102/readable/application/pages/p00000.yaml:3 |
| f102 | — | 9999 | No explicit inbound page target found | f102/readable/application/pages/p09999.yaml:3 |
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
| app | scheme | type | exact definition | evaluation | source |
|---|---|---|---|---|---|
| f101 | Admin Auth Scheme | Is In Role or Group | Application Role: Admin Role | Once per Session | f101/readable/application/shared_components/authorizations.yaml:2 |
| f101 | User Auth Scheme | Is In Role or Group | Application Role: Admin Role,User Role | Once per Session | f101/readable/application/shared_components/authorizations.yaml:20 |
| f102 | Admin Auth Scheme | Is In Role or Group | Application Role: Admin Role | Once per Session | f102/readable/application/shared_components/authorizations.yaml:2 |
| f102 | User Auth Scheme | Is In Role or Group | Application Role: Admin Role,User Role | Once per Session | f102/readable/application/shared_components/authorizations.yaml:20 |

Usage of authorization schemes and row-operation guards:

| app | scheme | page | component | source |
|---|---|---|---|---|
| f101 | Must Not Be Public User | 22 | Quick Edit: add | f101/readable/application/pages/p00022.yaml:136 |
| f101 | Must Not Be Public User | 22 | Quick Edit: update | f101/readable/application/pages/p00022.yaml:137 |
| f101 | Must Not Be Public User | 22 | Quick Edit: delete | f101/readable/application/pages/p00022.yaml:138 |
| f101 | Must Not Be Public User | 2 | region.column:EDIT | f101/readable/application/pages/p00002.yaml:349 |
| f101 | Must Not Be Public User | 3 | button:DELETE | f101/readable/application/pages/p00003.yaml:859 |
| f101 | Must Not Be Public User | 3 | button:SAVE | f101/readable/application/pages/p00003.yaml:895 |
| f101 | Must Not Be Public User | 3 | button:CREATE | f101/readable/application/pages/p00003.yaml:931 |
| f101 | Must Not Be Public User | 13 | button:DELETE | f101/readable/application/pages/p00013.yaml:438 |
| f101 | Must Not Be Public User | 13 | button:SAVE | f101/readable/application/pages/p00013.yaml:474 |
| f101 | Must Not Be Public User | 13 | button:CREATE | f101/readable/application/pages/p00013.yaml:510 |
| f101 | Must Not Be Public User | 14 | button:DELETE | f101/readable/application/pages/p00014.yaml:668 |
| f101 | Must Not Be Public User | 14 | button:SAVE | f101/readable/application/pages/p00014.yaml:704 |
| f101 | Must Not Be Public User | 14 | button:CREATE | f101/readable/application/pages/p00014.yaml:740 |
| f101 | Must Not Be Public User | 15 | button:CREATE | f101/readable/application/pages/p00015.yaml:621 |
| f101 | Must Not Be Public User | 16 | button:UPDATE-BEFORE-SUBMIT | f101/readable/application/pages/p00016.yaml:634 |
| f101 | Must Not Be Public User | 16 | button:INSERT-BEFORE-SUBMIT | f101/readable/application/pages/p00016.yaml:671 |
| f101 | Must Not Be Public User | 16 | button:DELETE | f101/readable/application/pages/p00016.yaml:739 |
| f101 | Must Not Be Public User | 16 | button:UPDATE | f101/readable/application/pages/p00016.yaml:776 |
| f101 | Must Not Be Public User | 16 | button:INSERT | f101/readable/application/pages/p00016.yaml:813 |
| f101 | Admin Auth Scheme | menu | list entry Workflows | f101/readable/application/shared_components/lists.yaml:318 |
| f101 | Admin Auth Scheme | menu | list entry Tasks | f101/readable/application/shared_components/lists.yaml:349 |
| f102 | Admin Auth Scheme | menu | list entry Workflows | f102/readable/application/shared_components/lists.yaml:262 |
| f102 | Admin Auth Scheme | menu | list entry Tasks | f102/readable/application/shared_components/lists.yaml:293 |
<!-- /GEN:authz -->

### 4.3 Roles ADMIN, MANAGER, EMPLOYEE

The export does **not** define ADMIN, MANAGER or EMPLOYEE. It defines two application roles
(`acl_roles.yaml`): `Admin Role` (static id `ADMIN_ROLE`) and `User Role` (`USER_ROLE`), and two
schemes: `Admin Auth Scheme` = in role `Admin Role`; `User Auth Scheme` = in role
`Admin Role, User Role`. What the export lets each actor do:

| actor in the export | may do (evidence) |
|---|---|
| anonymous (public user), f101 only (except the public login page in both variants) | Can open pages marked `Page Is Public`, including Quick Edit (P22, `f101/readable/application/pages/p00022.yaml:23`), which displays salary. Its grid explicitly gates Add, Update and Delete with `Must Not Be Public User` (lines 135–138). The grid save process (lines 839–864) has no separate authorization scheme and can persist editable `SALARY` and `COMMISSION_PCT` (lines 592–624, 642–671); the export is not proof of an anonymous write. See A19. |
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
| Under Review | Approved | task outcome, switch "Approved ?" on `TASK_OUTCOME` | task potential owner (`HR_DEV`, `HR_ADMIN`, `ALICE`); ASSUMPTION A17 for the port: initiator cannot complete their own task, pending approval | outcome = approved | `f101/readable/application/shared_components/workflows.yaml:613–617`, `f101/readable/application/shared_components/task_definitions.yaml:7–10` |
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

The Oracle export contains no application DDL, sequences, triggers, packages or seed data.
The `supporting_objects` contain only the `APP_NAME` substitution and `sql/` contains
`purge_tasks.sql`. Phase 1 reconstructs the application tables and views as
proposed PostgreSQL DDL. See [schema decisions](docs/schema-decisions.md).

### 6.1 Objects referenced (generated)

<!-- GEN:dbrefs -->
| object | kind | referenced by (f101 page: component) | Oracle DDL in repository |
|---|---|---|---|
| EMPLOYEES | table | p1: Employee Distribution; p1: Shipping; p1: Sales; p1: IT; p1: Purchasing; p1: Finance; p1: KPI Cards; p1: Salary Distribution; p1: Employee; p2: Employees; p3: Employee Form; p5: Details; p5: Department; p5: Hierarchy; p5: Select First and Last Name; p8: Current Employees; p8: Past Employees; p9: Employees by Job Title; p9: Average Salary by Job Title; p10: Employee Drill Down; p16: Request Subject; p17: Calendar; p22: Quick Edit; lov: MANAGERS; lov: EMPLOYEES; workflow.version.activity: Manual Approval | **missing** |
| DEPARTMENTS | table | p1: Employee Distribution; p1: Shipping; p1: Sales; p1: IT; p1: Purchasing; p1: Finance; p1: Salary Distribution; p5: Job History; p5: Department; p6: Search Results; p11: Locations; p13: Department Form; lov: DEPARTMENTS | **missing** |
| JOBS | table | p1: Employee Distribution; p5: Job History; p5: Hierarchy; p9: Employees by Job Title; p9: Average Salary by Job Title; p9: Min; p9: Max; p9: Minimum and Maximum Salary for Each Job Title; lov: JOBS | **missing** |
| JOB_HISTORY | table | p5: Job History; p8: Past Employees | **missing** |
| LOCATIONS | table | p5: Department; p6: Search Results; p11: Locations; p14: Location Form; lov: LOCATIONS | **missing** |
| COUNTRIES | table | p5: Department; p6: Search Results; lov: COUNTRIES | **missing** |
| REGIONS | table | p5: Department; p6: Search Results | **missing** |
| REQUESTS | table | p15: Requests; p16: Request Form; p16: Request Subject; p17: Calendar; task-definition: Request Approval; workflow.version.activity: Request Submitted; workflow.version.activity: More than 1 day ?; workflow.version.activity: Request Under Review; workflow.version.activity: Manual Approval; workflow.version.activity: Request Approved; workflow.version.activity: Request Rejected | **missing** |
| JOB_DETAILS_VIEW | view | p8: Job Titles | **missing in export**; PostgreSQL reconstruction in `ddl/schema.sql` has proposed rules (A5) |
| EMP_HIERARCHY_VIEW | view | p4: Hierarchy | **missing in export**; PostgreSQL reconstruction in `ddl/schema.sql` has proposed rules (A18) |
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

### 6.2 Columns evidenced by metadata and SQL (both applications, generated)

Types and flags come from form/grid metadata, not from DDL. SQL evidence points to the query
definition (including LOVs and report sources). It records explicitly attributable named
columns, not wildcard expansions, projected aliases or ambiguous unqualified references.

<!-- GEN:columns -->
| app | table or view | column | type / flags from export metadata | metadata evidence | SQL evidence |
|---|---|---|---|---|---|
| f101 | APEX_TASK_PARAMETERS | IS_UPDATABLE | not evidenced |  | f101/readable/application/pages/p00007.yaml:2449 |
| f101 | APEX_TASK_PARAMETERS | IS_VISIBLE | not evidenced |  | f101/readable/application/pages/p00007.yaml:450 |
| f101 | APEX_TASK_PARAMETERS | PARAM_LABEL | not evidenced |  | f101/readable/application/pages/p00007.yaml:450, f101/readable/application/pages/p00007.yaml:2449 |
| f101 | APEX_TASK_PARAMETERS | PARAM_STATIC_ID | not evidenced |  | f101/readable/application/pages/p00007.yaml:2449 |
| f101 | APEX_TASK_PARAMETERS | PARAM_VALUE | not evidenced |  | f101/readable/application/pages/p00007.yaml:450 |
| f101 | APEX_TASK_PARAMETERS | TASK_ID | not evidenced |  | f101/readable/application/pages/p00007.yaml:450, f101/readable/application/pages/p00007.yaml:2449 |
| f101 | APEX_TASKS | DUE_ON | not evidenced |  | f101/readable/application/pages/p00007.yaml:2156 |
| f101 | APEX_TASKS | PREVIOUS_TASK_ID | not evidenced |  | f101/readable/application/pages/p00007.yaml:2581, f101/readable/application/pages/p00007.yaml:2702 |
| f101 | APEX_TASKS | PRIORITY | not evidenced |  | f101/readable/application/pages/p00007.yaml:2092 |
| f101 | APEX_TASKS | TASK_ID | not evidenced |  | f101/readable/application/pages/p00007.yaml:2092, f101/readable/application/pages/p00007.yaml:2156, f101/readable/application/pages/p00007.yaml:2581, f101/readable/application/pages/p00007.yaml:2702 |
| f101 | APEX_WORKFLOW_ACTIVITIES | ACTIVITY_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | DUE_ON | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | END_TIME | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | ERROR_MESSAGE | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | NAME | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | RETRY_COUNT | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | START_TIME | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | STATE | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | TYPE | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_ACTIVITIES | WORKFLOW_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:218 |
| f101 | APEX_WORKFLOW_AUDIT | ACTION | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | AUDIT_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | CREATED_BY | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | CREATED_ON | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | CURRENT_ACTIVITY_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | DISPLAY_MSG | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_AUDIT | WORKFLOW_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:549, f101/readable/application/pages/p00019.yaml:1008 |
| f101 | APEX_WORKFLOW_VARIABLES | DISPLAY_VALUE | not evidenced |  | f101/readable/application/pages/p00019.yaml:695, f101/readable/application/pages/p00019.yaml:896 |
| f101 | APEX_WORKFLOW_VARIABLES | LABEL | not evidenced |  | f101/readable/application/pages/p00019.yaml:695, f101/readable/application/pages/p00019.yaml:896 |
| f101 | APEX_WORKFLOW_VARIABLES | STATIC_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:695 |
| f101 | APEX_WORKFLOW_VARIABLES | VARIABLE_TYPE | not evidenced |  | f101/readable/application/pages/p00019.yaml:695, f101/readable/application/pages/p00019.yaml:896 |
| f101 | APEX_WORKFLOW_VARIABLES | WORKFLOW_ID | not evidenced |  | f101/readable/application/pages/p00019.yaml:695, f101/readable/application/pages/p00019.yaml:896 |
| f101 | COUNTRIES | COUNTRY_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | COUNTRIES | COUNTRY_NAME | not evidenced |  | f101/readable/application/pages/p00005.yaml:885 |
| f101 | COUNTRIES | REGION_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | DEPARTMENTS | DEPARTMENT_ID | NUMBER PK | f101/readable/application/pages/p00013.yaml:132 | f101/readable/application/pages/p00001.yaml:129, f101/readable/application/pages/p00001.yaml:250, f101/readable/application/pages/p00001.yaml:328, f101/readable/application/pages/p00001.yaml:406, f101/readable/application/pages/p00001.yaml:484, f101/readable/application/pages/p00001.yaml:562, f101/readable/application/pages/p00001.yaml:999, f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | DEPARTMENTS | DEPARTMENT_NAME | VARCHAR2 required max 30 | f101/readable/application/pages/p00013.yaml:184 | f101/readable/application/pages/p00001.yaml:129, f101/readable/application/pages/p00001.yaml:250, f101/readable/application/pages/p00001.yaml:328, f101/readable/application/pages/p00001.yaml:406, f101/readable/application/pages/p00001.yaml:484, f101/readable/application/pages/p00001.yaml:562, f101/readable/application/pages/p00001.yaml:999, f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93 |
| f101 | DEPARTMENTS | LOCATION_ID | NUMBER | f101/readable/application/pages/p00013.yaml:308 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93 |
| f101 | DEPARTMENTS | MANAGER_ID | NUMBER | f101/readable/application/pages/p00013.yaml:244 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | EMP_HIERARCHY_VIEW | EMPLOYEE_ID | not evidenced |  | f101/readable/application/pages/p00004.yaml:93 |
| f101 | EMP_HIERARCHY_VIEW | EMPLOYEE_NAME | not evidenced |  | f101/readable/application/pages/p00004.yaml:93 |
| f101 | EMP_HIERARCHY_VIEW | JOB_TITLE | not evidenced |  | f101/readable/application/pages/p00004.yaml:93 |
| f101 | EMP_HIERARCHY_VIEW | MANAGER_ID | not evidenced |  | f101/readable/application/pages/p00004.yaml:93 |
| f101 | EMPLOYEES | COMMISSION_PCT | NUMBER max 255; NUMBER | f101/readable/application/pages/p00003.yaml:608, f101/readable/application/pages/p00022.yaml:642 | f101/readable/application/pages/p00002.yaml:50 |
| f101 | EMPLOYEES | DEPARTMENT_ID | NUMBER required; NUMBER | f101/readable/application/pages/p00003.yaml:729, f101/readable/application/pages/p00022.yaml:744 | f101/readable/application/pages/p00001.yaml:129, f101/readable/application/pages/p00001.yaml:250, f101/readable/application/pages/p00001.yaml:328, f101/readable/application/pages/p00001.yaml:406, f101/readable/application/pages/p00001.yaml:484, f101/readable/application/pages/p00001.yaml:562, f101/readable/application/pages/p00001.yaml:999, f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:885 |
| f101 | EMPLOYEES | EMAIL | VARCHAR2 required max 25 | f101/readable/application/pages/p00003.yaml:304, f101/readable/application/pages/p00022.yaml:371 | f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00008.yaml:1118 |
| f101 | EMPLOYEES | EMPLOYEE_ID | NUMBER PK | f101/readable/application/pages/p00003.yaml:132, f101/readable/application/pages/p00022.yaml:214 | f101/readable/application/pages/p00001.yaml:129, f101/readable/application/pages/p00001.yaml:766, f101/readable/application/pages/p00001.yaml:1163, f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00008.yaml:1118, f101/readable/application/pages/p00009.yaml:172, f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/lovs.yaml:13, f101/readable/application/shared_components/lovs.yaml:86, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | EMPLOYEES | FIRST_NAME | VARCHAR2 required max 20; VARCHAR2 max 20 | f101/readable/application/pages/p00003.yaml:184, f101/readable/application/pages/p00022.yaml:261 | f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00008.yaml:1118, f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/lovs.yaml:13, f101/readable/application/shared_components/lovs.yaml:86, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | EMPLOYEES | HIRE_DATE | DATE required max 255; DATE required | f101/readable/application/pages/p00003.yaml:424, f101/readable/application/pages/p00022.yaml:481 | f101/readable/application/pages/p00001.yaml:250, f101/readable/application/pages/p00001.yaml:328, f101/readable/application/pages/p00001.yaml:406, f101/readable/application/pages/p00001.yaml:484, f101/readable/application/pages/p00001.yaml:562, f101/readable/application/pages/p00001.yaml:1163, f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00008.yaml:90 |
| f101 | EMPLOYEES | JOB_ID | VARCHAR2 required | f101/readable/application/pages/p00003.yaml:486, f101/readable/application/pages/p00022.yaml:536 | f101/readable/application/pages/p00001.yaml:766, f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00009.yaml:172, f101/readable/application/pages/p00009.yaml:285 |
| f101 | EMPLOYEES | LAST_NAME | VARCHAR2 required max 25 | f101/readable/application/pages/p00003.yaml:244, f101/readable/application/pages/p00022.yaml:316 | f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00008.yaml:1118, f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/lovs.yaml:13, f101/readable/application/shared_components/lovs.yaml:86, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | EMPLOYEES | MANAGER_ID | NUMBER | f101/readable/application/pages/p00003.yaml:665, f101/readable/application/pages/p00022.yaml:689 | f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00005.yaml:1277 |
| f101 | EMPLOYEES | PHONE_NUMBER | VARCHAR2 max 20 | f101/readable/application/pages/p00003.yaml:364, f101/readable/application/pages/p00022.yaml:426 | f101/readable/application/pages/p00002.yaml:50 |
| f101 | EMPLOYEES | SALARY | NUMBER required max 255; NUMBER | f101/readable/application/pages/p00003.yaml:550, f101/readable/application/pages/p00022.yaml:592 | f101/readable/application/pages/p00001.yaml:250, f101/readable/application/pages/p00001.yaml:328, f101/readable/application/pages/p00001.yaml:406, f101/readable/application/pages/p00001.yaml:484, f101/readable/application/pages/p00001.yaml:562, f101/readable/application/pages/p00001.yaml:999, f101/readable/application/pages/p00002.yaml:50, f101/readable/application/pages/p00008.yaml:90, f101/readable/application/pages/p00009.yaml:285 |
| f101 | JOB_DETAILS_VIEW | AVG_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:971 |  |
| f101 | JOB_DETAILS_VIEW | CURRENT_EMPLOYEES | NUMBER | f101/readable/application/pages/p00008.yaml:827 |  |
| f101 | JOB_DETAILS_VIEW | JOB_ID | VARCHAR2 PK required max 10 | f101/readable/application/pages/p00008.yaml:717 |  |
| f101 | JOB_DETAILS_VIEW | JOB_TITLE | VARCHAR2 required max 35 | f101/readable/application/pages/p00008.yaml:772 |  |
| f101 | JOB_DETAILS_VIEW | MAX_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:1021 |  |
| f101 | JOB_DETAILS_VIEW | MIN_SALARY | NUMBER | f101/readable/application/pages/p00008.yaml:921 |  |
| f101 | JOB_DETAILS_VIEW | PAST_EMPLOYEES | NUMBER | f101/readable/application/pages/p00008.yaml:874 |  |
| f101 | JOB_HISTORY | DEPARTMENT_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:616 |
| f101 | JOB_HISTORY | EMPLOYEE_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00008.yaml:1118 |
| f101 | JOB_HISTORY | END_DATE | not evidenced |  | f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00008.yaml:1118 |
| f101 | JOB_HISTORY | JOB_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00008.yaml:1118 |
| f101 | JOB_HISTORY | START_DATE | not evidenced |  | f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00008.yaml:1118 |
| f101 | JOBS | JOB_ID | not evidenced |  | f101/readable/application/pages/p00001.yaml:766, f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00009.yaml:172, f101/readable/application/pages/p00009.yaml:285 |
| f101 | JOBS | JOB_TITLE | not evidenced |  | f101/readable/application/pages/p00001.yaml:766, f101/readable/application/pages/p00005.yaml:616, f101/readable/application/pages/p00005.yaml:1277, f101/readable/application/pages/p00009.yaml:172, f101/readable/application/pages/p00009.yaml:285, f101/readable/application/pages/p00009.yaml:449, f101/readable/application/pages/p00009.yaml:490, f101/readable/application/pages/p00009.yaml:650 |
| f101 | JOBS | MAX_SALARY | not evidenced |  | f101/readable/application/pages/p00009.yaml:449, f101/readable/application/pages/p00009.yaml:490, f101/readable/application/pages/p00009.yaml:650 |
| f101 | JOBS | MIN_SALARY | not evidenced |  | f101/readable/application/pages/p00009.yaml:449, f101/readable/application/pages/p00009.yaml:490, f101/readable/application/pages/p00009.yaml:650 |
| f101 | LOCATIONS | CITY | VARCHAR2 required max 30 | f101/readable/application/pages/p00014.yaml:304 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | LOCATIONS | COUNTRY_ID | VARCHAR2 | f101/readable/application/pages/p00014.yaml:424 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | LOCATIONS | LATITUDE | NUMBER max 255 | f101/readable/application/pages/p00014.yaml:488 | f101/readable/application/pages/p00011.yaml:93 |
| f101 | LOCATIONS | LOCATION_ID | NUMBER PK | f101/readable/application/pages/p00014.yaml:132 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | LOCATIONS | LONGITUDE | NUMBER max 255 | f101/readable/application/pages/p00014.yaml:545 | f101/readable/application/pages/p00011.yaml:93 |
| f101 | LOCATIONS | POSTAL_CODE | VARCHAR2 max 12 | f101/readable/application/pages/p00014.yaml:244 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | LOCATIONS | STATE_PROVINCE | VARCHAR2 max 25 | f101/readable/application/pages/p00014.yaml:364 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | LOCATIONS | STREET_ADDRESS | VARCHAR2 max 40 | f101/readable/application/pages/p00014.yaml:184 | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93, f101/readable/application/pages/p00011.yaml:93, f101/readable/application/shared_components/lovs.yaml:38 |
| f101 | REGIONS | REGION_ID | not evidenced |  | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | REGIONS | REGION_NAME | not evidenced |  | f101/readable/application/pages/p00005.yaml:885, f101/readable/application/pages/p00006.yaml:93 |
| f101 | REQUESTS | CREATED | DATE | f101/readable/application/pages/p00016.yaml:492 |  |
| f101 | REQUESTS | EMPLOYEE_ID | NUMBER required | f101/readable/application/pages/p00016.yaml:184 | f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | REQUESTS | END_DATE | DATE required max 255 | f101/readable/application/pages/p00016.yaml:310 | f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/workflows.yaml:121, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:530, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | REQUESTS | REASON | VARCHAR2 required | f101/readable/application/pages/p00016.yaml:372 | f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | REQUESTS | REQUEST_ID | NUMBER PK | f101/readable/application/pages/p00016.yaml:132 | f101/readable/application/pages/p00016.yaml:932, f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/workflows.yaml:121, f101/readable/application/shared_components/workflows.yaml:530 |
| f101 | REQUESTS | START_DATE | DATE required max 255 | f101/readable/application/pages/p00016.yaml:248 | f101/readable/application/pages/p00017.yaml:93, f101/readable/application/shared_components/workflows.yaml:121, f101/readable/application/shared_components/workflows.yaml:211, f101/readable/application/shared_components/workflows.yaml:530, f101/readable/application/shared_components/workflows.yaml:620 |
| f101 | REQUESTS | STATUS | VARCHAR2 | f101/readable/application/pages/p00016.yaml:436 | f101/readable/application/pages/p00017.yaml:93 |
| f101 | REQUESTS | UPDATED | DATE | f101/readable/application/pages/p00016.yaml:545 |  |
| f102 | APEX_TASK_PARAMETERS | IS_UPDATABLE | not evidenced |  | f102/readable/application/pages/p00007.yaml:2449 |
| f102 | APEX_TASK_PARAMETERS | IS_VISIBLE | not evidenced |  | f102/readable/application/pages/p00007.yaml:450 |
| f102 | APEX_TASK_PARAMETERS | PARAM_LABEL | not evidenced |  | f102/readable/application/pages/p00007.yaml:450, f102/readable/application/pages/p00007.yaml:2449 |
| f102 | APEX_TASK_PARAMETERS | PARAM_STATIC_ID | not evidenced |  | f102/readable/application/pages/p00007.yaml:2449 |
| f102 | APEX_TASK_PARAMETERS | PARAM_VALUE | not evidenced |  | f102/readable/application/pages/p00007.yaml:450 |
| f102 | APEX_TASK_PARAMETERS | TASK_ID | not evidenced |  | f102/readable/application/pages/p00007.yaml:450, f102/readable/application/pages/p00007.yaml:2449 |
| f102 | APEX_TASKS | DUE_ON | not evidenced |  | f102/readable/application/pages/p00007.yaml:2156 |
| f102 | APEX_TASKS | PREVIOUS_TASK_ID | not evidenced |  | f102/readable/application/pages/p00007.yaml:2581, f102/readable/application/pages/p00007.yaml:2702 |
| f102 | APEX_TASKS | PRIORITY | not evidenced |  | f102/readable/application/pages/p00007.yaml:2092 |
| f102 | APEX_TASKS | TASK_ID | not evidenced |  | f102/readable/application/pages/p00007.yaml:2092, f102/readable/application/pages/p00007.yaml:2156, f102/readable/application/pages/p00007.yaml:2581, f102/readable/application/pages/p00007.yaml:2702 |
| f102 | APEX_WORKFLOW_ACTIVITIES | ACTIVITY_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | DUE_ON | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | END_TIME | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | ERROR_MESSAGE | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | NAME | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | RETRY_COUNT | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | START_TIME | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | STATE | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | TYPE | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_ACTIVITIES | WORKFLOW_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:218 |
| f102 | APEX_WORKFLOW_AUDIT | ACTION | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | AUDIT_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | CREATED_BY | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | CREATED_ON | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | CURRENT_ACTIVITY_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | DISPLAY_MSG | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_AUDIT | WORKFLOW_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:549, f102/readable/application/pages/p00019.yaml:1008 |
| f102 | APEX_WORKFLOW_VARIABLES | DISPLAY_VALUE | not evidenced |  | f102/readable/application/pages/p00019.yaml:695, f102/readable/application/pages/p00019.yaml:896 |
| f102 | APEX_WORKFLOW_VARIABLES | LABEL | not evidenced |  | f102/readable/application/pages/p00019.yaml:695, f102/readable/application/pages/p00019.yaml:896 |
| f102 | APEX_WORKFLOW_VARIABLES | STATIC_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:695 |
| f102 | APEX_WORKFLOW_VARIABLES | VARIABLE_TYPE | not evidenced |  | f102/readable/application/pages/p00019.yaml:695, f102/readable/application/pages/p00019.yaml:896 |
| f102 | APEX_WORKFLOW_VARIABLES | WORKFLOW_ID | not evidenced |  | f102/readable/application/pages/p00019.yaml:695, f102/readable/application/pages/p00019.yaml:896 |
| f102 | COUNTRIES | COUNTRY_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | COUNTRIES | COUNTRY_NAME | not evidenced |  | f102/readable/application/pages/p00005.yaml:884 |
| f102 | COUNTRIES | REGION_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | DEPARTMENTS | DEPARTMENT_ID | NUMBER PK | f102/readable/application/pages/p00013.yaml:131 | f102/readable/application/pages/p00001.yaml:128, f102/readable/application/pages/p00001.yaml:239, f102/readable/application/pages/p00001.yaml:317, f102/readable/application/pages/p00001.yaml:395, f102/readable/application/pages/p00001.yaml:473, f102/readable/application/pages/p00001.yaml:551, f102/readable/application/pages/p00001.yaml:978, f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | DEPARTMENTS | DEPARTMENT_NAME | VARCHAR2 required max 30 | f102/readable/application/pages/p00013.yaml:183 | f102/readable/application/pages/p00001.yaml:128, f102/readable/application/pages/p00001.yaml:239, f102/readable/application/pages/p00001.yaml:317, f102/readable/application/pages/p00001.yaml:395, f102/readable/application/pages/p00001.yaml:473, f102/readable/application/pages/p00001.yaml:551, f102/readable/application/pages/p00001.yaml:978, f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92 |
| f102 | DEPARTMENTS | LOCATION_ID | NUMBER | f102/readable/application/pages/p00013.yaml:307 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92 |
| f102 | DEPARTMENTS | MANAGER_ID | NUMBER | f102/readable/application/pages/p00013.yaml:243 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | EMP_HIERARCHY_VIEW | EMPLOYEE_ID | not evidenced |  | f102/readable/application/pages/p00004.yaml:92 |
| f102 | EMP_HIERARCHY_VIEW | EMPLOYEE_NAME | not evidenced |  | f102/readable/application/pages/p00004.yaml:92 |
| f102 | EMP_HIERARCHY_VIEW | JOB_TITLE | not evidenced |  | f102/readable/application/pages/p00004.yaml:92 |
| f102 | EMP_HIERARCHY_VIEW | MANAGER_ID | not evidenced |  | f102/readable/application/pages/p00004.yaml:92 |
| f102 | EMPLOYEES | COMMISSION_PCT | NUMBER max 255 | f102/readable/application/pages/p00003.yaml:608 | f102/readable/application/pages/p00002.yaml:49 |
| f102 | EMPLOYEES | DEPARTMENT_ID | NUMBER required | f102/readable/application/pages/p00003.yaml:729 | f102/readable/application/pages/p00001.yaml:128, f102/readable/application/pages/p00001.yaml:239, f102/readable/application/pages/p00001.yaml:317, f102/readable/application/pages/p00001.yaml:395, f102/readable/application/pages/p00001.yaml:473, f102/readable/application/pages/p00001.yaml:551, f102/readable/application/pages/p00001.yaml:978, f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:884 |
| f102 | EMPLOYEES | EMAIL | VARCHAR2 required max 25 | f102/readable/application/pages/p00003.yaml:304 | f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00008.yaml:89, f102/readable/application/pages/p00008.yaml:1117 |
| f102 | EMPLOYEES | EMPLOYEE_ID | NUMBER PK | f102/readable/application/pages/p00003.yaml:132 | f102/readable/application/pages/p00001.yaml:128, f102/readable/application/pages/p00001.yaml:755, f102/readable/application/pages/p00001.yaml:1142, f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00005.yaml:1276, f102/readable/application/pages/p00008.yaml:89, f102/readable/application/pages/p00008.yaml:1117, f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/lovs.yaml:13, f102/readable/application/shared_components/lovs.yaml:86, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | EMPLOYEES | FIRST_NAME | VARCHAR2 required max 20 | f102/readable/application/pages/p00003.yaml:184 | f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:1276, f102/readable/application/pages/p00008.yaml:89, f102/readable/application/pages/p00008.yaml:1117, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/lovs.yaml:13, f102/readable/application/shared_components/lovs.yaml:86, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | EMPLOYEES | HIRE_DATE | DATE required max 255 | f102/readable/application/pages/p00003.yaml:424 | f102/readable/application/pages/p00001.yaml:239, f102/readable/application/pages/p00001.yaml:317, f102/readable/application/pages/p00001.yaml:395, f102/readable/application/pages/p00001.yaml:473, f102/readable/application/pages/p00001.yaml:551, f102/readable/application/pages/p00001.yaml:1142, f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00008.yaml:89 |
| f102 | EMPLOYEES | JOB_ID | VARCHAR2 required | f102/readable/application/pages/p00003.yaml:486 | f102/readable/application/pages/p00001.yaml:755, f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:1276, f102/readable/application/pages/p00008.yaml:89 |
| f102 | EMPLOYEES | LAST_NAME | VARCHAR2 required max 25 | f102/readable/application/pages/p00003.yaml:244 | f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:1276, f102/readable/application/pages/p00008.yaml:89, f102/readable/application/pages/p00008.yaml:1117, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/lovs.yaml:13, f102/readable/application/shared_components/lovs.yaml:86, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | EMPLOYEES | MANAGER_ID | NUMBER | f102/readable/application/pages/p00003.yaml:665 | f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00005.yaml:1276 |
| f102 | EMPLOYEES | PHONE_NUMBER | VARCHAR2 max 20 | f102/readable/application/pages/p00003.yaml:364 | f102/readable/application/pages/p00002.yaml:49 |
| f102 | EMPLOYEES | SALARY | NUMBER required max 255 | f102/readable/application/pages/p00003.yaml:550 | f102/readable/application/pages/p00001.yaml:239, f102/readable/application/pages/p00001.yaml:317, f102/readable/application/pages/p00001.yaml:395, f102/readable/application/pages/p00001.yaml:473, f102/readable/application/pages/p00001.yaml:551, f102/readable/application/pages/p00001.yaml:978, f102/readable/application/pages/p00002.yaml:49, f102/readable/application/pages/p00008.yaml:89 |
| f102 | JOB_DETAILS_VIEW | AVG_SALARY | NUMBER | f102/readable/application/pages/p00008.yaml:970 |  |
| f102 | JOB_DETAILS_VIEW | CURRENT_EMPLOYEES | NUMBER | f102/readable/application/pages/p00008.yaml:826 |  |
| f102 | JOB_DETAILS_VIEW | JOB_ID | VARCHAR2 PK required max 10 | f102/readable/application/pages/p00008.yaml:716 |  |
| f102 | JOB_DETAILS_VIEW | JOB_TITLE | VARCHAR2 required max 35 | f102/readable/application/pages/p00008.yaml:771 |  |
| f102 | JOB_DETAILS_VIEW | MAX_SALARY | NUMBER | f102/readable/application/pages/p00008.yaml:1020 |  |
| f102 | JOB_DETAILS_VIEW | MIN_SALARY | NUMBER | f102/readable/application/pages/p00008.yaml:920 |  |
| f102 | JOB_DETAILS_VIEW | PAST_EMPLOYEES | NUMBER | f102/readable/application/pages/p00008.yaml:873 |  |
| f102 | JOB_HISTORY | DEPARTMENT_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:615 |
| f102 | JOB_HISTORY | EMPLOYEE_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00008.yaml:1117 |
| f102 | JOB_HISTORY | END_DATE | not evidenced |  | f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00008.yaml:1117 |
| f102 | JOB_HISTORY | JOB_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00008.yaml:1117 |
| f102 | JOB_HISTORY | START_DATE | not evidenced |  | f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00008.yaml:1117 |
| f102 | JOBS | JOB_ID | not evidenced |  | f102/readable/application/pages/p00001.yaml:755, f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00005.yaml:1276 |
| f102 | JOBS | JOB_TITLE | not evidenced |  | f102/readable/application/pages/p00001.yaml:755, f102/readable/application/pages/p00005.yaml:615, f102/readable/application/pages/p00005.yaml:1276 |
| f102 | LOCATIONS | CITY | VARCHAR2 required max 30 | f102/readable/application/pages/p00014.yaml:303 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | LOCATIONS | COUNTRY_ID | VARCHAR2 | f102/readable/application/pages/p00014.yaml:423 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | LOCATIONS | LATITUDE | NUMBER max 255 | f102/readable/application/pages/p00014.yaml:487 | f102/readable/application/pages/p00011.yaml:92 |
| f102 | LOCATIONS | LOCATION_ID | NUMBER PK | f102/readable/application/pages/p00014.yaml:131 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | LOCATIONS | LONGITUDE | NUMBER max 255 | f102/readable/application/pages/p00014.yaml:544 | f102/readable/application/pages/p00011.yaml:92 |
| f102 | LOCATIONS | POSTAL_CODE | VARCHAR2 max 12 | f102/readable/application/pages/p00014.yaml:243 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | LOCATIONS | STATE_PROVINCE | VARCHAR2 max 25 | f102/readable/application/pages/p00014.yaml:363 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | LOCATIONS | STREET_ADDRESS | VARCHAR2 max 40 | f102/readable/application/pages/p00014.yaml:183 | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92, f102/readable/application/pages/p00011.yaml:92, f102/readable/application/shared_components/lovs.yaml:38 |
| f102 | REGIONS | REGION_ID | not evidenced |  | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | REGIONS | REGION_NAME | not evidenced |  | f102/readable/application/pages/p00005.yaml:884, f102/readable/application/pages/p00006.yaml:92 |
| f102 | REQUESTS | CREATED | DATE | f102/readable/application/pages/p00016.yaml:491 |  |
| f102 | REQUESTS | EMPLOYEE_ID | NUMBER required | f102/readable/application/pages/p00016.yaml:183 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | REQUESTS | END_DATE | DATE required max 255 | f102/readable/application/pages/p00016.yaml:309 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/workflows.yaml:121, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:530, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | REQUESTS | REASON | VARCHAR2 required | f102/readable/application/pages/p00016.yaml:371 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | REQUESTS | REQUEST_ID | NUMBER PK | f102/readable/application/pages/p00016.yaml:131 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00016.yaml:914, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/workflows.yaml:121, f102/readable/application/shared_components/workflows.yaml:530 |
| f102 | REQUESTS | START_DATE | DATE required max 255 | f102/readable/application/pages/p00016.yaml:247 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00017.yaml:92, f102/readable/application/shared_components/workflows.yaml:121, f102/readable/application/shared_components/workflows.yaml:211, f102/readable/application/shared_components/workflows.yaml:530, f102/readable/application/shared_components/workflows.yaml:619 |
| f102 | REQUESTS | STATUS | VARCHAR2 | f102/readable/application/pages/p00016.yaml:435 | f102/readable/application/pages/p00015.yaml:49, f102/readable/application/pages/p00017.yaml:92 |
| f102 | REQUESTS | UPDATED | DATE | f102/readable/application/pages/p00016.yaml:544 |  |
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

## 8. Embedded PL/SQL, SQL and JavaScript (both applications, generated)

<!-- GEN:code -->
| block | page / component | attribute | purpose | Oracle/APEX constructs | source | code |
|---|---|---|---|---|---|---|
| f101-L1 | p1 / region:Employees Distribution by Department / region.series Employee Distribution | source.sql-query | Fetches Employee Distribution chart series from EMPLOYEES, DEPARTMENTS | none | f101/readable/application/pages/p00001.yaml:129 | [f101-L1](#f101-L1) |
| f101-L2 | p1 / region:Salary Growth Over the Years by Department / region.series Shipping | source.sql-query | Fetches Shipping chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f101/readable/application/pages/p00001.yaml:250 | [f101-L2](#f101-L2) |
| f101-L3 | p1 / region:Salary Growth Over the Years by Department / region.series Sales | source.sql-query | Fetches Sales chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f101/readable/application/pages/p00001.yaml:328 | [f101-L3](#f101-L3) |
| f101-L4 | p1 / region:Salary Growth Over the Years by Department / region.series IT | source.sql-query | Fetches IT chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f101/readable/application/pages/p00001.yaml:406 | [f101-L4](#f101-L4) |
| f101-L5 | p1 / region:Salary Growth Over the Years by Department / region.series Purchasing | source.sql-query | Fetches Purchasing chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f101/readable/application/pages/p00001.yaml:484 | [f101-L5](#f101-L5) |
| f101-L6 | p1 / region:Salary Growth Over the Years by Department / region.series Finance | source.sql-query | Fetches Finance chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f101/readable/application/pages/p00001.yaml:562 | [f101-L6](#f101-L6) |
| f101-L7 | p1 / region:Employees Distribution by Job Title / region.series Employee Distribution | source.sql-query | Fetches Employee Distribution chart series from EMPLOYEES, JOBS | none | f101/readable/application/pages/p00001.yaml:766 | [f101-L7](#f101-L7) |
| f101-L8 | p1 / region KPI Cards | source.sql-query | Fetches KPI Cards data from EMPLOYEES | SYSDATE, TO_CHAR | f101/readable/application/pages/p00001.yaml:806 | [f101-L8](#f101-L8) |
| f101-L9 | p1 / region:Salary Distribution by Department / region.series Salary Distribution | source.sql-query | Fetches Salary Distribution chart series from EMPLOYEES, DEPARTMENTS | MEDIAN | f101/readable/application/pages/p00001.yaml:999 | [f101-L9](#f101-L9) |
| f101-L10 | p1 / region:Employees by Hire Date / region.series Employee | source.sql-query | Fetches Employee chart series from EMPLOYEES | none | f101/readable/application/pages/p00001.yaml:1163 | [f101-L10](#f101-L10) |
| f101-L11 | p2 / region Employees | source.sql-query | Fetches Employees data from EMPLOYEES | none | f101/readable/application/pages/p00002.yaml:50 | [f101-L11](#f101-L11) |
| f101-L12 | p4 / region Hierarchy | source.sql-query | Fetches Hierarchy data from EMP_HIERARCHY_VIEW | USER, hierarchical query (CONNECT BY) | f101/readable/application/pages/p00004.yaml:93 | [f101-L12](#f101-L12) |
| f101-L13 | p5 / region Job History | source.sql-query | Fetches Job History data from DEPARTMENTS, JOBS, JOB_HISTORY using p5_employee_id | MONTHS_BETWEEN/ADD_MONTHS, bind variables (:ITEM) | f101/readable/application/pages/p00005.yaml:616 | [f101-L13](#f101-L13) |
| f101-L14 | p5 / region Department | source.sql-query | Fetches Department data from EMPLOYEES, DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS using P5_EMPLOYEE_ID | bind variables (:ITEM) | f101/readable/application/pages/p00005.yaml:885 | [f101-L14](#f101-L14) |
| f101-L15 | p5 / region Hierarchy | source.sql-query | Fetches Hierarchy data from EMPLOYEES, JOBS using P5_EMPLOYEE_ID | USER, hierarchical query (CONNECT BY), bind variables (:ITEM) | f101/readable/application/pages/p00005.yaml:1277 | [f101-L15](#f101-L15) |
| f101-L16 | p5 / process Select First and Last Name | source.pl/sql-code | Evaluates Select First and Last Name using P5_FIRST_NAME, P5_LAST_NAME, P5_EMPLOYEE_ID | bind variables (:ITEM) | f101/readable/application/pages/p00005.yaml:1530 | [f101-L16](#f101-L16) |
| f101-L17 | p6 / region Search Results | source.sql-query | Fetches Search Results data from DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS | NVL/NVL2 | f101/readable/application/pages/p00006.yaml:93 | [f101-L17](#f101-L17) |
| f101-L18 | p7 / region Subject | source.pl/sql-function-body-returning-a-clob | Checks or retrieves Subject via apex_approval.get_tasks | APEX approvals API, CLOB, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:51 | [f101-L18](#f101-L18) |
| f101-L19 | p7 / region Overview | source.sql-query | Checks or retrieves Overview via apex_approval.get_tasks | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:127 | [f101-L19](#f101-L19) |
| f101-L20 | p7 / region Details | source.sql-query | Fetches Details data from APEX_TASK_PARAMETERS using P7_TASK_ID | bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:450 | [f101-L20](#f101-L20) |
| f101-L21 | p7 / region Delegate | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_delegate for Delegate | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:674 | [f101-L21](#f101-L21) |
| f101-L22 | p7 / region Priority | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_priority for Priority | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:726 | [f101-L22](#f101-L22) |
| f101-L23 | p7 / region Due | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_due_date for Due | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:778 | [f101-L23](#f101-L23) |
| f101-L24 | p7 / region Request Information | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_request_info for Request Information | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:830 | [f101-L24](#f101-L24) |
| f101-L25 | p7 / region Submit Information | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_submit_info for Submit Information | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:882 | [f101-L25](#f101-L25) |
| f101-L26 | p7 / region Invite Participant | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_add_owner for Invite Participant | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:934 | [f101-L26](#f101-L26) |
| f101-L27 | p7 / region Remove Participant | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_remove_owner for Remove Participant | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:986 | [f101-L27](#f101-L27) |
| f101-L28 | p7 / region Cancel Task | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_cancel for Cancel Task | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:1043 | [f101-L28](#f101-L28) |
| f101-L29 | p7 / region Edit Parameters | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_params for Edit Parameters | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:1095 | [f101-L29](#f101-L29) |
| f101-L30 | p7 / region Comments | source.sql-query | Fetches Comments data from APEX_TASKS, APEX_TASK_COMMENTS using P7_TASK_ID, P7_ALL_COMMENTS | apex_string, hierarchical query (CONNECT BY), NVL/NVL2, ORA_HASH, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:1117 | [f101-L30](#f101-L30) |
| f101-L31 | p7 / region History | source.sql-query | Checks or retrieves History via apex_approval.get_task_history | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:1659 | [f101-L31](#f101-L31) |
| f101-L32 | p7 / item P7_NEW_OWNER | list-of-values.sql-query | Checks or retrieves P7_NEW_OWNER via apex_approval.get_task_delegates | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2022 | [f101-L32](#f101-L32) |
| f101-L33 | p7 / item P7_NEW_PRIORITY | source.sql-query | Fetches P7_NEW_PRIORITY data from APEX_TASKS using P7_TASK_ID | bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2092 | [f101-L33](#f101-L33) |
| f101-L34 | p7 / item P7_NEW_DUE_DATE | source.sql-query | Fetches P7_NEW_DUE_DATE data from APEX_TASKS using MI, P7_TASK_ID | bind variables (:ITEM), TO_CHAR | f101/readable/application/pages/p00007.yaml:2156 | [f101-L34](#f101-L34) |
| f101-L35 | p7 / item P7_POTENTIAL_OWNER | list-of-values.sql-query | Checks or retrieves P7_POTENTIAL_OWNER via apex_approval.get_task_delegates | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2385 | [f101-L35](#f101-L35) |
| f101-L36 | p7 / item P7_PARAMETER | list-of-values.sql-query | Supplies display/return options for P7_PARAMETER | bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2449 | [f101-L36](#f101-L36) |
| f101-L37 | p7 / item P7_ALL_COMMENTS | server-side-condition.sql-query | Determines whether P7_ALL_COMMENTS applies using P7_TASK_ID | bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2581 | [f101-L37](#f101-L37) |
| f101-L38 | p7 / item P7_ALL_HISTORY | server-side-condition.sql-query | Determines whether P7_ALL_HISTORY applies using P7_TASK_ID | bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2702 | [f101-L38](#f101-L38) |
| f101-L39 | p7 / button RELEASE | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_release for RELEASE | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2750 | [f101-L39](#f101-L39) |
| f101-L40 | p7 / button OPEN_DELEGATE_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_delegate for OPEN_DELEGATE_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2789 | [f101-L40](#f101-L40) |
| f101-L41 | p7 / button OPEN_PRIORITY_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_priority for OPEN_PRIORITY_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2828 | [f101-L41](#f101-L41) |
| f101-L42 | p7 / button OPEN_DUE_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_due_date for OPEN_DUE_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2867 | [f101-L42](#f101-L42) |
| f101-L43 | p7 / button OPEN_REQUEST_INFORMATION_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_request_info for OPEN_REQUEST_INFORMATION_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2906 | [f101-L43](#f101-L43) |
| f101-L44 | p7 / button OPEN_SUBMIT_INFORMATION_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_submit_info for OPEN_SUBMIT_INFORMATION_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2945 | [f101-L44](#f101-L44) |
| f101-L45 | p7 / button OPEN_INVITE_PARTICIPANT_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_add_owner for OPEN_INVITE_PARTICIPANT_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:2984 | [f101-L45](#f101-L45) |
| f101-L46 | p7 / button OPEN_REMOVE_PARTICIPANT_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_remove_owner for OPEN_REMOVE_PARTICIPANT_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3023 | [f101-L46](#f101-L46) |
| f101-L47 | p7 / button OPEN_CANCEL_TASK_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_cancel for OPEN_CANCEL_TASK_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3062 | [f101-L47](#f101-L47) |
| f101-L48 | p7 / button RENEW | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_renew for RENEW | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3103 | [f101-L48](#f101-L48) |
| f101-L49 | p7 / button OPEN_EDIT_PARAMETERS_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_params for OPEN_EDIT_PARAMETERS_DIALOG | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3143 | [f101-L49](#f101-L49) |
| f101-L50 | p7 / button CLAIM | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_claim for CLAIM | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3486 | [f101-L50](#f101-L50) |
| f101-L51 | p7 / button REJECT | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_reject for REJECT | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3526 | [f101-L51](#f101-L51) |
| f101-L52 | p7 / button APPROVE | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_approve for APPROVE | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3565 | [f101-L52](#f101-L52) |
| f101-L53 | p7 / process Set Success Message | source.pl/sql-code | Copies the APEX success message into P7_SUCCESS_MESSAGE for the dialog | apex_application globals, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:4471 | [f101-L53](#f101-L53) |
| f101-L54 | p7 / dynamic-action:Add Comment / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Adds a comment to the human task via apex_approval.add_task_comment | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00007.yaml:3941 | [f101-L54](#f101-L54) |
| f101-L55 | p8 / region Current Employees | source.sql-query | Fetches Current Employees data from EMPLOYEES | none | f101/readable/application/pages/p00008.yaml:90 | [f101-L55](#f101-L55) |
| f101-L56 | p8 / region Past Employees | source.sql-query | Fetches Past Employees data from EMPLOYEES, JOB_HISTORY | none | f101/readable/application/pages/p00008.yaml:1118 | [f101-L56](#f101-L56) |
| f101-L57 | p9 / region:Percentage of Employees by Job Title / region.series Employees by Job Title | source.sql-query | Fetches Employees by Job Title chart series from EMPLOYEES, JOBS | none | f101/readable/application/pages/p00009.yaml:172 | [f101-L57](#f101-L57) |
| f101-L58 | p9 / region:Average Salary by Job Title / region.series Average Salary by Job Title | source.sql-query | Fetches Average Salary by Job Title chart series from EMPLOYEES, JOBS | none | f101/readable/application/pages/p00009.yaml:285 | [f101-L58](#f101-L58) |
| f101-L59 | p9 / region:Salary Range for Each Job / region.series Min | source.sql-query | Fetches Min chart series from JOBS | none | f101/readable/application/pages/p00009.yaml:449 | [f101-L59](#f101-L59) |
| f101-L60 | p9 / region:Salary Range for Each Job / region.series Max | source.sql-query | Fetches Max chart series from JOBS | none | f101/readable/application/pages/p00009.yaml:490 | [f101-L60](#f101-L60) |
| f101-L61 | p9 / region:Minimum and Maximum Salary for Each Job Title / region.series Minimum and Maximum Salary for Each Job Title | source.sql-query | Fetches Minimum and Maximum Salary for Each Job Title chart series from JOBS | none | f101/readable/application/pages/p00009.yaml:650 | [f101-L61](#f101-L61) |
| f101-L62 | p11 / region Locations | source.sql-query | Fetches Locations data from DEPARTMENTS, LOCATIONS | NVL/NVL2 | f101/readable/application/pages/p00011.yaml:93 | [f101-L62](#f101-L62) |
| f101-L63 | p16 / button UPDATE-BEFORE-SUBMIT | server-side-condition.pl/sql-expression | Determines whether UPDATE-BEFORE-SUBMIT applies using P16_REQUEST_ID, P16_STATUS | bind variables (:ITEM) | f101/readable/application/pages/p00016.yaml:631 | [f101-L63](#f101-L63) |
| f101-L64 | p16 / button INSERT-BEFORE-SUBMIT | server-side-condition.pl/sql-expression | Determines whether INSERT-BEFORE-SUBMIT applies using P16_REQUEST_ID | bind variables (:ITEM) | f101/readable/application/pages/p00016.yaml:668 | [f101-L64](#f101-L64) |
| f101-L65 | p16 / button UPDATE | server-side-condition.pl/sql-expression | Determines whether UPDATE applies using P16_REQUEST_ID, P16_STATUS | bind variables (:ITEM) | f101/readable/application/pages/p00016.yaml:773 | [f101-L65](#f101-L65) |
| f101-L66 | p16 / button INSERT | server-side-condition.pl/sql-expression | Determines whether INSERT applies using P16_REQUEST_ID | bind variables (:ITEM) | f101/readable/application/pages/p00016.yaml:810 | [f101-L66](#f101-L66) |
| f101-L67 | p16 / process Request Workflow | server-side-condition.pl/sql-expression | Determines whether Request Workflow applies using REQUEST | bind variables (:ITEM) | f101/readable/application/pages/p00016.yaml:919 | [f101-L67](#f101-L67) |
| f101-L68 | p16 / process:Request Workflow / process.parameter Request Subject | value.sql-query | Computes the Request Subject value from the query | bind variables (:ITEM), TO_CHAR | f101/readable/application/pages/p00016.yaml:932 | [f101-L68](#f101-L68) |
| f101-L69 | p17 / region Calendar | source.sql-query | Fetches Calendar data from EMPLOYEES, REQUESTS | TRUNC(date) | f101/readable/application/pages/p00017.yaml:93 | [f101-L69](#f101-L69) |
| f101-L70 | p18 / region My Workflows  - Report | source.sql-query | Checks or retrieves My Workflows  - Report via apex_workflow.get_workflows | APEX workflow API, TABLE() pipelined function | f101/readable/application/pages/p00018.yaml:595 | [f101-L70](#f101-L70) |
| f101-L71 | p19 / region Subject | source.sql-query | Checks or retrieves Subject via apex_workflow.get_workflows | APEX workflow API, TABLE() pipelined function, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:52 | [f101-L71](#f101-L71) |
| f101-L72 | p19 / region Activities | source.sql-query | Fetches Activities data from APEX_WORKFLOW_ACTIVITIES using P19_WORKFLOW_ID | bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:218 | [f101-L72](#f101-L72) |
| f101-L73 | p19 / region Activity Audit | source.sql-query | Fetches Activity Audit data from APEX_WORKFLOW_AUDIT using P19_WORKFLOW_ID, P19_ACTIVITY_ID | bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:549 | [f101-L73](#f101-L73) |
| f101-L74 | p19 / region Variables | source.sql-query | Fetches Variables data from APEX_WORKFLOW_VARIABLES using P19_WORKFLOW_ID | bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:695 | [f101-L74](#f101-L74) |
| f101-L75 | p19 / region:Variables / region.action Edit | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for Edit | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:841 | [f101-L75](#f101-L75) |
| f101-L76 | p19 / region Parameters | source.sql-query | Fetches Parameters data from APEX_WORKFLOW_VARIABLES using P19_WORKFLOW_ID | bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:896 | [f101-L76](#f101-L76) |
| f101-L77 | p19 / region History | source.sql-query | Fetches History data from APEX_WORKFLOW_AUDIT using P19_WORKFLOW_ID | bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:1008 | [f101-L77](#f101-L77) |
| f101-L78 | p19 / button SUSPEND | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for SUSPEND | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:1596 | [f101-L78](#f101-L78) |
| f101-L79 | p19 / button RESUME | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for RESUME | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:1634 | [f101-L79](#f101-L79) |
| f101-L80 | p19 / button TERMINATE | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for TERMINATE | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:1672 | [f101-L80](#f101-L80) |
| f101-L81 | p19 / button RETRY | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for RETRY | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:1710 | [f101-L81](#f101-L81) |
| f101-L82 | p19 / process Update Variable | source.pl/sql-code | Updates the selected workflow variable via apex_workflow.update_variables | APEX workflow API, bind variables (:ITEM) | f101/readable/application/pages/p00019.yaml:2091 | [f101-L82](#f101-L82) |
| f101-L83 | p19 / dynamic-action:Activity Audit / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Activity Audit | APEX JavaScript API | f101/readable/application/pages/p00019.yaml:1754 | [f101-L83](#f101-L83) |
| f101-L84 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Edit Variable | APEX JavaScript API | f101/readable/application/pages/p00019.yaml:1870 | [f101-L84](#f101-L84) |
| f101-L85 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-label for Edit Variable | APEX JavaScript API | f101/readable/application/pages/p00019.yaml:1893 | [f101-L85](#f101-L85) |
| f101-L86 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-value for Edit Variable | APEX JavaScript API | f101/readable/application/pages/p00019.yaml:1916 | [f101-L86](#f101-L86) |
| f101-L87 | p19 / dynamic-action Disable/Enable Update Button | client-side-condition.javascript-expression | Checks whether the proposed workflow variable value differs from its current value | APEX JavaScript API | f101/readable/application/pages/p00019.yaml:2047 | [f101-L87](#f101-L87) |
| f101-L88 | p21 / region My Tasks - Report | source.sql-query | Checks or retrieves My Tasks - Report via apex_approval.get_tasks | APEX approvals API, TABLE() pipelined function | f101/readable/application/pages/p00021.yaml:932 | [f101-L88](#f101-L88) |
| f101-L89 | p21 / region:My Tasks - Report / region.action Claim | server-side-condition.pl/sql-expression | Determines whether Claim applies using STATE_CODE | bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1083 | [f101-L89](#f101-L89) |
| f101-L90 | p21 / region:My Tasks - Report / region.action Approve | server-side-condition.pl/sql-expression | Determines whether Approve applies using TASK_TYPE | bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1111 | [f101-L90](#f101-L90) |
| f101-L91 | p21 / region:My Tasks - Report / region.action Reject | server-side-condition.pl/sql-expression | Determines whether Reject applies using TASK_TYPE | bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1139 | [f101-L91](#f101-L91) |
| f101-L92 | p21 / dynamic-action:Show Success Message / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success text supplied by the triggering event | APEX JavaScript API | f101/readable/application/pages/p00021.yaml:1315 | [f101-L92](#f101-L92) |
| f101-L93 | p21 / dynamic-action:Claim / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Claim | none | f101/readable/application/pages/p00021.yaml:1350 | [f101-L93](#f101-L93) |
| f101-L94 | p21 / dynamic-action:Claim / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Claims the human task via apex_approval.claim_task | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1373 | [f101-L94](#f101-L94) |
| f101-L95 | p21 / dynamic-action:Claim / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task claimed” | APEX JavaScript API | f101/readable/application/pages/p00021.yaml:1394 | [f101-L95](#f101-L95) |
| f101-L96 | p21 / dynamic-action:Approve / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Approve | none | f101/readable/application/pages/p00021.yaml:1459 | [f101-L96](#f101-L96) |
| f101-L97 | p21 / dynamic-action:Approve / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Approves the human task via apex_approval.approve_task | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1482 | [f101-L97](#f101-L97) |
| f101-L98 | p21 / dynamic-action:Approve / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task approved” | APEX JavaScript API | f101/readable/application/pages/p00021.yaml:1503 | [f101-L98](#f101-L98) |
| f101-L99 | p21 / dynamic-action:Reject / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Reject | none | f101/readable/application/pages/p00021.yaml:1568 | [f101-L99](#f101-L99) |
| f101-L100 | p21 / dynamic-action:Reject / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Rejects the human task via apex_approval.reject_task | APEX approvals API, bind variables (:ITEM) | f101/readable/application/pages/p00021.yaml:1591 | [f101-L100](#f101-L100) |
| f101-L101 | p21 / dynamic-action:Reject / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task rejected” | APEX JavaScript API | f101/readable/application/pages/p00021.yaml:1612 | [f101-L101](#f101-L101) |
| f101-L102 | p9999 / item P9999_REMEMBER | server-side-condition.pl/sql-expression | Determines whether P9999_REMEMBER applies | APEX authentication API | f101/readable/application/pages/p09999.yaml:244 | [f101-L102](#f101-L102) |
| f101-L103 | p9999 / process:Set Username Cookie / process.parameter p_username | value.pl/sql-expression | Lowercases the username before it is stored in the login cookie | bind variables (:ITEM) | f101/readable/application/pages/p09999.yaml:388 | [f101-L103](#f101-L103) |
| f101-L104 | p9999 / process Get Username Cookie | source.pl/sql-code | Restores the remembered username and sets the remember-me flag | APEX authentication API, bind variables (:ITEM) | f101/readable/application/pages/p09999.yaml:420 | [f101-L104](#f101-L104) |
| f101-L105 | lov MANAGERS | source.sql-query | Supplies display/return options for MANAGERS | none | f101/readable/application/shared_components/lovs.yaml:13 | [f101-L105](#f101-L105) |
| f101-L106 | lov LOCATIONS | source.sql-query | Supplies display/return options for LOCATIONS | NVL/NVL2 | f101/readable/application/shared_components/lovs.yaml:38 | [f101-L106](#f101-L106) |
| f101-L107 | lov EMPLOYEES | source.sql-query | Supplies display/return options for EMPLOYEES | none | f101/readable/application/shared_components/lovs.yaml:86 | [f101-L107](#f101-L107) |
| f101-L108 | lov UNIFIED_TASK_LIST.LOV.PRIORITY | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.PRIORITY | APEX approvals API, TABLE() pipelined function | f101/readable/application/shared_components/lovs.yaml:151 | [f101-L108](#f101-L108) |
| f101-L109 | lov WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | source.sql-query | Supplies display/return options for WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | APEX workflow API, TABLE() pipelined function | f101/readable/application/shared_components/lovs.yaml:173 | [f101-L109](#f101-L109) |
| f101-L110 | lov UNIFIED_TASK_LIST.LOV.TYPE | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.TYPE | APEX approvals API, TABLE() pipelined function | f101/readable/application/shared_components/lovs.yaml:296 | [f101-L110](#f101-L110) |
| f101-L111 | lov UNIFIED_TASK_LIST.LOV.STATE | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.STATE | APEX approvals API, TABLE() pipelined function | f101/readable/application/shared_components/lovs.yaml:318 | [f101-L111](#f101-L111) |
| f101-L112 | workflow.version:Version 1.4 / workflow.version.activity Request Submitted | source.pl/sql-code | Sets the request status to Submitted for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:85 | [f101-L112](#f101-L112) |
| f101-L113 | workflow.version:Version 1.4 / workflow.version.activity More than 1 day ? | condition.sql-query | Determines whether More than 1 day ? applies using request_id | TRUNC(date), bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:121 | [f101-L113](#f101-L113) |
| f101-L114 | workflow.version:Version 1.4 / workflow.version.activity Request Under Review | source.pl/sql-code | Sets the request status to Under Review for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:172 | [f101-L114](#f101-L114) |
| f101-L115 | workflow.version:Version 1.4 / workflow.version.activity Manual Approval | additional-data.sql-query | Fetches Manual Approval data from EMPLOYEES, REQUESTS using REQUEST_ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:211 | [f101-L115](#f101-L115) |
| f101-L116 | workflow.version:Version 1.4 / workflow.version.activity Request Approved | source.pl/sql-code | Sets the request status to Approved for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:337 | [f101-L116](#f101-L116) |
| f101-L117 | workflow.version:Version 1.4 / workflow.version.activity Request Rejected | source.pl/sql-code | Sets the request status to Rejected for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:371 | [f101-L117](#f101-L117) |
| f101-L118 | workflow.version:Version 1.3 / workflow.version.activity Request Submitted | source.pl/sql-code | Sets the request status to Submitted for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:494 | [f101-L118](#f101-L118) |
| f101-L119 | workflow.version:Version 1.3 / workflow.version.activity More than 1 day ? | condition.sql-query | Determines whether More than 1 day ? applies using request_id | TRUNC(date), bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:530 | [f101-L119](#f101-L119) |
| f101-L120 | workflow.version:Version 1.3 / workflow.version.activity Request Under Review | source.pl/sql-code | Sets the request status to Under Review for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:581 | [f101-L120](#f101-L120) |
| f101-L121 | workflow.version:Version 1.3 / workflow.version.activity Manual Approval | additional-data.sql-query | Fetches Manual Approval data from EMPLOYEES, REQUESTS using REQUEST_ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:620 | [f101-L121](#f101-L121) |
| f101-L122 | workflow.version:Version 1.3 / workflow.version.activity Request Approved | source.pl/sql-code | Sets the request status to Approved for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:746 | [f101-L122](#f101-L122) |
| f101-L123 | workflow.version:Version 1.3 / workflow.version.activity Request Rejected | source.pl/sql-code | Sets the request status to Rejected for the bound request ID | bind variables (:ITEM) | f101/readable/application/shared_components/workflows.yaml:780 | [f101-L123](#f101-L123) |
| f102-L124 | p1 / region:Employees Distribution by Department / region.series Employee Distribution | source.sql-query | Fetches Employee Distribution chart series from EMPLOYEES, DEPARTMENTS | none | f102/readable/application/pages/p00001.yaml:128 | [f102-L124](#f102-L124) |
| f102-L125 | p1 / region:Salary Growth Over the Years by Department / region.series Shipping | source.sql-query | Fetches Shipping chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f102/readable/application/pages/p00001.yaml:239 | same as f101-L2 |
| f102-L126 | p1 / region:Salary Growth Over the Years by Department / region.series Sales | source.sql-query | Fetches Sales chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f102/readable/application/pages/p00001.yaml:317 | same as f101-L3 |
| f102-L127 | p1 / region:Salary Growth Over the Years by Department / region.series IT | source.sql-query | Fetches IT chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f102/readable/application/pages/p00001.yaml:395 | same as f101-L4 |
| f102-L128 | p1 / region:Salary Growth Over the Years by Department / region.series Purchasing | source.sql-query | Fetches Purchasing chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f102/readable/application/pages/p00001.yaml:473 | same as f101-L5 |
| f102-L129 | p1 / region:Salary Growth Over the Years by Department / region.series Finance | source.sql-query | Fetches Finance chart series from EMPLOYEES, DEPARTMENTS | SYSDATE, hierarchical query (CONNECT BY), NVL/NVL2, MONTHS_BETWEEN/ADD_MONTHS, TRUNC(date), TO_CHAR | f102/readable/application/pages/p00001.yaml:551 | same as f101-L6 |
| f102-L130 | p1 / region:Employees Distribution by Job Title / region.series Employee Distribution | source.sql-query | Fetches Employee Distribution chart series from EMPLOYEES, JOBS | none | f102/readable/application/pages/p00001.yaml:755 | [f102-L130](#f102-L130) |
| f102-L131 | p1 / region KPI Cards | source.sql-query | Fetches KPI Cards data from EMPLOYEES | SYSDATE, TO_CHAR | f102/readable/application/pages/p00001.yaml:785 | same as f101-L8 |
| f102-L132 | p1 / region:Salary Distribution by Department / region.series Salary Distribution | source.sql-query | Fetches Salary Distribution chart series from EMPLOYEES, DEPARTMENTS | MEDIAN | f102/readable/application/pages/p00001.yaml:978 | same as f101-L9 |
| f102-L133 | p1 / region:Employees by Hire Date / region.series Employee | source.sql-query | Fetches Employee chart series from EMPLOYEES | none | f102/readable/application/pages/p00001.yaml:1142 | same as f101-L10 |
| f102-L134 | p2 / region Employees | source.sql-query | Fetches Employees data from EMPLOYEES | none | f102/readable/application/pages/p00002.yaml:49 | same as f101-L11 |
| f102-L135 | p4 / region Hierarchy | source.sql-query | Fetches Hierarchy data from EMP_HIERARCHY_VIEW | USER, hierarchical query (CONNECT BY) | f102/readable/application/pages/p00004.yaml:92 | same as f101-L12 |
| f102-L136 | p5 / region Job History | source.sql-query | Fetches Job History data from DEPARTMENTS, JOBS, JOB_HISTORY using p5_employee_id | MONTHS_BETWEEN/ADD_MONTHS, bind variables (:ITEM) | f102/readable/application/pages/p00005.yaml:615 | same as f101-L13 |
| f102-L137 | p5 / region Department | source.sql-query | Fetches Department data from EMPLOYEES, DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS using P5_EMPLOYEE_ID | bind variables (:ITEM) | f102/readable/application/pages/p00005.yaml:884 | same as f101-L14 |
| f102-L138 | p5 / region Hierarchy | source.sql-query | Fetches Hierarchy data from EMPLOYEES, JOBS using P5_EMPLOYEE_ID | USER, hierarchical query (CONNECT BY), bind variables (:ITEM) | f102/readable/application/pages/p00005.yaml:1276 | same as f101-L15 |
| f102-L139 | p5 / process Select First and Last Name | source.pl/sql-code | Evaluates Select First and Last Name using P5_FIRST_NAME, P5_LAST_NAME, P5_EMPLOYEE_ID | bind variables (:ITEM) | f102/readable/application/pages/p00005.yaml:1529 | same as f101-L16 |
| f102-L140 | p6 / region Search Results | source.sql-query | Fetches Search Results data from DEPARTMENTS, LOCATIONS, COUNTRIES, REGIONS | NVL/NVL2 | f102/readable/application/pages/p00006.yaml:92 | same as f101-L17 |
| f102-L141 | p7 / region Subject | source.pl/sql-function-body-returning-a-clob | Checks or retrieves Subject via apex_approval.get_tasks | APEX approvals API, CLOB, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:51 | same as f101-L18 |
| f102-L142 | p7 / region Overview | source.sql-query | Checks or retrieves Overview via apex_approval.get_tasks | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:127 | same as f101-L19 |
| f102-L143 | p7 / region Details | source.sql-query | Fetches Details data from APEX_TASK_PARAMETERS using P7_TASK_ID | bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:450 | same as f101-L20 |
| f102-L144 | p7 / region Delegate | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_delegate for Delegate | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:674 | same as f101-L21 |
| f102-L145 | p7 / region Priority | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_priority for Priority | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:726 | same as f101-L22 |
| f102-L146 | p7 / region Due | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_due_date for Due | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:778 | same as f101-L23 |
| f102-L147 | p7 / region Request Information | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_request_info for Request Information | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:830 | same as f101-L24 |
| f102-L148 | p7 / region Submit Information | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_submit_info for Submit Information | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:882 | same as f101-L25 |
| f102-L149 | p7 / region Invite Participant | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_add_owner for Invite Participant | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:934 | same as f101-L26 |
| f102-L150 | p7 / region Remove Participant | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_remove_owner for Remove Participant | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:986 | same as f101-L27 |
| f102-L151 | p7 / region Cancel Task | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_cancel for Cancel Task | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:1043 | same as f101-L28 |
| f102-L152 | p7 / region Edit Parameters | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_params for Edit Parameters | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:1095 | same as f101-L29 |
| f102-L153 | p7 / region Comments | source.sql-query | Fetches Comments data from APEX_TASKS, APEX_TASK_COMMENTS using P7_TASK_ID, P7_ALL_COMMENTS | apex_string, hierarchical query (CONNECT BY), NVL/NVL2, ORA_HASH, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:1117 | same as f101-L30 |
| f102-L154 | p7 / region History | source.sql-query | Checks or retrieves History via apex_approval.get_task_history | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:1659 | same as f101-L31 |
| f102-L155 | p7 / item P7_NEW_OWNER | list-of-values.sql-query | Checks or retrieves P7_NEW_OWNER via apex_approval.get_task_delegates | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2022 | same as f101-L32 |
| f102-L156 | p7 / item P7_NEW_PRIORITY | source.sql-query | Fetches P7_NEW_PRIORITY data from APEX_TASKS using P7_TASK_ID | bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2092 | same as f101-L33 |
| f102-L157 | p7 / item P7_NEW_DUE_DATE | source.sql-query | Fetches P7_NEW_DUE_DATE data from APEX_TASKS using MI, P7_TASK_ID | bind variables (:ITEM), TO_CHAR | f102/readable/application/pages/p00007.yaml:2156 | same as f101-L34 |
| f102-L158 | p7 / item P7_POTENTIAL_OWNER | list-of-values.sql-query | Checks or retrieves P7_POTENTIAL_OWNER via apex_approval.get_task_delegates | APEX approvals API, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2385 | same as f101-L35 |
| f102-L159 | p7 / item P7_PARAMETER | list-of-values.sql-query | Supplies display/return options for P7_PARAMETER | bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2449 | same as f101-L36 |
| f102-L160 | p7 / item P7_ALL_COMMENTS | server-side-condition.sql-query | Determines whether P7_ALL_COMMENTS applies using P7_TASK_ID | bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2581 | same as f101-L37 |
| f102-L161 | p7 / item P7_ALL_HISTORY | server-side-condition.sql-query | Determines whether P7_ALL_HISTORY applies using P7_TASK_ID | bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2702 | same as f101-L38 |
| f102-L162 | p7 / button RELEASE | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_release for RELEASE | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2750 | same as f101-L39 |
| f102-L163 | p7 / button OPEN_DELEGATE_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_delegate for OPEN_DELEGATE_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2789 | same as f101-L40 |
| f102-L164 | p7 / button OPEN_PRIORITY_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_priority for OPEN_PRIORITY_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2828 | same as f101-L41 |
| f102-L165 | p7 / button OPEN_DUE_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_due_date for OPEN_DUE_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2867 | same as f101-L42 |
| f102-L166 | p7 / button OPEN_REQUEST_INFORMATION_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_request_info for OPEN_REQUEST_INFORMATION_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2906 | same as f101-L43 |
| f102-L167 | p7 / button OPEN_SUBMIT_INFORMATION_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_submit_info for OPEN_SUBMIT_INFORMATION_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2945 | same as f101-L44 |
| f102-L168 | p7 / button OPEN_INVITE_PARTICIPANT_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_add_owner for OPEN_INVITE_PARTICIPANT_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:2984 | same as f101-L45 |
| f102-L169 | p7 / button OPEN_REMOVE_PARTICIPANT_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_remove_owner for OPEN_REMOVE_PARTICIPANT_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3023 | same as f101-L46 |
| f102-L170 | p7 / button OPEN_CANCEL_TASK_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_cancel for OPEN_CANCEL_TASK_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3062 | same as f101-L47 |
| f102-L171 | p7 / button RENEW | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_renew for RENEW | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3103 | same as f101-L48 |
| f102-L172 | p7 / button OPEN_EDIT_PARAMETERS_DIALOG | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_set_params for OPEN_EDIT_PARAMETERS_DIALOG | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3143 | same as f101-L49 |
| f102-L173 | p7 / button CLAIM | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_claim for CLAIM | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3486 | same as f101-L50 |
| f102-L174 | p7 / button REJECT | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_reject for REJECT | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3526 | same as f101-L51 |
| f102-L175 | p7 / button APPROVE | server-side-condition.pl/sql-expression | Checks whether APEX allows c_task_op_approve for APPROVE | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3565 | same as f101-L52 |
| f102-L176 | p7 / process Set Success Message | source.pl/sql-code | Copies the APEX success message into P7_SUCCESS_MESSAGE for the dialog | apex_application globals, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:4471 | same as f101-L53 |
| f102-L177 | p7 / dynamic-action:Add Comment / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Adds a comment to the human task via apex_approval.add_task_comment | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00007.yaml:3941 | same as f101-L54 |
| f102-L178 | p8 / region Current Employees | source.sql-query | Fetches Current Employees data from EMPLOYEES | none | f102/readable/application/pages/p00008.yaml:89 | same as f101-L55 |
| f102-L179 | p8 / region Past Employees | source.sql-query | Fetches Past Employees data from EMPLOYEES, JOB_HISTORY | none | f102/readable/application/pages/p00008.yaml:1117 | same as f101-L56 |
| f102-L180 | p11 / region Locations | source.sql-query | Fetches Locations data from DEPARTMENTS, LOCATIONS | NVL/NVL2 | f102/readable/application/pages/p00011.yaml:92 | same as f101-L62 |
| f102-L181 | p15 / region Requests | source.sql-query | Fetches Requests data from EMPLOYEES, REQUESTS | none | f102/readable/application/pages/p00015.yaml:49 | [f102-L181](#f102-L181) |
| f102-L182 | p16 / button UPDATE-BEFORE-SUBMIT | server-side-condition.pl/sql-expression | Determines whether UPDATE-BEFORE-SUBMIT applies using P16_REQUEST_ID, P16_STATUS | bind variables (:ITEM) | f102/readable/application/pages/p00016.yaml:630 | same as f101-L63 |
| f102-L183 | p16 / button INSERT-BEFORE-SUBMIT | server-side-condition.pl/sql-expression | Determines whether INSERT-BEFORE-SUBMIT applies using P16_REQUEST_ID | bind variables (:ITEM) | f102/readable/application/pages/p00016.yaml:664 | same as f101-L64 |
| f102-L184 | p16 / button UPDATE | server-side-condition.pl/sql-expression | Determines whether UPDATE applies using P16_REQUEST_ID, P16_STATUS | bind variables (:ITEM) | f102/readable/application/pages/p00016.yaml:761 | same as f101-L65 |
| f102-L185 | p16 / button INSERT | server-side-condition.pl/sql-expression | Determines whether INSERT applies using P16_REQUEST_ID | bind variables (:ITEM) | f102/readable/application/pages/p00016.yaml:795 | same as f101-L66 |
| f102-L186 | p16 / process Request Workflow | server-side-condition.pl/sql-expression | Determines whether Request Workflow applies using REQUEST | bind variables (:ITEM) | f102/readable/application/pages/p00016.yaml:901 | same as f101-L67 |
| f102-L187 | p16 / process:Request Workflow / process.parameter Request Subject | value.sql-query | Computes the Request Subject value from the query | bind variables (:ITEM), TO_CHAR | f102/readable/application/pages/p00016.yaml:914 | same as f101-L68 |
| f102-L188 | p17 / region Calendar | source.sql-query | Fetches Calendar data from EMPLOYEES, REQUESTS | TRUNC(date) | f102/readable/application/pages/p00017.yaml:92 | same as f101-L69 |
| f102-L189 | p18 / region My Workflows  - Report | source.sql-query | Checks or retrieves My Workflows  - Report via apex_workflow.get_workflows | APEX workflow API, TABLE() pipelined function | f102/readable/application/pages/p00018.yaml:595 | same as f101-L70 |
| f102-L190 | p19 / region Subject | source.sql-query | Checks or retrieves Subject via apex_workflow.get_workflows | APEX workflow API, TABLE() pipelined function, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:52 | same as f101-L71 |
| f102-L191 | p19 / region Activities | source.sql-query | Fetches Activities data from APEX_WORKFLOW_ACTIVITIES using P19_WORKFLOW_ID | bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:218 | same as f101-L72 |
| f102-L192 | p19 / region Activity Audit | source.sql-query | Fetches Activity Audit data from APEX_WORKFLOW_AUDIT using P19_WORKFLOW_ID, P19_ACTIVITY_ID | bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:549 | same as f101-L73 |
| f102-L193 | p19 / region Variables | source.sql-query | Fetches Variables data from APEX_WORKFLOW_VARIABLES using P19_WORKFLOW_ID | bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:695 | same as f101-L74 |
| f102-L194 | p19 / region:Variables / region.action Edit | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for Edit | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:841 | same as f101-L75 |
| f102-L195 | p19 / region Parameters | source.sql-query | Fetches Parameters data from APEX_WORKFLOW_VARIABLES using P19_WORKFLOW_ID | bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:896 | same as f101-L76 |
| f102-L196 | p19 / region History | source.sql-query | Fetches History data from APEX_WORKFLOW_AUDIT using P19_WORKFLOW_ID | bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:1008 | same as f101-L77 |
| f102-L197 | p19 / button SUSPEND | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for SUSPEND | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:1596 | same as f101-L78 |
| f102-L198 | p19 / button RESUME | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for RESUME | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:1634 | same as f101-L79 |
| f102-L199 | p19 / button TERMINATE | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for TERMINATE | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:1672 | same as f101-L80 |
| f102-L200 | p19 / button RETRY | server-side-condition.pl/sql-expression | Checks whether APEX allows the configured operation for RETRY | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:1710 | same as f101-L81 |
| f102-L201 | p19 / process Update Variable | source.pl/sql-code | Updates the selected workflow variable via apex_workflow.update_variables | APEX workflow API, bind variables (:ITEM) | f102/readable/application/pages/p00019.yaml:2091 | same as f101-L82 |
| f102-L202 | p19 / dynamic-action:Activity Audit / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Activity Audit | APEX JavaScript API | f102/readable/application/pages/p00019.yaml:1754 | same as f101-L83 |
| f102-L203 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Edit Variable | APEX JavaScript API | f102/readable/application/pages/p00019.yaml:1870 | same as f101-L84 |
| f102-L204 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-label for Edit Variable | APEX JavaScript API | f102/readable/application/pages/p00019.yaml:1893 | same as f101-L85 |
| f102-L205 | p19 / dynamic-action:Edit Variable / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-value for Edit Variable | APEX JavaScript API | f102/readable/application/pages/p00019.yaml:1916 | same as f101-L86 |
| f102-L206 | p19 / dynamic-action Disable/Enable Update Button | client-side-condition.javascript-expression | Checks whether the proposed workflow variable value differs from its current value | APEX JavaScript API | f102/readable/application/pages/p00019.yaml:2047 | same as f101-L87 |
| f102-L207 | p21 / region My Tasks - Report | source.sql-query | Checks or retrieves My Tasks - Report via apex_approval.get_tasks | APEX approvals API, TABLE() pipelined function | f102/readable/application/pages/p00021.yaml:932 | same as f101-L88 |
| f102-L208 | p21 / region:My Tasks - Report / region.action Claim | server-side-condition.pl/sql-expression | Determines whether Claim applies using STATE_CODE | bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1083 | same as f101-L89 |
| f102-L209 | p21 / region:My Tasks - Report / region.action Approve | server-side-condition.pl/sql-expression | Determines whether Approve applies using TASK_TYPE | bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1111 | same as f101-L90 |
| f102-L210 | p21 / region:My Tasks - Report / region.action Reject | server-side-condition.pl/sql-expression | Determines whether Reject applies using TASK_TYPE | bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1139 | same as f101-L91 |
| f102-L211 | p21 / dynamic-action:Show Success Message / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success text supplied by the triggering event | APEX JavaScript API | f102/readable/application/pages/p00021.yaml:1315 | same as f101-L92 |
| f102-L212 | p21 / dynamic-action:Claim / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Claim | none | f102/readable/application/pages/p00021.yaml:1350 | same as f101-L93 |
| f102-L213 | p21 / dynamic-action:Claim / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Claims the human task via apex_approval.claim_task | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1373 | same as f101-L94 |
| f102-L214 | p21 / dynamic-action:Claim / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task claimed” | APEX JavaScript API | f102/readable/application/pages/p00021.yaml:1394 | same as f101-L95 |
| f102-L215 | p21 / dynamic-action:Approve / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Approve | none | f102/readable/application/pages/p00021.yaml:1459 | same as f101-L96 |
| f102-L216 | p21 / dynamic-action:Approve / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Approves the human task via apex_approval.approve_task | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1482 | same as f101-L97 |
| f102-L217 | p21 / dynamic-action:Approve / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task approved” | APEX JavaScript API | f102/readable/application/pages/p00021.yaml:1503 | same as f101-L98 |
| f102-L218 | p21 / dynamic-action:Reject / dynamic-action.action Set Value | settings.javascript-expression | Reads the triggering element's data-id for Reject | none | f102/readable/application/pages/p00021.yaml:1568 | same as f101-L99 |
| f102-L219 | p21 / dynamic-action:Reject / dynamic-action.action Execute Server-side Code | settings.pl/sql-code | Rejects the human task via apex_approval.reject_task | APEX approvals API, bind variables (:ITEM) | f102/readable/application/pages/p00021.yaml:1591 | same as f101-L100 |
| f102-L220 | p21 / dynamic-action:Reject / dynamic-action.action Execute JavaScript Code | settings.code | Displays the success message “Task rejected” | APEX JavaScript API | f102/readable/application/pages/p00021.yaml:1612 | same as f101-L101 |
| f102-L221 | p9999 / item P9999_REMEMBER | server-side-condition.pl/sql-expression | Determines whether P9999_REMEMBER applies | APEX authentication API | f102/readable/application/pages/p09999.yaml:244 | same as f101-L102 |
| f102-L222 | p9999 / process:Set Username Cookie / process.parameter p_username | value.pl/sql-expression | Lowercases the username before it is stored in the login cookie | bind variables (:ITEM) | f102/readable/application/pages/p09999.yaml:388 | same as f101-L103 |
| f102-L223 | p9999 / process Get Username Cookie | source.pl/sql-code | Restores the remembered username and sets the remember-me flag | APEX authentication API, bind variables (:ITEM) | f102/readable/application/pages/p09999.yaml:420 | same as f101-L104 |
| f102-L224 | lov MANAGERS | source.sql-query | Supplies display/return options for MANAGERS | none | f102/readable/application/shared_components/lovs.yaml:13 | same as f101-L105 |
| f102-L225 | lov LOCATIONS | source.sql-query | Supplies display/return options for LOCATIONS | NVL/NVL2 | f102/readable/application/shared_components/lovs.yaml:38 | same as f101-L106 |
| f102-L226 | lov EMPLOYEES | source.sql-query | Supplies display/return options for EMPLOYEES | none | f102/readable/application/shared_components/lovs.yaml:86 | [f102-L226](#f102-L226) |
| f102-L227 | lov UNIFIED_TASK_LIST.LOV.PRIORITY | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.PRIORITY | APEX approvals API, TABLE() pipelined function | f102/readable/application/shared_components/lovs.yaml:151 | same as f101-L108 |
| f102-L228 | lov WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | source.sql-query | Supplies display/return options for WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | APEX workflow API, TABLE() pipelined function | f102/readable/application/shared_components/lovs.yaml:173 | same as f101-L109 |
| f102-L229 | lov UNIFIED_TASK_LIST.LOV.TYPE | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.TYPE | APEX approvals API, TABLE() pipelined function | f102/readable/application/shared_components/lovs.yaml:296 | same as f101-L110 |
| f102-L230 | lov UNIFIED_TASK_LIST.LOV.STATE | source.sql-query | Supplies display/return options for UNIFIED_TASK_LIST.LOV.STATE | APEX approvals API, TABLE() pipelined function | f102/readable/application/shared_components/lovs.yaml:318 | same as f101-L111 |
| f102-L231 | workflow.version:Version 1.2 / workflow.version.activity Request Submitted | source.pl/sql-code | Sets the request status to Submitted for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:85 | [f102-L231](#f102-L231) |
| f102-L232 | workflow.version:Version 1.2 / workflow.version.activity More than 1 day ? | condition.sql-query | Determines whether More than 1 day ? applies using request_id | TRUNC(date), bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:121 | [f102-L232](#f102-L232) |
| f102-L233 | workflow.version:Version 1.2 / workflow.version.activity Request Under Review | source.pl/sql-code | Sets the request status to Under Review for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:172 | [f102-L233](#f102-L233) |
| f102-L234 | workflow.version:Version 1.2 / workflow.version.activity Manual Approval | additional-data.sql-query | Fetches Manual Approval data from EMPLOYEES, REQUESTS using REQUEST_ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:211 | [f102-L234](#f102-L234) |
| f102-L235 | workflow.version:Version 1.2 / workflow.version.activity Request Approved | source.pl/sql-code | Sets the request status to Approved for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:337 | [f102-L235](#f102-L235) |
| f102-L236 | workflow.version:Version 1.2 / workflow.version.activity Request Rejected | source.pl/sql-code | Sets the request status to Rejected for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:371 | [f102-L236](#f102-L236) |
| f102-L237 | workflow.version:Version 1.1 / workflow.version.activity Request Submitted | source.pl/sql-code | Sets the request status to Submitted for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:494 | [f102-L237](#f102-L237) |
| f102-L238 | workflow.version:Version 1.1 / workflow.version.activity More than 1 day ? | condition.sql-query | Determines whether More than 1 day ? applies using request_id | TRUNC(date), bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:530 | [f102-L238](#f102-L238) |
| f102-L239 | workflow.version:Version 1.1 / workflow.version.activity Request Under Review | source.pl/sql-code | Sets the request status to Under Review for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:580 | [f102-L239](#f102-L239) |
| f102-L240 | workflow.version:Version 1.1 / workflow.version.activity Manual Approval | additional-data.sql-query | Fetches Manual Approval data from EMPLOYEES, REQUESTS using REQUEST_ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:619 | [f102-L240](#f102-L240) |
| f102-L241 | workflow.version:Version 1.1 / workflow.version.activity Request Approved | source.pl/sql-code | Sets the request status to Approved for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:745 | [f102-L241](#f102-L241) |
| f102-L242 | workflow.version:Version 1.1 / workflow.version.activity Request Rejected | source.pl/sql-code | Sets the request status to Rejected for the bound request ID | bind variables (:ITEM) | f102/readable/application/shared_components/workflows.yaml:779 | [f102-L242](#f102-L242) |

#### f101-L1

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

#### f101-L2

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

#### f101-L3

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

#### f101-L4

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

#### f101-L5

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

#### f101-L6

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

#### f101-L7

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

#### f101-L8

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

#### f101-L9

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

#### f101-L10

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

#### f101-L11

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

#### f101-L12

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

#### f101-L13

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

#### f101-L14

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

#### f101-L15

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

#### f101-L16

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

#### f101-L17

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

#### f101-L18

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

#### f101-L19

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

#### f101-L20

```sql
select param_label,
       param_value
  from apex_task_parameters
 where task_id = :P7_TASK_ID
   and is_visible = 'Y';
```

#### f101-L21

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_delegate )
```

#### f101-L22

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_priority )
```

#### f101-L23

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_due_date )
```

#### f101-L24

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_request_info )
```

#### f101-L25

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_submit_info )
```

#### f101-L26

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_add_owner )
```

#### f101-L27

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_remove_owner )
```

#### f101-L28

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_cancel )
```

#### f101-L29

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_params )
```

#### f101-L30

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

#### f101-L31

```sql
select event_type,
       event_timestamp,
       event_creator,
       display_msg
  from table ( apex_approval.get_task_history (
                   p_task_id     => :P7_TASK_ID,
                   p_include_all => :P7_ALL_HISTORY ) )
```

#### f101-L32

```sql
select disp,
       val
  from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
```

#### f101-L33

```sql
select priority
  from apex_tasks
 where task_id = :P7_TASK_ID
```

#### f101-L34

```sql
select to_char(due_on, 'YYYY-MM-DD HH24:MI')
  from apex_tasks
 where task_id = :P7_TASK_ID
```

#### f101-L35

```sql
select disp,
       val
  from table ( apex_approval.get_task_delegates ( p_task_id => :P7_TASK_ID ) )
```

#### f101-L36

```sql
select param_label,
       param_static_id
  from apex_task_parameters
 where task_id = :P7_TASK_ID
   and is_updatable = 'Y'
```

#### f101-L37

```sql
select task_id
  from apex_tasks
 where task_id = :P7_TASK_ID
   and previous_task_id is not null
```

#### f101-L38

```sql
select task_id
  from apex_tasks
 where task_id = :P7_TASK_ID
   and previous_task_id is not null
```

#### f101-L39

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_release )
```

#### f101-L40

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_delegate )
```

#### f101-L41

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_priority )
```

#### f101-L42

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_due_date )
```

#### f101-L43

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_request_info )
```

#### f101-L44

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_submit_info )
```

#### f101-L45

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_add_owner )
```

#### f101-L46

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_remove_owner )
```

#### f101-L47

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_cancel )
```

#### f101-L48

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_renew )
```

#### f101-L49

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_set_params )
```

#### f101-L50

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_claim )
```

#### f101-L51

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_reject )
```

#### f101-L52

```sql
apex_approval.is_allowed (
    p_task_id   => :P7_TASK_ID,
    p_operation => apex_approval.c_task_op_approve )
```

#### f101-L53

```sql
:P7_SUCCESS_MESSAGE := apex_application.g_print_success_message;
```

#### f101-L54

```sql
apex_approval.add_task_comment(
    p_task_id => :P7_TASK_ID,
    p_text    => :P7_COMMENT_TEXT);
```

#### f101-L55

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

#### f101-L56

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

#### f101-L57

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

#### f101-L58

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

#### f101-L59

```sql
SELECT
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM
    JOBS J
```

#### f101-L60

```sql
SELECT
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM
    JOBS J
```

#### f101-L61

```sql
SELECT
    J.JOB_TITLE AS "Job Title",
    J.MIN_SALARY AS "Min Salary",
    J.MAX_SALARY AS "Max Salary"
FROM
    JOBS J
```

#### f101-L62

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

#### f101-L63

```sql
:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
```

#### f101-L64

```sql
:P16_REQUEST_ID IS NULL
```

#### f101-L65

```sql
:P16_REQUEST_ID IS NOT NULL AND :P16_STATUS = 'Draft'
```

#### f101-L66

```sql
:P16_REQUEST_ID IS NULL
```

#### f101-L67

```sql
:REQUEST IN ('INSERT-BEFORE-SUBMIT','UPDATE-BEFORE-SUBMIT')
```

#### f101-L68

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

#### f101-L69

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

#### f101-L70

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

#### f101-L71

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

#### f101-L72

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

#### f101-L73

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

#### f101-L74

```sql
select static_id,
       label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'VARIABLE'
 order by label
```

#### f101-L75

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_update_var )
```

#### f101-L76

```sql
select label,
       display_value
  from apex_workflow_variables
 where workflow_id = :P19_WORKFLOW_ID
   and variable_type = 'PARAMETER'
 order by label
```

#### f101-L77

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

#### f101-L78

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_suspend )
```

#### f101-L79

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_resume )
```

#### f101-L80

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_terminate )
```

#### f101-L81

```sql
apex_workflow.is_allowed (
    p_instance_id => :P19_WORKFLOW_ID,
    p_operation   => apex_workflow.c_workflow$_op_retry )
```

#### f101-L82

```sql
apex_workflow.update_variables (
    p_instance_id    => :P19_WORKFLOW_ID,
    p_changed_params => apex_workflow.t_workflow_parameters (
        1 => apex_workflow.t_workflow_parameter (
                static_id    => :P19_VARIABLE_ID,
                string_value => :P19_NEW_VALUE ) ) );
```

#### f101-L83

```javascript
apex.jQuery(this.triggeringElement).attr("data-id")
```

#### f101-L84

```javascript
apex.jQuery(this.triggeringElement).attr("data-id")
```

#### f101-L85

```javascript
apex.jQuery(this.triggeringElement).attr("data-label")
```

#### f101-L86

```javascript
apex.jQuery(this.triggeringElement).attr("data-value")
```

#### f101-L87

```javascript
apex.items.P19_NEW_VALUE.value != apex.items.P19_CURRENT_VALUE.value
```

#### f101-L88

```sql
SELECT
    *
FROM
    TABLE ( apex_approval.get_tasks(p_context => 'MY_TASKS') )
```

#### f101-L89

```sql
:STATE_CODE = 'UNASSIGNED'
```

#### f101-L90

```sql
:TASK_TYPE = 'APPROVAL'
```

#### f101-L91

```sql
:TASK_TYPE = 'APPROVAL'
```

#### f101-L92

```javascript
if ( this.data.successMessage ) {
    apex.message.showPageSuccess(this.data.successMessage.text);
}
```

#### f101-L93

```javascript
this.triggeringElement.dataset.id
```

#### f101-L94

```sql
apex_approval.claim_task (
    p_task_id   => :P21_TASK_ID );
```

#### f101-L95

```javascript
apex.message.showPageSuccess('Task claimed' );
```

#### f101-L96

```javascript
this.triggeringElement.dataset.id
```

#### f101-L97

```sql
apex_approval.approve_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```

#### f101-L98

```javascript
apex.message.showPageSuccess('Task approved' );
```

#### f101-L99

```javascript
this.triggeringElement.dataset.id
```

#### f101-L100

```sql
apex_approval.reject_task (
    p_task_id   => :P21_TASK_ID,
    p_autoclaim => true );
```

#### f101-L101

```javascript
apex.message.showPageSuccess('Task rejected' );
```

#### f101-L102

```sql
apex_authentication.persistent_cookies_enabled
```

#### f101-L103

```sql
lower( :P9999_USERNAME )
```

#### f101-L104

```sql
:P9999_USERNAME := apex_authentication.get_login_username_cookie;
:P9999_REMEMBER := case when :P9999_USERNAME is not null then 'Y' end;
```

#### f101-L105

```sql
SELECT
    employee_id,
    first_name || ' ' || last_name as first_and_last_name
FROM
    employees
;
```

#### f101-L106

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

#### f101-L107

```sql
SELECT
    employee_id as id,
    first_name || ' ' || last_name as name
FROM
    employees
```

#### f101-L108

```sql
select disp,
       val
  from table ( apex_approval.get_lov_priority )
 order by insert_order
```

#### f101-L109

```sql
select disp,
       val
  from table ( apex_workflow.get_lov_workflow_state )
 order by insert_order
```

#### f101-L110

```sql
select disp,
       val
  from table ( apex_approval.get_lov_type )
 order by insert_order
```

#### f101-L111

```sql
select disp,
       val
  from table ( apex_approval.get_lov_state )
 order by insert_order
```

#### f101-L112

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

#### f101-L113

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

#### f101-L114

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

#### f101-L115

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

#### f101-L116

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

#### f101-L117

```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```

#### f101-L118

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

#### f101-L119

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

#### f101-L120

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

#### f101-L121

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

#### f101-L122

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

#### f101-L123

```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```

#### f102-L124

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

#### f102-L130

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

#### f102-L181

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

#### f102-L226

```sql
SELECT
    employee_id as id,
    employee_id || ' - ' || first_name || ' ' || last_name as name
FROM
    employees
;
```

#### f102-L231

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

#### f102-L232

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

#### f102-L233

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

#### f102-L234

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

#### f102-L235

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

#### f102-L236

```sql
UPDATE requests
   SET status = 'Rejected'
WHERE request_id = :REQUEST_ID;
```

#### f102-L237

```sql
UPDATE requests
   SET status = 'Submitted'
WHERE request_id = :REQUEST_ID;
```

#### f102-L238

```sql
SELECT
    trunc(end_date) - trunc(start_date) as days
FROM
    requests
WHERE
        request_id = :request_id
    AND trunc(end_date) - trunc(start_date) > 1;
```

#### f102-L239

```sql
UPDATE requests
   SET status = 'Under Review'
WHERE request_id = :REQUEST_ID;
```

#### f102-L240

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

#### f102-L241

```sql
UPDATE requests
   SET status = 'Approved'
WHERE request_id = :REQUEST_ID;
```

#### f102-L242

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
| 8 | region Current Employees | EMPLOYEES | read |
| 8 | region Job Titles | JOB_DETAILS_VIEW | read |
| 8 | region Past Employees | EMPLOYEES, JOB_HISTORY | read |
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
  P17[p17 Calendar] -- SELECT --> REQ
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
- **A3** ASSUMPTION. Phase 1 reconstructs `EMPLOYEES`, `DEPARTMENTS`, `JOBS`, `JOB_HISTORY`, `LOCATIONS`, `COUNTRIES` and `REGIONS` from the evidenced columns (§6.2). The forms and joins inform types, required values and proposed keys (`f101/readable/application/pages/p00003.yaml:54,170–778` and `f101/readable/application/pages/p00005.yaml:616–629,885–901`). See A20 for the P3/P22 employee requiredness conflict. Decision requested on the keys, inferred relationships, requiredness and precision in the schema decisions.
- **A4** ASSUMPTION. Phase 1 reconstructs the eight request fields exposed by `f101/readable/application/pages/p00016.yaml:54,170–585`. It proposes a bigint identity, required input fields, date-only leave periods, the form's Draft default, second-resolution timestamps, a creation default and nullable `UPDATED`. Decision requested on lengths, nullability, key generation and audit ownership.
- **A5** The owner authorized rebuilding `JOB_DETAILS_VIEW` from `jobs`, `employees` and `job_history`. Both Job Titles grids use this view, not an inline query (`f101/readable/application/pages/p00008.yaml:629–631`, `f102/readable/application/pages/p00008.yaml:628–630`; install scripts `f101/f101.sql:24210`, `f102/f102.sql:24130`). The export does not define the view's counting or salary expressions. The five PROPOSED rules in `ddl/schema.sql` draw on P8's current employee and job history detail queries (f101 lines 90–101,1118–1129), P9's average salary report (`f101/readable/application/pages/p00009.yaml:287–294`) and configured salary range (lines 451–453). Decision: approve each expression in the Phase 1 PR; the grid is not deferred.
- **A6** `validate_token` (JWT sentry function, `f101/readable/application/shared_components/authentications.yaml:50`) has no source; the JWT scheme is not current. Decision: confirm it is not needed.
- **A7** f101 marks 16 pages `Page Is Public` (including salary display; e.g. `f101/readable/application/pages/p00002.yaml:23`), while f102 requires login except on the login page (e.g. `f102/readable/application/pages/p00002.yaml:23`; §7). Decision: keep anonymous read access or require login.
- **A8** Workflow version: f101 active 1.3 vs development 1.4; f102 active 1.1 with a different duration rule (§7). Source: `f101/readable/application/shared_components/workflows.yaml:41` and `:450`, `f102/readable/application/shared_components/workflows.yaml:41` and `:450`. Decision: which version's rule to port.
- **A9** Task outcome values compared by switch "Approved ?" come from the APEX engine (`APPROVED`/`REJECTED`), not from the export (`f101/readable/application/shared_components/workflows.yaml:282`). Decision: confirm these two outcomes only.
- **A10** Approvers are the user names `HR_DEV`, `HR_ADMIN`, `ALICE` (`f101/readable/application/shared_components/task_definitions.yaml:105`, `:123`, `:141`); no user records are defined. Decision: how approvers are identified in the target (role vs named users) and seed users.
- **A11** `sql/purge_tasks.sql:1` deletes all requests and has no schedule. Decision: port as an admin/dev reset, schedule it, or drop it.
- **A12** Engine behaviour is not in the export: task claim/delegate/cancel, including the effect of cancellation on request status (`f101/readable/application/pages/p00007.yaml:4093`, `:4194`, `:4383`); workflow suspend/resume/terminate/retry (`f101/readable/application/pages/p00019.yaml:2117`, `:2143`, `:2169`, `:2195`). Decision: which actions to port and how to obtain authoritative behavior.
  Phase 2 participant-scope assumption: P21's `MY_TASKS` (`export/f101/readable/application/pages/p00021.yaml:924–936`) includes actual owners, potential owners (including per-task invite/remove overrides), and initiators when information is requested. P7's `SINGLE_TASK` (`export/f101/readable/application/pages/p00007.yaml:37–72`) uses that same participant scope for detail and related resources, with 403 for an authenticated nonparticipant and the separate P7 operation policy for participants. No role alone grants visibility. Confirm the opaque APEX context's exact visibility rules, especially for assigned/completed tasks and business administrators.
  - Phase 2: P7 delegates Request/Submit Information, Invite/Remove Participant, Renew and Update Parameter to APEX (`f101/readable/application/pages/p00007.yaml:2909,2948,2987,3026,3106,3146,4047–4087,4272–4459`). Following the Oracle APEX_APPROVAL API contracts, the owner requests information and the initiator submits it; ADMIN (A2) manages potential owners, and the owner or ADMIN may edit updatable parameters. The port retains the actual owner while awaiting a reply; initiators can read their pending task and comments to answer, and workflow suspension still blocks operations. Named potential owners are from `f101/readable/application/shared_components/task_definitions.yaml:97–150` (A10); invites require an enabled target approver account, and the Remove Participant LOV excludes the actual owner. All exported parameters are read-only (`task_definitions.yaml:54–95`); the port does not make them editable.
  - Renew Task remains pending: Oracle renews an expired or errored task into a new task with a due date. The active task definition has no deadline, and the target does not produce expired/errored tasks or define how a renewed approval would reconnect to the workflow. Reopening a completed/cancelled task would not port Oracle's rule.
- **A13** APEX dictionary views and engine LOVs have no direct PostgreSQL equivalent; e.g. task/priority lookup `f101/readable/application/pages/p00007.yaml:2090–2095`, workflow activity lookup `f101/readable/application/pages/p00019.yaml:218`. Decision: target tables for tasks/history (Phase 1/2 design).
- **A14** p1 charts use `SYSDATE` and hard-coded year windows (`f101/readable/application/pages/p00001.yaml:270`, `:845`); results depend on seed data dates. Decision: seed data source and date shifting.
- **A15** No end-before-start or overlap validation is defined by the export for the request form's date items (`f101/readable/application/pages/p00016.yaml:294`, `:356`). Decision: keep the absence of those validation rules or approve new ones.
- **A16** P16 `DELETE` is guarded by `Must Not Be Public User` and a non-null request ID, not a status check; the exported delete processing does not remove workflow instances (`f101/readable/application/pages/p00016.yaml:702–742`, `:858–878`, `:897–919`). Decision: keep or restrict.
- **A17** ASSUMPTION: use `N` for the port pending owner approval; a request initiator cannot complete their own approval task. The Request Approval task definition specifies `N` in both apps (`f101/readable/application/shared_components/task_definitions.yaml:10`, `f102/readable/application/shared_components/task_definitions.yaml:10`), also exported as `p_initiator_can_complete=>false` in `f101/f101.sql:171` and `f102/f102.sql:171`. Manual Approval sets `Yes` in both workflows (`f101/readable/application/shared_components/workflows.yaml:206,615`, `f102/readable/application/shared_components/workflows.yaml:206,614`). Decision: confirm the effective Oracle behavior and approve the assumption; Phase 1 does not implement it.
- **A18** ASSUMPTION. Phase 1 rebuilds `EMP_HIERARCHY_VIEW` from `employees` and `jobs` with PROPOSED rules for employee and manager IDs, the name expression and job title from `f101/readable/application/pages/p00005.yaml:1291–1302`. P4 supplies the traversal and sibling ordering (`f101/readable/application/pages/p00004.yaml:93–107`; f102 also references the view at `f102/readable/application/pages/p00004.yaml:103`). Decision: approve the proposed view rules.
- **A19** P22 is public, has authenticated grid row-operation guards, and has no separate authorization scheme on the salary-writing save process (`f101/readable/application/pages/p00022.yaml:23`, `:135–138`, `:592–624`, `:839–864`). Decision: confirm the intended Quick Edit write policy and require independently verified enforcement before porting it; the export alone does not prove how the APEX runtime enforces these guards.
- **A20** ASSUMPTION. The f101 P3 Employee Form requires `FIRST_NAME`, `SALARY` and `DEPARTMENT_ID` (`f101/readable/application/pages/p00003.yaml:220,584,764`). P22 Quick Edit makes all three optional, displays a null department option, and allows add/update on `EMPLOYEES` via automatic row DML (`f101/readable/application/pages/p00022.yaml:90–95,126–138,284,618,763–769,839–851`). Decision: keep these columns nullable in PostgreSQL and enforce requiredness in the P3 application port only, pending owner approval.

- **A20** Resolved by the owner (Phase 2 workflow decision, distinct from the Phase 1 employee-requiredness A20 above). The built-in Approve and Reject processes surface `#SQLERRM_TEXT#` (`export/f101/readable/application/pages/p00007.yaml:4113–4163`; same in f102). An illegal request-status transition returns HTTP 409 with the actual error text raised by the workflow guard or database constraint, not a fixed response message. Tests must compare the response message with the underlying raised error. Tag the pass-through `// ASSUMPTION: A20 (owner decision: pass-through like #SQLERRM_TEXT#)` when implemented.
- **A21** ASSUMPTION (owner approved proceeding): no `APEX.PAGE_ITEM_IS_REQUIRED` override or translated required-item text is exported in f101 or f102. Use the documented APEX built-in default `#LABEL# must have some value.` with the exported item label or grid heading. Sources under `export/f101/readable/application/pages/`: P16 Employee, Start Date, End Date and Reason (`p00016.yaml:191,219,255,286,317,348,379,407`; Submit Request validates at 658–671); P3 First Name, Last Name, Email, Hire Date, Job, Salary, Department (`p00003.yaml:191,220,251,280,311,340,431,462,493,521,557,584,736,764`); P13 Department Name (`p00013.yaml:191,220`); P14 City (`p00014.yaml:311,340`); P22 Last Name, Email, Hire Date, Job (`p00022.yaml:339,394,511,555`). The f102 Request Form has the same required flags (`export/f102/readable/application/pages/p00016.yaml:218,285,347,406`). Confirm the runtime default if the deployment uses a translation that the export doesn't contain.

Phase 1 records the inherited working assumptions, their export sources and their
approval questions in [schema decisions](docs/schema-decisions.md).

Phase 2 Round 2: the following are proposed target messages, not Oracle runtime text unless noted. The export identifies the failed operation or condition but does not supply the literal.

- **A22** ASSUMPTION. P7 delegates to the APEX task engine and displays `#SQLERRM_TEXT#` (`export/f101/readable/application/pages/p00007.yaml:4191–4212,4326–4374`; operation conditions at 2909–3146). Keep the existing target diagnostics for an ineligible approver, duplicate or non-removable potential owner, invalid delegate, and disallowed task operation. Decision: approve them or supply the corresponding APEX runtime errors.
- **A23** ASSUMPTION. P7 Update Parameter displays `#SQLERRM_TEXT#` (`export/f101/readable/application/pages/p00007.yaml:4433–4455`); the exported task parameters are read-only (`export/f101/readable/application/shared_components/task_definitions.yaml:54–95`). Keep `Parameter is not updatable: <parameter>` for a missing or non-updatable parameter. Decision: approve that diagnostic or supply the runtime error.
- **A24** ASSUMPTION. P19 workflow actions display `#SQLERRM_TEXT#` (`export/f101/readable/application/pages/p00019.yaml:2081–2212`). Keep `Operation <operation> is not allowed for workflow <id> in state <state>` when the port rejects an action. Decision: approve that diagnostic or supply the runtime error.
- **A25** ASSUMPTION. P16 Request Subject joins to EMPLOYEES (`export/f101/readable/application/pages/p00016.yaml:921–946`) without an exported error for a missing row. If the workflow cannot resolve the employee, keep `Employee <id> of the request does not exist`. Decision: approve that diagnostic or supply the runtime error.
- **A26** ASSUMPTION. P16 exports the status item and Draft default (`export/f101/readable/application/pages/p00016.yaml:436–481`) but no invalid stored status message. Keep `Request <id> has the unknown status '<status>'`. Decision: approve that diagnostic or supply the runtime error.
- **A27** ASSUMPTION. The exported lost-update options are enabled without message overrides: f101 `export/f101/readable/application/pages/p00003.yaml:985`, `p00013.yaml:564`, `p00014.yaml:794`, `p00016.yaml:867`, and `p00022.yaml:849` in the same directory. Keep the assumed APEX runtime default, `Current version of data in database has changed since user initiated update process.`, for both checksum and optimistic-lock conflicts. Decision: confirm the deployed message, including translations.
- **A28** ASSUMPTION. P16 Save Only/Submit Request use conditions (`export/f101/readable/application/pages/p00016.yaml:658–683,753–778`); Request Workflow v1.3 uses duration and outcome switches (`export/f101/readable/application/shared_components/workflows.yaml:519–570,691–735`). None defines text for a missing transition or a refused branch. Pending approval, the transition-table guard raises `No request transition from <from> to <to> on <trigger>.` (use `a new request` if there is no prior status). The duration guard raises `The request must span at most one day.` or `The request must span more than one day.`; the outcome guard raises `The task outcome must be approved.` or `The task outcome must be present and must not be approved.`; an unrecognized configured guard raises `The transition references an unknown workflow guard.`. HTTP 409 passes that error through unchanged (A20). Decision: approve these exact formats or provide the deployed runtime equivalents.
- **A29** ASSUMPTION. HTTP transport diagnostics have no APEX counterpart: keep the existing API wording for pagination/sort, invalid JSON and type/constraint failures, unknown resource identifiers, a missing grid batch update ID, reversed calendar query bounds, and generic server errors. Related export constructs are the P2 report (`export/f101/readable/application/pages/p00002.yaml:41`), P17 Calendar (`export/f101/readable/application/pages/p00017.yaml:84`), and P22 grid save (`export/f101/readable/application/pages/p00022.yaml:839`), not their REST inputs. Decision: confirm these API-only diagnostics; the calendar query check is not a request-form date validation.
- **A30** ASSUMPTION. The f101 Login process (`export/f101/readable/application/pages/p09999.yaml:281–306`) defers to Oracle APEX Accounts without an exported credentials error literal. Keep the assumed default `Invalid Login Credentials`. Decision: confirm the deployed login text.
- **A31** ASSUMPTION. The authentication and authorization schemes (`export/f101/readable/application/shared_components/authentications.yaml:20–37`, `export/f101/readable/application/shared_components/authorizations.yaml:2–36`) do not define the target's HTTP security response text. Keep `Authentication required` for 401 and `Access denied` for 403, with generic internal authentication diagnostics. Decision: approve the API wording.

Phase 3 uses the f101 baseline and records the frontend gaps below.

- **A32** APEX account sessions are configured in `export/f101/readable/application/shared_components/authentications.yaml:20–37`. The REST contract exposes login and profile only. The Angular token stays in memory and a reload or expiry requires sign-in. Decision: whether to add a secure token-renewal mechanism to the API contract.
- **A33** The P16 workflow process is at `export/f101/readable/application/pages/p00016.yaml:897–919` and the P7 authorization checks are in `p00007.yaml:2739,3489,3529,3568` in the same directory. The API provides request editability/history and participant-scoped task operations. Request detail links to those operations when the API returns them. Decision: whether to expose direct request-level capabilities and task links as part of the request response.
- **A34** APEX task and workflow Lists of Values are in `export/f101/readable/application/shared_components/lovs.yaml:140–351`. The REST contract supports state/priority LOVs and date-range and text search parameters. APEX relative date presets and engine-derived task type options need dedicated API metadata to reproduce their export/runtime behavior. Decision: whether to add those options.
- **A35** Angular uses alternate chart, map, calendar and workflow activity renderers for APEX regions P1/P9, P11, P17 and P19 (`export/f101/readable/application/pages/p00001.yaml:41,158`, `p00009.yaml:84`, `p00011.yaml:84`, `p00017.yaml:84,147`, and `p00019.yaml:209` in the same directory). The charts use HTML bars, Locations uses a coordinate plot without the managed map layer, Calendar has month navigation, and Activities uses an ordered list with audit links. Decision: approve these views or select equivalent renderer capabilities.
- **A36** Quick Edit uses staged row forms with one atomic batch save rather than spreadsheet-style inline editing. Source `export/f101/readable/application/pages/p00022.yaml:79–138,839–864`. Decision: approve staged editing or prioritize an inline grid.
- **A37** P7 Remove Participant has a dynamic LOV (`export/f101/readable/application/pages/p00007.yaml:3024,3284,4353`). The contract takes a username but exposes only a delegate LOV. The Angular UI accepts the username and surfaces API validation. Decision: expose the removable participant list via the contract.
- **A38** ASSUMPTION. P3/P13/P14/P16 refer to the APEX runtime `DELETE_MSG` substitution (for example `export/f101/readable/application/pages/p00016.yaml:732`). Forms use Oracle’s documented English default, “Would you like to perform this delete action?” P9999 shows Remember username only when `apex_authentication.persistent_cookies_enabled` (`export/f101/readable/application/pages/p09999.yaml:241–244`). The export does not carry the deployed setting, so Angular defaults `environment.persistentCookiesEnabled` to false. When enabled and the browser permits cookies, the selected option stores only the username in local storage, replacing the APEX cookie/cache processes (`export/f101/readable/application/pages/p09999.yaml:352,410,429`). Decision: confirm the deployment flag, translations, and remember-username storage behavior.
- **A39** ASSUMPTION. Universal Theme 42 (`export/f101/readable/application/shared_components/theme_42/universal_theme.yaml:63–81`) selects the read-only `Redwood Light` style referencing external runtime CSS files (`oraclesans-apex.css`, `Redwood.css`, `Redwood-Theme.css`) that are not bundled in `export/`. The SCSS design tokens in `frontend/src/styles/_variables.scss` (palette hex values, font stack, nav width, spacing unit, and border radius) are derived from Oracle APEX 24.1 Redwood Light runtime defaults. Decision: approve these token values or supply the deployed `Redwood.css`/`Redwood-Theme.css` theme tokens.
- **A40** ASSUMPTION. Editable `Date Picker` and `Number Field` items in f101 (`export/f101/readable/application/pages/p00003.yaml:424–464,550–607`, `p00007.yaml:2110–2159`, `p00014.yaml:488–580`, `p00016.yaml:248–365`, `p00022.yaml:481–680`) specify data types and format masks (`YYYY-MM-DD`, `FML999G999G999G999G990D00`, `FML999G999G999G999G990`) without exported client validation message overrides. Client validators use Oracle APEX's documented English runtime defaults: `<Label> must be numeric.` for invalid numbers and `<Label> does not match format <mask>.` (defaulting to `YYYY-MM-DD`) for invalid dates. The whole-dollar P22 mask applies to the report display only, preserving precision in the numeric edit value. Decision: confirm these validation messages or supply the deployed runtime translations.
- **A41** ASSUMPTION. P16 Request Form (`export/f101/readable/application/pages/p00016.yaml:41`) does not define a Transition History region; the workflow audit is specified in `export/f101/readable/application/shared_components/workflows.yaml:450` and exposed by `GET /api/requests/{id}/history` (`docs/api-contract.md:74`). The request-detail Transition History section title and column headings (`From`, `To`, `Event`, `Actor`, `Changed On`, `Comment`) are proposed target labels matching the API response fields. Decision: confirm or rename these headings.

## 12. Risk tiers (generated)

Tier 1 = static or read-only; Tier 2 = CRUD with validation; Tier 3 = workflow across
transactions, authorization, authentication, file or mail, dynamic SQL, money or schema changes,
and data deletion jobs. The flows below require human sign-off before Phase 2.

<!-- GEN:risk -->
| unit | kind | name | tier | why | source | open questions |
|---|---|---|---|---|---|---|
| P0.page | page | Global Page | Tier 1 | static or read-only | f101/readable/application/pages/p00000.yaml:3, f102/readable/application/pages/p00000.yaml:3 |  |
| P1.page | page | Home | Tier 1 | static or read-only | f101/readable/application/pages/p00001.yaml:3, f102/readable/application/pages/p00001.yaml:3 | A14 |
| P2.page | page | Employees | Tier 1 | static or read-only | f101/readable/application/pages/p00002.yaml:3, f102/readable/application/pages/p00002.yaml:3 |  |
| P3.page | page | Employee Form | Tier 3 | writes salary or commission data | f101/readable/application/pages/p00003.yaml:3, f102/readable/application/pages/p00003.yaml:3 | A20 |
| P3.initialize-form-employee-form | process | Initialize form Employee Form | Tier 1 | static or read-only | f101/readable/application/pages/p00003.yaml:962, f102/readable/application/pages/p00003.yaml:952 |  |
| P3.process-form-employee-form | process | Process form Employee Form | Tier 3 | writes salary or commission data | f101/readable/application/pages/p00003.yaml:975, f102/readable/application/pages/p00003.yaml:965 | A20 |
| P3.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00003.yaml:997, f102/readable/application/pages/p00003.yaml:987 |  |
| P4.page | page | Employee Hierarchy | Tier 1 | static or read-only | f101/readable/application/pages/p00004.yaml:3, f102/readable/application/pages/p00004.yaml:3 | A18 |
| P5.page | page | Employee Details | Tier 1 | static or read-only | f101/readable/application/pages/p00005.yaml:3, f102/readable/application/pages/p00005.yaml:3 |  |
| P5.select-first-and-last-name | process | Select First and Last Name | Tier 1 | static or read-only | f101/readable/application/pages/p00005.yaml:1520, f102/readable/application/pages/p00005.yaml:1519 |  |
| P6.page | page | Departments | Tier 1 | static or read-only | f101/readable/application/pages/p00006.yaml:3, f102/readable/application/pages/p00006.yaml:3 |  |
| P7.page | page | Task Details | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:3, f102/readable/application/pages/p00007.yaml:3 | A2, A10, A12, A13, A17 |
| P7.claim | process | Claim | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4090, f102/readable/application/pages/p00007.yaml:4090 |  |
| P7.approve | process | Approve | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4113, f102/readable/application/pages/p00007.yaml:4113 |  |
| P7.reject | process | Reject | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4139, f102/readable/application/pages/p00007.yaml:4139 |  |
| P7.release | process | Release | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4165, f102/readable/application/pages/p00007.yaml:4165 |  |
| P7.delegate | process | Delegate | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4191, f102/readable/application/pages/p00007.yaml:4191 |  |
| P7.change-priority | process | Change Priority | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4218, f102/readable/application/pages/p00007.yaml:4218 |  |
| P7.change-due-date | process | Change Due Date | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4245, f102/readable/application/pages/p00007.yaml:4245 |  |
| P7.request-information | process | Request Information | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4272, f102/readable/application/pages/p00007.yaml:4272 |  |
| P7.submit-information | process | Submit Information | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4299, f102/readable/application/pages/p00007.yaml:4299 |  |
| P7.invite-participant | process | Invite Participant | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4326, f102/readable/application/pages/p00007.yaml:4326 |  |
| P7.remove-participant | process | Remove Participant | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4353, f102/readable/application/pages/p00007.yaml:4353 |  |
| P7.cancel-task | process | Cancel Task | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4380, f102/readable/application/pages/p00007.yaml:4380 |  |
| P7.renew-task | process | Renew Task | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4406, f102/readable/application/pages/p00007.yaml:4406 |  |
| P7.update-parameter | process | Update Parameter | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4433, f102/readable/application/pages/p00007.yaml:4433 |  |
| P7.set-success-message | process | Set Success Message | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00007.yaml:4461, f102/readable/application/pages/p00007.yaml:4461 |  |
| P7.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00007.yaml:4482, f102/readable/application/pages/p00007.yaml:4482 |  |
| P8.page | page | Job Titles | Tier 1 | static or read-only | f101/readable/application/pages/p00008.yaml:3, f102/readable/application/pages/p00008.yaml:3 |  |
| P8.job-titles-grid | region | Job Titles grid | Tier 1 | static or read-only | f101/readable/application/pages/p00008.yaml:621, f102/readable/application/pages/p00008.yaml:620 | A5 |
| P9.page | page | Charts | Tier 1 | static or read-only | f101/readable/application/pages/p00009.yaml:3 |  |
| P10.page | page | Employee Drill Down | Tier 1 | static or read-only | f101/readable/application/pages/p00010.yaml:3 |  |
| P11.page | page | Locations | Tier 1 | static or read-only | f101/readable/application/pages/p00011.yaml:3, f102/readable/application/pages/p00011.yaml:3 |  |
| P13.page | page | Department Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00013.yaml:3, f102/readable/application/pages/p00013.yaml:3 |  |
| P13.initialize-form-department-form | process | Initialize form Department Form | Tier 1 | static or read-only | f101/readable/application/pages/p00013.yaml:541, f102/readable/application/pages/p00013.yaml:530 |  |
| P13.process-form-department-form | process | Process form Department Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00013.yaml:554, f102/readable/application/pages/p00013.yaml:543 |  |
| P13.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00013.yaml:576, f102/readable/application/pages/p00013.yaml:565 |  |
| P14.page | page | Location Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00014.yaml:3, f102/readable/application/pages/p00014.yaml:3 |  |
| P14.initialize-form-location-form | process | Initialize form Location Form | Tier 1 | static or read-only | f101/readable/application/pages/p00014.yaml:771, f102/readable/application/pages/p00014.yaml:760 |  |
| P14.process-form-location-form | process | Process form Location Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00014.yaml:784, f102/readable/application/pages/p00014.yaml:773 |  |
| P14.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00014.yaml:806, f102/readable/application/pages/p00014.yaml:795 |  |
| P15.page | page | Requests | Tier 1 | static or read-only | f101/readable/application/pages/p00015.yaml:3, f102/readable/application/pages/p00015.yaml:3 | A4 |
| P16.page | page | Request Form | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00016.yaml:3, f102/readable/application/pages/p00016.yaml:3 | A4, A15, A16 |
| P16.initialize-form | process | Initialize Form | Tier 1 | static or read-only | f101/readable/application/pages/p00016.yaml:844, f102/readable/application/pages/p00016.yaml:826 |  |
| P16.process-form | process | Process Form | Tier 2 | CRUD with validation | f101/readable/application/pages/p00016.yaml:857, f102/readable/application/pages/p00016.yaml:839 |  |
| P16.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00016.yaml:879, f102/readable/application/pages/p00016.yaml:861 |  |
| P16.request-workflow | process | Request Workflow | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00016.yaml:897, f102/readable/application/pages/p00016.yaml:879 | A8 |
| P17.page | page | Calendar | Tier 1 | static or read-only | f101/readable/application/pages/p00017.yaml:3, f102/readable/application/pages/p00017.yaml:3 |  |
| P18.page | page | Workflows | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00018.yaml:3, f102/readable/application/pages/p00018.yaml:3 | A2, A12, A13 |
| P19.page | page | Workflow Form | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:3, f102/readable/application/pages/p00019.yaml:3 | A12, A13 |
| P19.update-variable | process | Update Variable | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:2081, f102/readable/application/pages/p00019.yaml:2081 |  |
| P19.suspend | process | Suspend | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:2114, f102/readable/application/pages/p00019.yaml:2114 |  |
| P19.resume | process | Resume | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:2140, f102/readable/application/pages/p00019.yaml:2140 |  |
| P19.terminate | process | Terminate | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:2166, f102/readable/application/pages/p00019.yaml:2166 |  |
| P19.retry | process | Retry | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00019.yaml:2192, f102/readable/application/pages/p00019.yaml:2192 |  |
| P19.close-dialog | process | Close Dialog | Tier 1 | static or read-only | f101/readable/application/pages/p00019.yaml:2218, f102/readable/application/pages/p00019.yaml:2218 |  |
| P21.page | page | Tasks | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p00021.yaml:3, f102/readable/application/pages/p00021.yaml:3 | A2, A10, A13 |
| P22.page | page | Quick Edit | Tier 3 | writes salary or commission data | f101/readable/application/pages/p00022.yaml:3 | A7, A19, A20 |
| P22.quick-edit-save-interactive-grid-data | process | Quick Edit - Save Interactive Grid Data | Tier 3 | writes salary or commission data | f101/readable/application/pages/p00022.yaml:839 | A19, A20 |
| P9999.page | page | Login Page | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p09999.yaml:3, f102/readable/application/pages/p09999.yaml:3 | A2, A7 |
| P9999.login | process | Login | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p09999.yaml:281, f102/readable/application/pages/p09999.yaml:281 |  |
| P9999.set-username-cookie | process | Set Username Cookie | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p09999.yaml:353, f102/readable/application/pages/p09999.yaml:353 |  |
| P9999.get-username-cookie | process | Get Username Cookie | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p09999.yaml:410, f102/readable/application/pages/p09999.yaml:410 |  |
| P9999.clear-page-s-cache | process | Clear Page(s) Cache | Tier 3 | workflow, authorization or authentication | f101/readable/application/pages/p09999.yaml:429, f102/readable/application/pages/p09999.yaml:429 |  |
| WF.request-workflow | workflow | Request Workflow | Tier 3 | workflow or security | f101/readable/application/shared_components/workflows.yaml:2, f102/readable/application/shared_components/workflows.yaml:2 | A8, A9, A12, A17 |
| WF.request-workflow.f101.version-1-4 | workflow-version | f101 Version 1.4 | Tier 3 | workflow or security | f101/readable/application/shared_components/workflows.yaml:41 | A8, A17 |
| WF.request-workflow.f101.version-1-3 | workflow-version | f101 Version 1.3 | Tier 3 | workflow or security | f101/readable/application/shared_components/workflows.yaml:450 | A8, A17 |
| WF.request-workflow.f102.version-1-2 | workflow-version | f102 Version 1.2 | Tier 3 | workflow or security | f102/readable/application/shared_components/workflows.yaml:41 | A8, A17 |
| WF.request-workflow.f102.version-1-1 | workflow-version | f102 Version 1.1 | Tier 3 | workflow or security | f102/readable/application/shared_components/workflows.yaml:450 | A8, A17 |
| TASK.request-approval | task-definition | Request Approval | Tier 3 | workflow or security | f101/readable/application/shared_components/task_definitions.yaml:2, f102/readable/application/shared_components/task_definitions.yaml:2 | A9, A10, A17 |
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

### 12.1 Tier 3 flows and sign-off

| unit | export flow | human sign-off |
|---|---|---|
| P3.page | Open the employee form → initialize the selected employee or a new row → create, update (including salary and commission), or delete through form DML → close on the configured request. | Required — pending |
| P3.process-form-employee-form | Receive changes from Employee Form → execute Form - Automatic Row Processing (DML) against EMPLOYEES, including salary/commission on create or update → return to the form/grid or report a persistence error. | Required — pending |
| P7.page | Open task details by task ID → evaluate operation-specific APEX permissions → apply the requested task action → close or reload the dialog with the process message. | Required — pending |
| P7.claim | Submit CLAIM → run APEX Human Task Manage (Claim) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.approve | Submit APPROVE → run APEX Human Task Manage (Approve) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.reject | Submit REJECT → run APEX Human Task Manage (Reject) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.release | Submit RELEASE → run APEX Human Task Manage (Release) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.delegate | Submit DELEGATE → run APEX Human Task Manage (Delegate) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.change-priority | Submit SET_PRIORITY → run APEX Human Task Manage (Change Priority) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.change-due-date | Submit SET_DUE → run APEX Human Task Manage (Change Due Date) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.request-information | Submit REQUEST_INFORMATION → run APEX Human Task Manage (Request Information) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.submit-information | Submit SUBMIT_INFORMATION → run APEX Human Task Manage (Submit Information) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.invite-participant | Submit INVITE_PARTICIPANT → run APEX Human Task Manage (Invite Participant) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.remove-participant | Submit REMOVE_PARTICIPANT → run APEX Human Task Manage (Remove Participant) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.cancel-task | Submit CANCEL_TASK → run APEX Human Task Manage (Cancel Task) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.renew-task | Submit RENEW → run APEX Human Task Manage (Renew Task) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.update-parameter | Submit UPDATE_PARAMETER → run APEX Human Task Manage (Update Parameter) for the selected task → report the configured success message or engine error. | Required — pending |
| P7.set-success-message | Processing → Copies the APEX success message into P7_SUCCESS_MESSAGE for the dialog. | Required — pending |
| P16.page | Open or initialize a request → save/delete through form DML → only Submit Request saves and starts Request Workflow → close the dialog. | Required — pending |
| P16.request-workflow | On Submit Request, invoke Workflow Start with the saved request ID and subject → report the engine result. | Required — pending |
| P18.page | Select the Admin-gated Workflows menu entry → query instances via apex_workflow.get_workflows with ADMIN_WORKFLOWS context → follow an instance link to P19. | Required — pending |
| P19.page | Open a workflow instance → display state and logs → evaluate available workflow operations → run suspend, resume, terminate, retry, or variable-update processing. | Required — pending |
| P19.update-variable | Processing → Updates the selected workflow variable via apex_workflow.update_variables. | Required — pending |
| P19.suspend | On SUSPEND, invoke Workflow Suspend against the selected workflow instance → report the engine result. | Required — pending |
| P19.resume | On RESUME, invoke Workflow Resume against the selected workflow instance → report the engine result. | Required — pending |
| P19.terminate | On TERMINATE, invoke Workflow Terminate against the selected workflow instance → report the engine result. | Required — pending |
| P19.retry | On RETRY, invoke Workflow Retry against the selected workflow instance → report the engine result. | Required — pending |
| P21.page | Select the Admin-gated Tasks menu entry → load the task list → open task details or invoke Claim, Approve, or Reject; reflect the result in the list. | Required — pending |
| P22.page | Open the public grid → gate add/update/delete by Must Not Be Public User → submit edited rows, including salary and commission → run the grid save process. | Required — pending |
| P22.quick-edit-save-interactive-grid-data | Receive changes from Quick Edit → execute Interactive Grid - Automatic Row Processing (DML) against EMPLOYEES, including salary/commission on create or update → return to the form/grid or report a persistence error. | Required — pending |
| P9999.page | Restore remembered username on load → submit credentials to the configured login process → update the username cookie and clear page session state as configured. | Required — pending |
| P9999.login | Submit username and password → invoke APEX_AUTHENTICATION.LOGIN for the configured scheme. | Required — pending |
| P9999.set-username-cookie | Submit the remember-me preference → pass the lowercased username to APEX_AUTHENTICATION.SEND_LOGIN_USERNAME_COOKIE. | Required — pending |
| P9999.get-username-cookie | Before page header → restore the remembered username and set the remember-me item if present. | Required — pending |
| P9999.clear-page-s-cache | On login form processing → clear session state for all items on the current page. | Required — pending |
| WF.request-workflow | Start the selected workflow version with the saved request ID → set Submitted → evaluate the duration rule → auto-approve or start manual approval → store the final outcome. | Required — pending |
| WF.request-workflow.f101.version-1-4 | Start Version 1.4 (In Development) → mark Submitted → run this version’s “More than 1 day ?” query (§5) → either auto-approve or set Under Review and await Request Approval → write the result. | Required — pending |
| WF.request-workflow.f101.version-1-3 | Start Version 1.3 (Active) → mark Submitted → run this version’s “More than 1 day ?” query (§5) → either auto-approve or set Under Review and await Request Approval → write the result. | Required — pending |
| WF.request-workflow.f102.version-1-2 | Start Version 1.2 (In Development) → mark Submitted → run this version’s “More than 1 day ?” query (§5) → either auto-approve or set Under Review and await Request Approval → write the result. | Required — pending |
| WF.request-workflow.f102.version-1-1 | Start Version 1.1 (Active) → mark Submitted → run this version’s “More than 1 day ?” query (§5) → either auto-approve or set Under Review and await Request Approval → write the result. | Required — pending |
| TASK.request-approval | Workflow creates Request Approval → APEX resolves the named potential owners and business administrators → display P7 task details → return the outcome to the workflow; ASSUMPTION A17 for the port: the initiator cannot complete their own task, pending approval. | Required — pending |
| JOB.purge-tasks | Remove development workflow instances via apex_workflow → delete all REQUESTS rows → commit; no schedule is evidenced (A11). | Required — pending |
| AUTHZ.admin-auth-scheme | On scheme use, evaluate membership in Admin Role → cache the result once per session → control the associated page or menu component. | Required — pending |
| AUTHZ.user-auth-scheme | On scheme use, evaluate membership in Admin Role,User Role → cache the result once per session → control the associated page or menu component. | Required — pending |
| AUTHN.no-authentication | If switched to the f101 No Authentication scheme → permit sessions without an authentication challenge; this scheme is present but not current. | Required — pending |
| AUTHN.oracle-apex-accounts | Require authentication on protected pages → display P9999 → validate login using the configured APEX Accounts scheme → establish the authenticated session. | Required — pending |
| AUTHN.jwt | If switched to the custom JWT scheme → invoke validate_token as sentry → route invalid sessions to Login Page; the sentry implementation is missing and the scheme is not current (A6). | Required — pending |
<!-- /GEN:risk -->
