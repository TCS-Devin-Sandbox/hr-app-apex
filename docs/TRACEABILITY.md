# Backend traceability

✅ Backend implemented; ➖ frontend only; ⚠️ implemented with a deviation; ❌ not ported; — not independently verified.
The f101 baseline and outstanding decisions are documented in DISCOVERY.md. A page target is not proof of coverage for every child construct.
The migration manifest lists the ported Java classes; their `APEX:` comments locate the source.
The migration checker requires these citations at the class level and on public methods in controllers, services, workflow and job classes.

| Manifest unit | Source | Status | Behavior / deviation |
|---|---|---|---|
| P0.page | export/f101/readable/application/pages/p00000.yaml:3 | ➖ | Frontend presentation / APEX session UI only. |
| P1.page | export/f101/readable/application/pages/p00001.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P2.page | export/f101/readable/application/pages/p00002.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P3.page | export/f101/readable/application/pages/p00003.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P3.initialize-form-employee-form | export/f101/readable/application/pages/p00003.yaml:962 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P3.process-form-employee-form | export/f101/readable/application/pages/p00003.yaml:975 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P3.close-dialog | export/f101/readable/application/pages/p00003.yaml:997 | ➖ | Frontend presentation / APEX session UI only. |
| P4.page | export/f101/readable/application/pages/p00004.yaml:3 | ⚠️ | Hierarchy rebuilt from base rows (A18). |
| P5.page | export/f101/readable/application/pages/p00005.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P5.select-first-and-last-name | export/f101/readable/application/pages/p00005.yaml:1520 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P6.page | export/f101/readable/application/pages/p00006.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.page | export/f101/readable/application/pages/p00007.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.claim | export/f101/readable/application/pages/p00007.yaml:4090 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.approve | export/f101/readable/application/pages/p00007.yaml:4113 | ⚠️ | Passes through errors (A20); target task and transition diagnostics are proposed (A22, A28). |
| P7.reject | export/f101/readable/application/pages/p00007.yaml:4139 | ⚠️ | Passes through errors (A20); target task and transition diagnostics are proposed (A22, A28). |
| P7.release | export/f101/readable/application/pages/p00007.yaml:4165 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.delegate | export/f101/readable/application/pages/p00007.yaml:4191 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.change-priority | export/f101/readable/application/pages/p00007.yaml:4218 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.change-due-date | export/f101/readable/application/pages/p00007.yaml:4245 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.request-information | export/f101/readable/application/pages/p00007.yaml:4272 | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| P7.submit-information | export/f101/readable/application/pages/p00007.yaml:4299 | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| P7.invite-participant | export/f101/readable/application/pages/p00007.yaml:4326 | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| P7.remove-participant | export/f101/readable/application/pages/p00007.yaml:4353 | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| P7.cancel-task | export/f101/readable/application/pages/p00007.yaml:4380 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P7.renew-task | export/f101/readable/application/pages/p00007.yaml:4406 | ❌ | Pending: no Expired/Errored task lifecycle or renewal deadline in the active definition (A12). |
| P7.update-parameter | export/f101/readable/application/pages/p00007.yaml:4433 | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| P7.set-success-message | export/f101/readable/application/pages/p00007.yaml:4461 | ➖ | Frontend presentation / APEX session UI only. |
| P7.close-dialog | export/f101/readable/application/pages/p00007.yaml:4482 | ➖ | Frontend presentation / APEX session UI only. |
| P8.page | export/f101/readable/application/pages/p00008.yaml:3 | ⚠️ | Uses the proposed reconstructed view (A5). |
| P8.job-titles-grid | export/f101/readable/application/pages/p00008.yaml:621 | ⚠️ | Uses the proposed reconstructed view (A5). |
| P9.page | export/f101/readable/application/pages/p00009.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P10.page | export/f101/readable/application/pages/p00010.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P11.page | export/f101/readable/application/pages/p00011.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P13.page | export/f101/readable/application/pages/p00013.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P13.initialize-form-department-form | export/f101/readable/application/pages/p00013.yaml:541 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P13.process-form-department-form | export/f101/readable/application/pages/p00013.yaml:554 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P13.close-dialog | export/f101/readable/application/pages/p00013.yaml:576 | ➖ | Frontend presentation / APEX session UI only. |
| P14.page | export/f101/readable/application/pages/p00014.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P14.initialize-form-location-form | export/f101/readable/application/pages/p00014.yaml:771 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P14.process-form-location-form | export/f101/readable/application/pages/p00014.yaml:784 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P14.close-dialog | export/f101/readable/application/pages/p00014.yaml:806 | ➖ | Frontend presentation / APEX session UI only. |
| P15.page | export/f101/readable/application/pages/p00015.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P16.page | export/f101/readable/application/pages/p00016.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P16.initialize-form | export/f101/readable/application/pages/p00016.yaml:844 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P16.process-form | export/f101/readable/application/pages/p00016.yaml:857 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P16.close-dialog | export/f101/readable/application/pages/p00016.yaml:879 | ➖ | Frontend presentation / APEX session UI only. |
| P16.request-workflow | export/f101/readable/application/pages/p00016.yaml:897 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P17.page | export/f101/readable/application/pages/p00017.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P18.page | export/f101/readable/application/pages/p00018.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.page | export/f101/readable/application/pages/p00019.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.update-variable | export/f101/readable/application/pages/p00019.yaml:2081 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.suspend | export/f101/readable/application/pages/p00019.yaml:2114 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.resume | export/f101/readable/application/pages/p00019.yaml:2140 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.terminate | export/f101/readable/application/pages/p00019.yaml:2166 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.retry | export/f101/readable/application/pages/p00019.yaml:2192 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P19.close-dialog | export/f101/readable/application/pages/p00019.yaml:2218 | ➖ | Frontend presentation / APEX session UI only. |
| P21.page | export/f101/readable/application/pages/p00021.yaml:3,924–936 | ⚠️ | My Tasks is participant-scoped; see A12 for how the opaque APEX context is modeled. Rendering stays in the frontend. |
| P22.page | export/f101/readable/application/pages/p00022.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P22.quick-edit-save-interactive-grid-data | export/f101/readable/application/pages/p00022.yaml:839 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P9999.page | export/f101/readable/application/pages/p09999.yaml:3 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P9999.login | export/f101/readable/application/pages/p09999.yaml:281 | ✅ | Backend behavior available; rendering stays in the frontend. |
| P9999.set-username-cookie | export/f101/readable/application/pages/p09999.yaml:353 | ➖ | Frontend presentation / APEX session UI only. |
| P9999.get-username-cookie | export/f101/readable/application/pages/p09999.yaml:410 | ➖ | Frontend presentation / APEX session UI only. |
| P9999.clear-page-s-cache | export/f101/readable/application/pages/p09999.yaml:429 | ➖ | Frontend presentation / APEX session UI only. |
| WF.request-workflow | export/f101/readable/application/shared_components/workflows.yaml:2 | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| WF.request-workflow.f101.version-1-4 | export/f101/readable/application/shared_components/workflows.yaml:41 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| WF.request-workflow.f101.version-1-3 | export/f101/readable/application/shared_components/workflows.yaml:450 | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| WF.request-workflow.f102.version-1-2 | export/f102/readable/application/shared_components/workflows.yaml:41 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| WF.request-workflow.f102.version-1-1 | export/f102/readable/application/shared_components/workflows.yaml:450 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| TASK.request-approval | export/f101/readable/application/shared_components/task_definitions.yaml:2 | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| JOB.purge-tasks | sql/purge_tasks.sql:1 | ⚠️ | Transactional scheduled job, disabled by default; no scheduling metadata in source (A11/A13). |
| AUTHZ.admin-auth-scheme | export/f101/readable/application/shared_components/authorizations.yaml:2 | ⚠️ | Roles mapped to cumulative target roles (A2). |
| AUTHZ.user-auth-scheme | export/f101/readable/application/shared_components/authorizations.yaml:20 | ⚠️ | Roles mapped to cumulative target roles (A2). |
| AUTHN.no-authentication | export/f101/readable/application/shared_components/authentications.yaml:2 | ⚠️ | Public routes limited to the f101 public reads (A7/A19). |
| AUTHN.oracle-apex-accounts | export/f101/readable/application/shared_components/authentications.yaml:20 | ⚠️ | BCrypt account storage and stateless Spring Security JWT replace APEX Accounts. |
| AUTHN.jwt | export/f101/readable/application/shared_components/authentications.yaml:40 | ⚠️ | Spring JWT issuer replaces the unused APEX sentry. |
| LOV.managers | export/f101/readable/application/shared_components/lovs.yaml:2 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.locations | export/f101/readable/application/shared_components/lovs.yaml:27 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.countries | export/f101/readable/application/shared_components/lovs.yaml:55 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.employees | export/f101/readable/application/shared_components/lovs.yaml:75 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.jobs | export/f101/readable/application/shared_components/lovs.yaml:100 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.departments | export/f101/readable/application/shared_components/lovs.yaml:120 | ✅ | Backend behavior available; rendering stays in the frontend. |
| LOV.unified-task-list-lov-priority | export/f101/readable/application/shared_components/lovs.yaml:140 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.workflow-console-lov-workflow-state | export/f101/readable/application/shared_components/lovs.yaml:162 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.workflow-console-lov-initiated | export/f101/readable/application/shared_components/lovs.yaml:184 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.unified-task-list-lov-due | export/f101/readable/application/shared_components/lovs.yaml:231 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.unified-task-list-lov-type | export/f101/readable/application/shared_components/lovs.yaml:285 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.unified-task-list-lov-state | export/f101/readable/application/shared_components/lovs.yaml:307 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LOV.unified-task-list-lov-initiated | export/f101/readable/application/shared_components/lovs.yaml:329 | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| LIST.navigation-menu | export/f101/readable/application/shared_components/lists.yaml:2 | ⚠️ | Role-filtered navigation descriptor; rendering is frontend only. |
| LIST.navigation-bar | export/f101/readable/application/shared_components/lists.yaml:351 | ⚠️ | Role-filtered navigation descriptor; rendering is frontend only. |
| THEME.universal-theme-42 | export/f101/readable/application/shared_components/theme_42/universal_theme.yaml:1 | ➖ | Frontend presentation / APEX session UI only. |

## Export inventory

| Source | Construct | Name | Manifest context | Status | Behavior / deviation |
|---|---|---|---|---|---|
| export/f101/readable/application/f101.yaml:3 | application | HR APP | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:117 | application.substitution | APP_NAME | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:126 | application.component-setting | NATIVE_DISPLAY_SELECTOR | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:135 | application.component-setting | NATIVE_OPEN_AI_ASSISTANT | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:144 | application.component-setting | NATIVE_DATE_PICKER_APEX | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:159 | application.component-setting | NATIVE_GEOCODED_ADDRESS | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:175 | application.component-setting | NATIVE_MAP_REGION | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:184 | application.component-setting | NATIVE_ADFBC | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:193 | application.component-setting | NATIVE_GEOCODING | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:205 | application.component-setting | NATIVE_SINGLE_CHECKBOX | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:218 | application.component-setting | NATIVE_IR | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:227 | application.component-setting | NATIVE_SELECT_MANY | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:239 | application.component-setting | NATIVE_COLOR_PICKER | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:252 | application.component-setting | NATIVE_STAR_RATING | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/f101.yaml:265 | application.component-setting | NATIVE_YES_NO | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00000.yaml:3 | page | Global Page | P0.page | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00001.yaml:3 | page | Home | P1.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00001.yaml:41 | region | Employees Distribution by Department | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:118 | region.series | Employee Distribution | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:158 | region | Salary Growth Over the Years by Department | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:239 | region.series | Shipping | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:317 | region.series | Sales | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:395 | region.series | IT | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:473 | region.series | Purchasing | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:551 | region.series | Finance | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:630 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:653 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:678 | region | Employees Distribution by Job Title | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:755 | region.series | Employee Distribution | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:797 | region | KPI Cards | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:910 | region | Salary Distribution by Department | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:987 | region.series | Salary Distribution | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:1025 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:1047 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:1073 | region | Employees by Hire Date | P1.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00001.yaml:1152 | region.series | Employee | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:1194 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00001.yaml:1217 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00002.yaml:3 | page | Employees | P2.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00002.yaml:41 | region | Employees | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:162 | region.saved-report | Primary Report | P2.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00002.yaml:169 | region.column | MANAGER_ID | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:210 | region.column | DEPARTMENT_ID | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:251 | region.column | DETAILS | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:301 | region.column | EDIT | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:352 | region.column | EMPLOYEE_ID | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:393 | region.column | FIRST_NAME | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:434 | region.column | LAST_NAME | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:475 | region.column | EMAIL | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:516 | region.column | PHONE_NUMBER | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:557 | region.column | HIRE_DATE | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:602 | region.column | JOB_ID | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:643 | region.column | SALARY | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:687 | region.column | COMMISSION_PCT | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:774 | region | Breadcrumb | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:818 | button | CREATE | P2.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00002.yaml:853 | dynamic-action | Edit Report - Dialog Closed | P2.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00002.yaml:869 | dynamic-action.action | Refresh | P2.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:3 | page | Employee Form | P3.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00003.yaml:44 | region | Employee Form | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:93 | region | Buttons | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:132 | item | P3_EMPLOYEE_ID | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:184 | item | P3_FIRST_NAME | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:244 | item | P3_LAST_NAME | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:304 | item | P3_EMAIL | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:364 | item | P3_PHONE_NUMBER | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:424 | item | P3_HIRE_DATE | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:486 | item | P3_JOB_ID | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:550 | item | P3_SALARY | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:608 | item | P3_COMMISSION_PCT | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:665 | item | P3_MANAGER_ID | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:729 | item | P3_DEPARTMENT_ID | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:794 | button | CANCEL | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:820 | button | DELETE | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:861 | button | SAVE | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:897 | button | CREATE | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:962 | process | Initialize form Employee Form | P3.initialize-form-employee-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00003.yaml:975 | process | Process form Employee Form | P3.process-form-employee-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00003.yaml:997 | process | Close Dialog | P3.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00003.yaml:934 | dynamic-action | Cancel Dialog | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00003.yaml:950 | dynamic-action.action | Cancel Dialog | P3.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:3 | page | Employee Hierarchy | P4.page | ⚠️ | Hierarchy rebuilt from base rows (A18). |
| export/f101/readable/application/pages/p00004.yaml:41 | region | Breadcrumb | P4.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00004.yaml:84 | region | Hierarchy | P4.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00004.yaml:165 | button | CONTRACT_ALL | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:189 | button | EXPAND_ALL | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:214 | dynamic-action | CONTRACT_ALL | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:230 | dynamic-action.action | Collapse Tree | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:245 | dynamic-action | EXPAND_ALL | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00004.yaml:261 | dynamic-action.action | Expand Tree | P4.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00005.yaml:3 | page | Employee Details | P5.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00005.yaml:41 | region | Employee | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:81 | region | Details | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:169 | region.column | EMPLOYEE_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:201 | region.column | FIRST_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:233 | region.column | LAST_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:265 | region.column | EMAIL | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:297 | region.column | PHONE_NUMBER | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:329 | region.column | HIRE_DATE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:364 | region.column | JOB_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:400 | region.column | SALARY | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:435 | region.column | COMMISSION_PCT | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:450 | region.column | MANAGER_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:486 | region.column | DEPARTMENT_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:522 | region | Breadcrumb | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:567 | region | Region Display Selector | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:607 | region | Job History | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:710 | region.column | JOB_TITLE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:742 | region.column | DEPARTMENT_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:774 | region.column | START_DATE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:809 | region.column | END_DATE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:844 | region.column | YEARS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:876 | region | Department | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:976 | region.column | DEPARTMENT_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1008 | region.column | DEPARTMENT_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1040 | region.column | MANAGER_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1076 | region.column | STREET_ADDRESS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1108 | region.column | POSTAL_CODE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1140 | region.column | CITY | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1172 | region.column | STATE_PROVINCE | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1204 | region.column | COUNTRY_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1236 | region.column | REGION_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1268 | region | Hierarchy | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1367 | item | P5_EMPLOYEE_ID | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1397 | item | P5_FIRST_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1427 | item | P5_LAST_NAME | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1458 | button | Up | P5.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00005.yaml:1520 | process | Select First and Last Name | P5.select-first-and-last-name | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00005.yaml:1490 | dynamic-action | Expand Tree | P5.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00005.yaml:1503 | dynamic-action.action | Expand Tree | P5.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00006.yaml:3 | page | Departments | P6.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00006.yaml:41 | region | Breadcrumb | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:84 | region | Search Results | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:190 | region.action | Full Card | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:206 | region | Search | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:257 | region.facet | P6_REGION_NAME | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:304 | region.facet | P6_COUNTRY_ID | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:351 | region.facet | P6_SEARCH | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:373 | region.facet | P6_CITY | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:420 | region.facet | P6_STATE_PROVINCE | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:468 | region.filter | P6_REGION_NAME | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:507 | region.filter | P6_COUNTRY_ID | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:546 | region.filter | P6_SEARCH | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:568 | region.filter | P6_CITY | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:607 | region.filter | P6_STATE_PROVINCE | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:646 | region | Button Bar | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:690 | item | P6_ORDER_BY | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:756 | button | RESET | P6.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3 | page | Task Details | P7.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:43 | region | Subject | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:118 | region | Overview | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:211 | region.column | CATEGORY | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:243 | region.column | INITIATED | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:278 | region.column | INITIATOR | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:310 | region.column | OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:342 | region.column | PRIORITY | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:374 | region.column | DUE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:409 | region.column | OUTCOME | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:441 | region | Details | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:529 | region.column | PARAM_LABEL | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:563 | region.column | PARAM_VALUE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:595 | region | Edit Task | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:635 | region | Delegate | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:687 | region | Priority | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:739 | region | Due | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:791 | region | Request Information | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:843 | region | Submit Information | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:895 | region | Invite Participant | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:947 | region | Remove Participant | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:999 | region | Cancel Task | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1056 | region | Edit Parameters | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1108 | region | Comments | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1212 | region.column | USER_ICON | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1244 | region.column | ICON_MODIFIER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1276 | region.column | USER_NAME | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1311 | region.column | COMMENT_TEXT | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1347 | region.column | COMMENT_DATE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1384 | region.column | COMMENT_MODIFIERS | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1416 | region.column | ACTIONS | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1448 | region.column | ATTRIBUTE_1 | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1480 | region.column | ATTRIBUTE_2 | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1512 | region.column | ATTRIBUTE_3 | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1544 | region.column | ATTRIBUTE_4 | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1576 | region.column | COLUMN_CSS_CLASS | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1608 | region | History | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1650 | region | History | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1748 | region.column | EVENT_TYPE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1780 | region.column | EVENT_TIMESTAMP | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1817 | region.column | EVENT_CREATOR | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1849 | region.column | DISPLAY_MSG | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1881 | region | Buttons | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1923 | item | P7_TASK_ID | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1953 | item | P7_SUCCESS_MESSAGE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:1983 | item | P7_NEW_OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2047 | item | P7_NEW_PRIORITY | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2107 | item | P7_NEW_DUE_DATE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2173 | item | P7_REQUEST_TEXT | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2231 | item | P7_SUBMIT_TEXT | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2289 | item | P7_NEW_POTENTIAL_OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2346 | item | P7_POTENTIAL_OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2410 | item | P7_PARAMETER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2476 | item | P7_NEW_VALUE | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2533 | item | P7_ALL_COMMENTS | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2592 | item | P7_COMMENT_TEXT | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2651 | item | P7_ALL_HISTORY | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2714 | button | RELEASE | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2755 | button | OPEN_DELEGATE_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2794 | button | OPEN_PRIORITY_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2833 | button | OPEN_DUE_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2872 | button | OPEN_REQUEST_INFORMATION_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2911 | button | OPEN_SUBMIT_INFORMATION_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2950 | button | OPEN_INVITE_PARTICIPANT_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:2989 | button | OPEN_REMOVE_PARTICIPANT_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3028 | button | OPEN_CANCEL_TASK_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3067 | button | RENEW | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3108 | button | OPEN_EDIT_PARAMETERS_DIALOG | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3148 | button | DELEGATE | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3176 | button | SET_PRIORITY | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3204 | button | SET_DUE | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3232 | button | REQUEST_INFORMATION | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3260 | button | SUBMIT_INFORMATION | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3288 | button | INVITE_PARTICIPANT | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3316 | button | REMOVE_PARTICIPANT | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3344 | button | CANCEL_TASK | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3374 | button | UPDATE_PARAMETER | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3402 | button | ADD_COMMENT | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3429 | button | CANCEL | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3455 | button | CLAIM | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3491 | button | REJECT | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3531 | button | APPROVE | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:4047,4061 | validation | New Potential Owner | P7.invite-participant | ✅ | `TaskDtos.InviteParticipantInput.newPotentialOwner` uses the export message; `TaskIT` checks the response. |
| export/f101/readable/application/pages/p00007.yaml:4068,4082 | validation | New Value | P7.update-parameter | ✅ | `TaskDtos.UpdateParameterInput.newValue` uses the export message; `TaskIT` checks the response. |
| export/f101/readable/application/pages/p00007.yaml:4090 | process | Claim | P7.claim | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4113 | process | Approve | P7.approve | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4139 | process | Reject | P7.reject | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4165 | process | Release | P7.release | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4191 | process | Delegate | P7.delegate | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4218 | process | Change Priority | P7.change-priority | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4245 | process | Change Due Date | P7.change-due-date | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4272 | process | Request Information | P7.request-information | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f101/readable/application/pages/p00007.yaml:4299 | process | Submit Information | P7.submit-information | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f101/readable/application/pages/p00007.yaml:4326 | process | Invite Participant | P7.invite-participant | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f101/readable/application/pages/p00007.yaml:4353 | process | Remove Participant | P7.remove-participant | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f101/readable/application/pages/p00007.yaml:4380 | process | Cancel Task | P7.cancel-task | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00007.yaml:4406 | process | Renew Task | P7.renew-task | ❌ | Pending: no Expired/Errored task lifecycle or renewal deadline in the active definition (A12). |
| export/f101/readable/application/pages/p00007.yaml:4433 | process | Update Parameter | P7.update-parameter | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f101/readable/application/pages/p00007.yaml:4461 | process | Set Success Message | P7.set-success-message | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00007.yaml:4482 | process | Close Dialog | P7.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00007.yaml:4508 | branch | Reload Dialog | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:3571 | dynamic-action | Delegate | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3587 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3602 | dynamic-action | Change Priority | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3618 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3633 | dynamic-action | Change Due Date | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3649 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3664 | dynamic-action | Request Information | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3680 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3695 | dynamic-action | Submit Information | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3711 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3726 | dynamic-action | Invite Participant | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3742 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3757 | dynamic-action | Remove Participant | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3773 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3788 | dynamic-action | Open Cancel Task Dialog | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3804 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3819 | dynamic-action | Edit Parameters | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3835 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3850 | dynamic-action | Refresh - Comments | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3867 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3882 | dynamic-action | Refresh - History | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3899 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3914 | dynamic-action | Add Comment | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3934 | dynamic-action.action | Execute Server-side Code | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3957 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3972 | dynamic-action.action | Clear | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:3988 | dynamic-action.action | Set Focus | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:4004 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:4019 | dynamic-action | Cancel | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00007.yaml:4035 | dynamic-action.action | Cancel Dialog | P7.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00008.yaml:3 | page | Job Titles | P8.page | ⚠️ | Uses the proposed reconstructed view (A5). |
| export/f101/readable/application/pages/p00008.yaml:41 | region | Region Display Selector | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:81 | region | Current Employees | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:182 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00008.yaml:189 | region.column | EMPLOYEE_ID | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:236 | region.column | FIRST_NAME | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:291 | region.column | LAST_NAME | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:346 | region.column | JOB_ID | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:380 | region.column | SALARY | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:430 | region.column | HIRE_DATE | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:485 | region.column | EMAIL | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:578 | region | Breadcrumb | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:621 | region | Job Titles | P8.job-titles-grid | ⚠️ | Uses the proposed reconstructed view (A5). |
| export/f101/readable/application/pages/p00008.yaml:710 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00008.yaml:717 | region.column | JOB_ID | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:772 | region.column | JOB_TITLE | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:827 | region.column | CURRENT_EMPLOYEES | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:874 | region.column | PAST_EMPLOYEES | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:921 | region.column | MIN_SALARY | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:971 | region.column | AVG_SALARY | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1021 | region.column | MAX_SALARY | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1109 | region | Past Employees | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1211 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00008.yaml:1218 | region.column | EMPLOYEE_ID | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1265 | region.column | FIRST_NAME | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1320 | region.column | LAST_NAME | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1375 | region.column | EMAIL | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1430 | region.column | JOB_ID | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1464 | region.column | START_DATE | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00008.yaml:1519 | region.column | END_DATE | P8.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:3 | page | Charts | P9.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00009.yaml:41 | region | Breadcrumb | P9.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:84 | region | Percentage of Employees by Job Title | P9.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:161 | region.series | Employees by Job Title | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:195 | region | Average Salary by Job Title | P9.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:274 | region.series | Average Salary by Job Title | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:312 | region.axis | y | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:337 | region.axis | x | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:359 | region | Salary Range for Each Job | P9.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:438 | region.series | Min | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:479 | region.series | Max | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:518 | region.axis | x | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:539 | region.axis | y | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:561 | region | Minimum and Maximum Salary for Each Job Title | P9.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00009.yaml:638 | region.series | Minimum and Maximum Salary for Each Job Title | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:668 | region.axis | y | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00009.yaml:693 | region.axis | x | P9.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00010.yaml:3 | page | Employee Drill Down | P10.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00010.yaml:44 | region | Employee Drill Down | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:124 | region.saved-report | Primary Report | P10.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00010.yaml:131 | region.column | EMPLOYEE_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:149 | region.column | FIRST_NAME | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:190 | region.column | LAST_NAME | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:231 | region.column | EMAIL | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:272 | region.column | PHONE_NUMBER | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:290 | region.column | HIRE_DATE | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:335 | region.column | JOB_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:376 | region.column | SALARY | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:394 | region.column | COMMISSION_PCT | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:412 | region.column | MANAGER_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:430 | region.column | DEPARTMENT_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:472 | item | P10_DEPARTMENT_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:502 | item | P10_JOB_ID | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:3 | page | Locations | P11.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00011.yaml:41 | region | Breadcrumb | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:84 | region | Locations | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:169 | region.layer | Locations | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:215 | region | Search | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:266 | region.facet | P11_CITY | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:313 | region.facet | P11_STATE_PROVINCE | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:360 | region.facet | P11_COUNTRY_ID | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:407 | region.facet | P11_DEPARTMENT_NAME | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:454 | region.facet | P11_SEARCH | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:477 | region.filter | P11_CITY | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:516 | region.filter | P11_STATE_PROVINCE | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:555 | region.filter | P11_COUNTRY_ID | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:594 | region.filter | P11_DEPARTMENT_NAME | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:633 | region.filter | P11_SEARCH | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:655 | region | Button Bar | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:699 | button | RESET | P11.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:3 | page | Department Form | P13.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00013.yaml:44 | region | Department Form | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:93 | region | Buttons | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:132 | item | P13_DEPARTMENT_ID | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:184 | item | P13_DEPARTMENT_NAME | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:244 | item | P13_MANAGER_ID | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:308 | item | P13_LOCATION_ID | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:373 | button | CANCEL | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:399 | button | DELETE | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:440 | button | SAVE | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:476 | button | CREATE | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:541 | process | Initialize form Department Form | P13.initialize-form-department-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00013.yaml:554 | process | Process form Department Form | P13.process-form-department-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00013.yaml:576 | process | Close Dialog | P13.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00013.yaml:513 | dynamic-action | Cancel Dialog | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00013.yaml:529 | dynamic-action.action | Cancel Dialog | P13.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:3 | page | Location Form | P14.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00014.yaml:44 | region | Location Form | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:93 | region | Buttons | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:132 | item | P14_LOCATION_ID | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:184 | item | P14_STREET_ADDRESS | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:244 | item | P14_POSTAL_CODE | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:304 | item | P14_CITY | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:364 | item | P14_STATE_PROVINCE | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:424 | item | P14_COUNTRY_ID | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:488 | item | P14_LATITUDE | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:545 | item | P14_LONGITUDE | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:603 | button | CANCEL | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:629 | button | DELETE | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:670 | button | SAVE | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:706 | button | CREATE | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:771 | process | Initialize form Location Form | P14.initialize-form-location-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00014.yaml:784 | process | Process form Location Form | P14.process-form-location-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00014.yaml:806 | process | Close Dialog | P14.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00014.yaml:743 | dynamic-action | Cancel Dialog | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00014.yaml:759 | dynamic-action.action | Cancel Dialog | P14.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00015.yaml:3 | page | Requests | P15.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00015.yaml:41 | region | Requests | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:154 | region.saved-report | Primary Report | P15.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00015.yaml:161 | region.column | EMPLOYEE_ID | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:202 | region.column | CREATED | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:244 | region.column | UPDATED | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:289 | region.column | REQUEST_ID | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:330 | region.column | START_DATE | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:375 | region.column | END_DATE | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:420 | region.column | REASON | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:461 | region.column | STATUS | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:545 | region | Breadcrumb | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:589 | button | CREATE | P15.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00015.yaml:624 | dynamic-action | Edit Report - Dialog Closed | P15.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00015.yaml:640 | dynamic-action.action | Refresh | P15.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:3 | page | Request Form | P16.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00016.yaml:44 | region | Request Form | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:93 | region | Buttons | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:132 | item | P16_REQUEST_ID | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:184 | item | P16_EMPLOYEE_ID | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:248 | item | P16_START_DATE | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:310 | item | P16_END_DATE | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:372 | item | P16_REASON | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:436 | item | P16_STATUS | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:492 | item | P16_CREATED | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:545 | item | P16_UPDATED | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:599 | button | UPDATE-BEFORE-SUBMIT | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:636 | button | INSERT-BEFORE-SUBMIT | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:673 | button | CANCEL | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:699 | button | DELETE | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:741 | button | UPDATE | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:778 | button | INSERT | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:844 | process | Initialize Form | P16.initialize-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00016.yaml:857 | process | Process Form | P16.process-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00016.yaml:879 | process | Close Dialog | P16.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00016.yaml:897 | process | Request Workflow | P16.request-workflow | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00016.yaml:922 | process.parameter | Request Subject | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:948 | process.parameter | Request ID | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:816 | dynamic-action | Cancel Dialog | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00016.yaml:832 | dynamic-action.action | Cancel Dialog | P16.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00017.yaml:3 | page | Calendar | P17.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00017.yaml:41 | region | Breadcrumb | P17.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00017.yaml:84 | region | Calendar | P17.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:3 | page | Workflows | P18.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00018.yaml:40 | region | Breadcrumb | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:83 | region | Initiated by Me - Smart Filters | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:126 | region.facet | P18_SEARCH | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:145 | region.facet | P18_TYPE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:190 | region.facet | P18_STATE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:235 | region.facet | P18_APPLICATION | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:280 | region.facet | P18_INITIATOR | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:325 | region.facet | P18_INITIATED | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:369 | region.filter | P18_SEARCH | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:388 | region.filter | P18_TYPE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:428 | region.filter | P18_STATE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:468 | region.filter | P18_APPLICATION | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:508 | region.filter | P18_INITIATOR | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:548 | region.filter | P18_INITIATED | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:586 | region | My Workflows  - Report | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:696 | region.column | WORKFLOW_ID | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:713 | region.column | WORKFLOW_DEF_NAME | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:730 | region.column | WORKFLOW_DEF_APP_NAME | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:747 | region.column | TITLE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:764 | region.column | INITIATOR | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:781 | region.column | STATE_CODE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:798 | region.column | CREATED_ON | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:818 | region.column | CREATED_AGO | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:835 | region.column | CREATED_AGO_HOURS | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:852 | region.column | LAST_UPDATED_ON | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:872 | region.column | BADGE_TEXT | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:889 | region.column | BADGE_STATE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:907 | region.action | Title Link | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:925 | item | P18_WORKFLOW_ID | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:955 | item | P18_SORT_BY | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:1021 | dynamic-action | Refresh - Initiated by Me - Report | P18.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00018.yaml:1037 | dynamic-action.action | Refresh | P18.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00018.yaml:1052 | dynamic-action.action | Refresh | P18.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:3 | page | Workflow Form | P19.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:43 | region | Subject | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:125 | region.column | TITLE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:139 | region.column | WORKFLOW_DEF_NAME | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:153 | region.column | INITIATOR | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:167 | region.column | CREATED_AGO | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:181 | region.column | BADGE_TEXT | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:195 | region.column | BADGE_STATE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:209 | region | Activities | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:330 | region.column | ACTIVITY_ID | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:347 | region.column | TYPE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:364 | region.column | NAME | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:381 | region.column | STATE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:398 | region.column | ERROR_MESSAGE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:415 | region.column | DUE_ON | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:435 | region.column | RETRY_COUNT | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:452 | region.column | START_TIME | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:472 | region.column | END_TIME | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:492 | region.column | BADGE_TEXT | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:509 | region.column | BADGE_STATE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:527 | region.action | Title Link | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:540 | region | Activity Audit | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:615 | region.column | CREATED_BY | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:632 | region.column | CREATED_ON | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:652 | region.column | ACTION | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:669 | region.column | DISPLAY_MSG | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:686 | region | Variables | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:766 | region.column | STATIC_ID | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:783 | region.column | LABEL | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:800 | region.column | DISPLAY_VALUE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:818 | region.action | Edit | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:847 | region | Edit Variable | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:887 | region | Parameters | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:965 | region.column | LABEL | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:982 | region.column | DISPLAY_VALUE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:999 | region | History | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1074 | region.column | CREATED_BY | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1091 | region.column | CREATED_ON | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1111 | region.column | ACTION | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1128 | region.column | DISPLAY_MSG | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1145 | region | Workflow Diagram | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1187 | region | Buttons | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1229 | item | P19_WORKFLOW_ID | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1259 | item | P19_ACTIVITY_ID | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1289 | item | P19_VARIABLE_ID | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1319 | item | P19_VARIABLE_LABEL | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1368 | item | P19_CURRENT_VALUE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1398 | item | P19_NEW_VALUE | P19.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00019.yaml:1457 | button | CANCEL_ACTIVITY_AUDIT | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1483 | button | CANCEL_EDIT_VARIABLE | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1509 | button | UPDATE_VARIABLE | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1537 | button | CANCEL | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1563 | button | SUSPEND | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1601 | button | RESUME | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1639 | button | TERMINATE | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1677 | button | RETRY | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2081 | process | Update Variable | P19.update-variable | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:2114 | process | Suspend | P19.suspend | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:2140 | process | Resume | P19.resume | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:2166 | process | Terminate | P19.terminate | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:2192 | process | Retry | P19.retry | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00019.yaml:2218 | process | Close Dialog | P19.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00019.yaml:1716 | dynamic-action | Activity Audit | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1732 | dynamic-action.action | Open Region | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1747 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1770 | dynamic-action.action | Refresh | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1785 | dynamic-action | Cancel Activity Audit | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1801 | dynamic-action.action | Close Region | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1816 | dynamic-action | Edit Variable | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1833 | dynamic-action.action | Open Region | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1848 | dynamic-action.action | Disable | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1863 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1886 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1909 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1933 | dynamic-action.action | Set Focus | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1949 | dynamic-action | Cancel Edit Variable | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1965 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:1987 | dynamic-action.action | Close Region | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2002 | dynamic-action | Cancel Dialog | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2018 | dynamic-action.action | Cancel Dialog | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2029 | dynamic-action | Disable/Enable Update Button | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2050 | dynamic-action.action | Enable | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00019.yaml:2065 | dynamic-action.action | Disable | P19.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:3 | page | Tasks | P21.page | ⚠️ | Participant-scoped My Tasks; see A12. Rendering stays in the frontend. |
| export/f101/readable/application/pages/p00021.yaml:40 | region | Breadcrumb | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:83 | region | My Tasks - Smart Filters | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:127 | region.facet | P21_SEARCH | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:146 | region.facet | P21_DUE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:189 | region.facet | P21_TYPE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:234 | region.facet | P21_CATEGORY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:279 | region.facet | P21_PRIORITY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:324 | region.facet | P21_STATE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:369 | region.facet | P21_OUTCOME | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:414 | region.facet | P21_APPLICATION | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:459 | region.facet | P21_INITIATOR | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:504 | region.facet | P21_INITIATED | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:548 | region.filter | P21_SEARCH | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:567 | region.filter | P21_DUE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:605 | region.filter | P21_TYPE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:645 | region.filter | P21_CATEGORY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:685 | region.filter | P21_PRIORITY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:725 | region.filter | P21_STATE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:765 | region.filter | P21_OUTCOME | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:805 | region.filter | P21_APPLICATION | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:845 | region.filter | P21_INITIATOR | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:885 | region.filter | P21_INITIATED | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:923–936 | region | My Tasks - Report | P21.page | ⚠️ | `TaskService.list` scopes results to participants; exact APEX engine visibility is an assumption (A12). |
| export/f101/readable/application/pages/p00021.yaml:1046 | region.action | Title | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1058 | region.action | Claim | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1086 | region.action | Approve | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1114 | region.action | Reject | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1143 | item | P21_TASK_ID | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1173 | item | P21_SORT_BY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1238 | item | P21_SHOW_EXPIRED | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1293 | dynamic-action | Show Success Message | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1309 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1326 | dynamic-action | Claim | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1343 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1366 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1388 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1405 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1420 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1435 | dynamic-action | Approve | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1452 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1475 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1497 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1514 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1529 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1544 | dynamic-action | Reject | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1561 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1584 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1606 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1623 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1638 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1653 | dynamic-action | Refresh - My Tasks - Report | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1669 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1684 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1699 | dynamic-action | Refresh - My Tasks - Report | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1716 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00021.yaml:1731 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00022.yaml:3 | page | Quick Edit | P22.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p00022.yaml:41 | region | Breadcrumb | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:84 | region | Quick Edit | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:184 | region.saved-report | Primary Report | P22.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p00022.yaml:191 | region.column | APEX$ROW_ACTION | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:200 | region.column | APEX$ROW_SELECTOR | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:214 | region.column | EMPLOYEE_ID | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:261 | region.column | FIRST_NAME | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:316 | region.column | LAST_NAME | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:371 | region.column | EMAIL | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:426 | region.column | PHONE_NUMBER | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:481 | region.column | HIRE_DATE | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:536 | region.column | JOB_ID | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:592 | region.column | SALARY | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:642 | region.column | COMMISSION_PCT | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:689 | region.column | MANAGER_ID | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:744 | region.column | DEPARTMENT_ID | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:839 | process | Quick Edit - Save Interactive Grid Data | P22.quick-edit-save-interactive-grid-data | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p09999.yaml:3 | page | Login Page | P9999.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p09999.yaml:41 | region | HR APP | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:83 | item | P9999_USERNAME | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:144 | item | P9999_PASSWORD | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:198 | item | P9999_REMEMBER | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:252 | button | LOGIN | P9999.page | ➖ | Presentation only. |
| export/f101/readable/application/pages/p09999.yaml:281 | process | Login | P9999.login | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/pages/p09999.yaml:303 | process.parameter | p_username | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:320 | process.parameter | p_password | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:337 | process.parameter | p_set_persistent_auth | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:353 | process | Set Username Cookie | P9999.set-username-cookie | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p09999.yaml:375 | process.parameter | p_username | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:393 | process.parameter | p_consent | P9999.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p09999.yaml:410 | process | Get Username Cookie | P9999.get-username-cookie | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p09999.yaml:429 | process | Clear Page(s) Cache | P9999.clear-page-s-cache | ➖ | Frontend presentation / APEX session UI only. |
| export/f101/readable/application/pages/p00002.yaml:176 | lov | MANAGERS | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:217 | lov | DEPARTMENTS | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:349 | authorization | Must Not Be Public User | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00002.yaml:609 | lov | JOBS | P2.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:525 | lov | JOBS | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:704 | lov | MANAGERS | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:768 | lov | DEPARTMENTS | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:859 | authorization | Must Not Be Public User | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:895 | authorization | Must Not Be Public User | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00003.yaml:931 | authorization | Must Not Be Public User | P3.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:383 | lov | JOBS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:469 | lov | MANAGERS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:505 | lov | DEPARTMENTS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00005.yaml:1059 | lov | MANAGERS | P5.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:271 | lov | (inline) P6_REGION_NAME | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:318 | lov | (inline) P6_COUNTRY_ID | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:387 | lov | (inline) P6_CITY | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:434 | lov | (inline) P6_STATE_PROVINCE | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00006.yaml:728 | lov | (inline) P6_ORDER_BY | P6.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2021 | lov | (inline) P7_NEW_OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2083 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2384 | lov | (inline) P7_POTENTIAL_OWNER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00007.yaml:2448 | lov | (inline) P7_PARAMETER | P7.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:342 | lov | JOBS | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00010.yaml:437 | lov | DEPARTMENTS | P10.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:280 | lov | (inline) P11_CITY | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:327 | lov | (inline) P11_STATE_PROVINCE | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:374 | lov | (inline) P11_COUNTRY_ID | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00011.yaml:421 | lov | (inline) P11_DEPARTMENT_NAME | P11.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:283 | lov | MANAGERS | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:347 | lov | LOCATIONS | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:438 | authorization | Must Not Be Public User | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:474 | authorization | Must Not Be Public User | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00013.yaml:510 | authorization | Must Not Be Public User | P13.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:463 | lov | COUNTRIES | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:668 | authorization | Must Not Be Public User | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:704 | authorization | Must Not Be Public User | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00014.yaml:740 | authorization | Must Not Be Public User | P14.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:168 | lov | EMPLOYEES | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00015.yaml:621 | authorization | Must Not Be Public User | P15.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:223 | lov | EMPLOYEES | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:410 | lov | (inline) P16_REASON | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:634 | authorization | Must Not Be Public User | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:671 | authorization | Must Not Be Public User | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:739 | authorization | Must Not Be Public User | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:776 | authorization | Must Not Be Public User | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00016.yaml:813 | authorization | Must Not Be Public User | P16.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:159 | lov | (inline) P18_TYPE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:205 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:249 | lov | (inline) P18_APPLICATION | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:294 | lov | (inline) P18_INITIATOR | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:344 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:442 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:566 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00018.yaml:994 | lov | (inline) P18_SORT_BY | P18.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:165 | lov | UNIFIED_TASK_LIST.LOV.DUE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:204 | lov | UNIFIED_TASK_LIST.LOV.TYPE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:248 | lov | (inline) P21_CATEGORY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:294 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:339 | lov | UNIFIED_TASK_LIST.LOV.STATE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:383 | lov | (inline) P21_OUTCOME | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:428 | lov | (inline) P21_APPLICATION | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:473 | lov | (inline) P21_INITIATOR | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:523 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:585 | lov | UNIFIED_TASK_LIST.LOV.DUE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:619 | lov | UNIFIED_TASK_LIST.LOV.TYPE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:699 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:739 | lov | UNIFIED_TASK_LIST.LOV.STATE | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:903 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00021.yaml:1212 | lov | (inline) P21_SORT_BY | P21.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:559 | lov | JOBS | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:712 | lov | MANAGERS | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/pages/p00022.yaml:767 | lov | DEPARTMENTS | P22.page | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:2 | lov | MANAGERS | LOV.managers | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:27 | lov | LOCATIONS | LOV.locations | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:55 | lov | COUNTRIES | LOV.countries | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:75 | lov | EMPLOYEES | LOV.employees | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:100 | lov | JOBS | LOV.jobs | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:120 | lov | DEPARTMENTS | LOV.departments | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f101/readable/application/shared_components/lovs.yaml:140 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | LOV.unified-task-list-lov-priority | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:162 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | LOV.workflow-console-lov-workflow-state | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:184 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | LOV.workflow-console-lov-initiated | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:196 | lov.entry | Last hour | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:203 | lov.entry | Last 24 hours | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:210 | lov.entry | Last 7 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:217 | lov.entry | Last 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:224 | lov.entry | Older than 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:231 | lov | UNIFIED_TASK_LIST.LOV.DUE | LOV.unified-task-list-lov-due | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:243 | lov.entry | Overdue | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:250 | lov.entry | Next hour | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:257 | lov.entry | Next 24 hours | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:264 | lov.entry | Next 7 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:271 | lov.entry | Next 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:278 | lov.entry | More than 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:285 | lov | UNIFIED_TASK_LIST.LOV.TYPE | LOV.unified-task-list-lov-type | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:307 | lov | UNIFIED_TASK_LIST.LOV.STATE | LOV.unified-task-list-lov-state | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:329 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | LOV.unified-task-list-lov-initiated | ⚠️ | Server exposes report filters rather than Oracle engine LOV queries (A13). |
| export/f101/readable/application/shared_components/lovs.yaml:341 | lov.entry | Last hour | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:348 | lov.entry | Last 24 hours | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:355 | lov.entry | Last 7 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:362 | lov.entry | Last 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/lovs.yaml:369 | lov.entry | Older than 30 days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/authorizations.yaml:2 | authorization | Admin Auth Scheme | AUTHZ.admin-auth-scheme | ⚠️ | Roles mapped to cumulative target roles (A2). |
| export/f101/readable/application/shared_components/authorizations.yaml:20 | authorization | User Auth Scheme | AUTHZ.user-auth-scheme | ⚠️ | Roles mapped to cumulative target roles (A2). |
| export/f101/readable/application/shared_components/acl_roles.yaml:2 | acl-role | Admin Role | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/acl_roles.yaml:13 | acl-role | User Role | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/authentications.yaml:2 | authentication | No Authentication | AUTHN.no-authentication | ⚠️ | Public routes limited to the f101 public reads (A7/A19). |
| export/f101/readable/application/shared_components/authentications.yaml:20 | authentication | Oracle APEX Accounts | AUTHN.oracle-apex-accounts | ⚠️ | BCrypt account storage and stateless Spring Security JWT replace APEX Accounts. |
| export/f101/readable/application/shared_components/authentications.yaml:40 | authentication | JWT | AUTHN.jwt | ⚠️ | Spring JWT issuer replaces the unused APEX sentry. |
| export/f101/readable/application/shared_components/lists.yaml:2 | list | Navigation Menu | LIST.navigation-menu | ⚠️ | Role-filtered navigation descriptor; rendering is frontend only. |
| export/f101/readable/application/shared_components/lists.yaml:14 | list.entry | Charts | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:42 | list.entry | Job Titles | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:69 | list.entry | Locations | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:97 | list.entry | Requests | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:125 | list.entry | Calendar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:153 | list.entry | Quick Edit | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:181 | list.entry | Home | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:206 | list.entry | Employees | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:234 | list.entry | Hierarchy | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:262 | list.entry | Departments | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:289 | list.entry | Workflows | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:320 | list.entry | Tasks | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:351 | list | Navigation Bar | LIST.navigation-bar | ⚠️ | Role-filtered navigation descriptor; rendering is frontend only. |
| export/f101/readable/application/shared_components/lists.yaml:363 | list.entry | Install App | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:387 | list.entry | &APP_USER. | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:411 | list.entry | --- | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/lists.yaml:435 | list.entry | Sign Out | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:2 | breadcrumb | Breadcrumb | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:8 | breadcrumb.entry | Charts | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:25 | breadcrumb.entry | &P5_FIRST_NAME. &P5_LAST_NAME. | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:39 | breadcrumb.entry | Job Titles | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:53 | breadcrumb.entry | Locations | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:70 | breadcrumb.entry | Requests | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:84 | breadcrumb.entry | Calendar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:101 | breadcrumb.entry | Quick Edit | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:118 | breadcrumb.entry | Home | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:132 | breadcrumb.entry | Employees | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:146 | breadcrumb.entry | Hierarchy | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:163 | breadcrumb.entry | Departments | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:177 | breadcrumb.entry | Workflows | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/breadcrumbs.yaml:194 | breadcrumb.entry | Tasks | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/build_options.yaml:2 | build-option | Commented Out | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/app_static_files.yaml:2 | static-file | icons/app-icon-32.png | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/app_static_files.yaml:11 | static-file | icons/app-icon-192.png | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/app_static_files.yaml:20 | static-file | icons/app-icon-512.png | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/app_static_files.yaml:29 | static-file | icons/app-icon-256-rounded.p | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/app_static_files.yaml:38 | static-file | icons/app-icon-144-rounded.p | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/task_definitions.yaml:2 | task-definition | Request Approval | TASK.request-approval | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| export/f101/readable/application/shared_components/task_definitions.yaml:33 | task-definition.parameter | 1. Employee | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:49 | task-definition.parameter | 2. Reason | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:65 | task-definition.parameter | 3. Start Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:81 | task-definition.parameter | 4. End Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:98 | task-definition.participant | Potential Owner | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:107 | task-definition.participant | Business Administrator | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:116 | task-definition.participant | Business Administrator | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:125 | task-definition.participant | Potential Owner | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:134 | task-definition.participant | Potential Owner | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/task_definitions.yaml:143 | task-definition.participant | Business Administrator | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:2 | workflow | Request Workflow | WF.request-workflow | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| export/f101/readable/application/shared_components/workflows.yaml:12 | workflow.parameter | Request Subject | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:26 | workflow.parameter | Request ID | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:41 | workflow.version | Version 1.4 | WF.request-workflow.f101.version-1-4 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| export/f101/readable/application/shared_components/workflows.yaml:50 | workflow.version.activity | Start | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:66 | workflow.version.activity.connection | Start | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:76 | workflow.version.activity | Request Submitted | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:100 | workflow.version.activity.connection | Evaluate days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:110 | workflow.version.activity | More than 1 day ? | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:141 | workflow.version.activity.connection | FALSE | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:152 | workflow.version.activity.connection | TRUE | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:163 | workflow.version.activity | Request Under Review | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:187 | workflow.version.activity.connection | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:197 | workflow.version.activity | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:235 | workflow.version.activity.connection | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:246 | workflow.version.activity.parameter | 1. Employee | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:255 | workflow.version.activity.parameter | 2. Reason | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:264 | workflow.version.activity.parameter | 3. Start Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:273 | workflow.version.activity.parameter | 4. End Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:282 | workflow.version.activity | Approved ? | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:304 | workflow.version.activity.connection | REJECTED | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:316 | workflow.version.activity.connection | APPROVED | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:328 | workflow.version.activity | Request Approved | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:352 | workflow.version.activity.connection | Request Approved | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:362 | workflow.version.activity | Request Rejected | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:386 | workflow.version.activity.connection | Request Rejected | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:396 | workflow.version.activity | End | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:415 | workflow.version.variable | Task Outcome | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:430 | workflow.version.participant | Workflow Administrator | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:440 | workflow.version.participant | Workflow Owner | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:450 | workflow.version | Version 1.3 | WF.request-workflow.f101.version-1-3 | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| export/f101/readable/application/shared_components/workflows.yaml:459 | workflow.version.activity | Start | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:475 | workflow.version.activity.connection | Start | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:485 | workflow.version.activity | Request Submitted | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:509 | workflow.version.activity.connection | Evaluate days | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:519 | workflow.version.activity | More than 1 day ? | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:550 | workflow.version.activity.connection | FALSE | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:561 | workflow.version.activity.connection | TRUE | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:572 | workflow.version.activity | Request Under Review | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:596 | workflow.version.activity.connection | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:606 | workflow.version.activity | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:644 | workflow.version.activity.connection | Manual Approval | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:655 | workflow.version.activity.parameter | 1. Employee | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:664 | workflow.version.activity.parameter | 2. Reason | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:673 | workflow.version.activity.parameter | 3. Start Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:682 | workflow.version.activity.parameter | 4. End Date | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:691 | workflow.version.activity | Approved ? | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:713 | workflow.version.activity.connection | REJECTED | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:725 | workflow.version.activity.connection | APPROVED | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:737 | workflow.version.activity | Request Approved | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:761 | workflow.version.activity.connection | Request Approved | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:771 | workflow.version.activity | Request Rejected | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:795 | workflow.version.activity.connection | Request Rejected | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:805 | workflow.version.activity | End | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:824 | workflow.version.variable | Task Outcome | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:839 | workflow.version.participant | Workflow Administrator | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/workflows.yaml:849 | workflow.version.participant | Workflow Owner | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/shared_components/plugins.yaml:2 | plugin | Avatar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:431 | plugin | Badge | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:785 | plugin | Button | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:980 | plugin | Comments | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:1642 | plugin | Content Row | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:3102 | plugin | Media List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/plugins.yaml:4021 | plugin | Timeline | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/breadcrumb_templates.yaml:2 | theme.breadcrumb-template | Breadcrumb | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/button_templates.yaml:2 | theme.button-template | Icon | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/button_templates.yaml:57 | theme.button-template | Text | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/button_templates.yaml:75 | theme.button-template | Text with Icon | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:2 | theme.classic-report-template | Alerts | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:66 | theme.classic-report-template | Badge List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:373 | theme.classic-report-template | Cards | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:800 | theme.classic-report-template | Comments | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:931 | theme.classic-report-template | Content Row | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1138 | theme.classic-report-template | Contextual Info | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1236 | theme.classic-report-template | Media List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1533 | theme.classic-report-template | Search Results | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1634 | theme.classic-report-template | Standard | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1847 | theme.classic-report-template | Timeline | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:1969 | theme.classic-report-template | Value Attribute Pairs - Colu | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml:2159 | theme.classic-report-template | Value Attribute Pairs - Row | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:2 | theme.field-template | Hidden | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:41 | theme.field-template | Optional | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:81 | theme.field-template | Optional - Above | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:120 | theme.field-template | Optional - Floating | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:159 | theme.field-template | Required | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:245 | theme.field-template | Required - Above | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/field_templates.yaml:331 | theme.field-template | Required - Floating | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/legacy_calendar_templates.yaml:2 | theme.legacy-calendar-template | Calendar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:2 | theme.list-template | Top Navigation Tabs | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:140 | theme.list-template | Top Navigation Mega Menu | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:409 | theme.list-template | Wizard Progress | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:532 | theme.list-template | Menu Bar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:658 | theme.list-template | Badge List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:981 | theme.list-template | Media List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:1252 | theme.list-template | Side Navigation Menu | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:1496 | theme.list-template | Top Navigation Menu | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:1622 | theme.list-template | Navigation Bar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:1700 | theme.list-template | Cards | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:2145 | theme.list-template | Tabs | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:2315 | theme.list-template | Menu Popup | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/list_templates.yaml:2406 | theme.list-template | Links List | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:2 | theme.page-template | Drawer | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:313 | theme.page-template | Marquee | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:729 | theme.page-template | Modal Dialog | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:963 | theme.page-template | Login | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:1233 | theme.page-template | Wizard Modal Dialog | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:1464 | theme.page-template | Left Side Column | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:1856 | theme.page-template | Right Side Column | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:2252 | theme.page-template | Left and Right Side Columns | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:2666 | theme.page-template | Minimal (No Navigation) | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/page_templates.yaml:3040 | theme.page-template | Standard | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/popup_lov_templates.yaml:2 | theme.popup-lov-template | Search Dialog | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2 | theme.region-template | Alert | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:259 | theme.region-template | Blank with Attributes | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:276 | theme.region-template | Blank with Attributes (No Grid) | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:293 | theme.region-template | Buttons Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:402 | theme.region-template | Cards Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:494 | theme.region-template | Carousel Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:964 | theme.region-template | Collapsible | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:1505 | theme.region-template | Content Block | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:1708 | theme.region-template | Hero | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:1865 | theme.region-template | Image | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2174 | theme.region-template | Inline Dialog | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2351 | theme.region-template | Inline Drawer | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2534 | theme.region-template | Inline Popup | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2789 | theme.region-template | Interactive Report | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2852 | theme.region-template | Item Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:2963 | theme.region-template | Login | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:3055 | theme.region-template | Search Results Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:3187 | theme.region-template | Standard | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:3715 | theme.region-template | Tabs Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:3837 | theme.region-template | Title Bar | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/region_templates.yaml:3954 | theme.region-template | Wizard Container | — | ➖ | Presentation only. |
| export/f101/readable/application/shared_components/theme_42/universal_theme.yaml:3 | theme.theme | Universal Theme | — | ➖ | Presentation only. |
| export/f101/readable/application/page_groups.yaml:2 | page-group | Administration | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/supporting_objects/substitutions.yaml:2 | supporting-object.substitutions | APP_NAME | — | — | See parent unit; no independent backend target verified. |
| export/f101/readable/application/supporting_objects/supporting_objects.yaml:2 | supporting-object.supporting-objects |  | — | — | See parent unit; no independent backend target verified. |
| export/f102/readable/application/f102.yaml:3 | application | HR APP | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:117 | application.substitution | APP_NAME | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:126 | application.component-setting | NATIVE_DISPLAY_SELECTOR | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:135 | application.component-setting | NATIVE_OPEN_AI_ASSISTANT | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:144 | application.component-setting | NATIVE_DATE_PICKER_APEX | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:159 | application.component-setting | NATIVE_GEOCODED_ADDRESS | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:175 | application.component-setting | NATIVE_MAP_REGION | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:184 | application.component-setting | NATIVE_ADFBC | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:193 | application.component-setting | NATIVE_GEOCODING | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:205 | application.component-setting | NATIVE_SINGLE_CHECKBOX | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:218 | application.component-setting | NATIVE_IR | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:227 | application.component-setting | NATIVE_SELECT_MANY | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:239 | application.component-setting | NATIVE_COLOR_PICKER | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:252 | application.component-setting | NATIVE_STAR_RATING | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/f102.yaml:265 | application.component-setting | NATIVE_YES_NO | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00000.yaml:3 | page | Global Page | P0.page | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00001.yaml:3 | page | Home | P1.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00001.yaml:40 | region | Employees Distribution by Department | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:117 | region.series | Employee Distribution | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:147 | region | Salary Growth Over the Years by Department | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:228 | region.series | Shipping | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:306 | region.series | Sales | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:384 | region.series | IT | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:462 | region.series | Purchasing | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:540 | region.series | Finance | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:619 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:642 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:667 | region | Employees Distribution by Job Title | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:744 | region.series | Employee Distribution | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:776 | region | KPI Cards | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:889 | region | Salary Distribution by Department | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:966 | region.series | Salary Distribution | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:1004 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:1026 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:1052 | region | Employees by Hire Date | P1.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00001.yaml:1131 | region.series | Employee | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:1173 | region.axis | x | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00001.yaml:1196 | region.axis | y | P1.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00002.yaml:3 | page | Employees | P2.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00002.yaml:40 | region | Employees | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:161 | region.saved-report | Primary Report | P2.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00002.yaml:168 | region.column | MANAGER_ID | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:209 | region.column | DEPARTMENT_ID | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:250 | region.column | DETAILS | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:300 | region.column | EDIT | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:350 | region.column | EMPLOYEE_ID | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:391 | region.column | FIRST_NAME | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:432 | region.column | LAST_NAME | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:473 | region.column | EMAIL | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:514 | region.column | PHONE_NUMBER | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:555 | region.column | HIRE_DATE | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:600 | region.column | JOB_ID | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:641 | region.column | SALARY | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:685 | region.column | COMMISSION_PCT | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:772 | region | Breadcrumb | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:816 | button | CREATE | P2.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00002.yaml:848 | dynamic-action | Edit Report - Dialog Closed | P2.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00002.yaml:864 | dynamic-action.action | Refresh | P2.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:3 | page | Employee Form | P3.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00003.yaml:44 | region | Employee Form | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:93 | region | Buttons | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:132 | item | P3_EMPLOYEE_ID | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:184 | item | P3_FIRST_NAME | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:244 | item | P3_LAST_NAME | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:304 | item | P3_EMAIL | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:364 | item | P3_PHONE_NUMBER | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:424 | item | P3_HIRE_DATE | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:486 | item | P3_JOB_ID | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:550 | item | P3_SALARY | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:608 | item | P3_COMMISSION_PCT | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:665 | item | P3_MANAGER_ID | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:729 | item | P3_DEPARTMENT_ID | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:794 | button | CANCEL | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:820 | button | DELETE | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:857 | button | SAVE | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:890 | button | CREATE | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:952 | process | Initialize form Employee Form | P3.initialize-form-employee-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00003.yaml:965 | process | Process form Employee Form | P3.process-form-employee-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00003.yaml:987 | process | Close Dialog | P3.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00003.yaml:924 | dynamic-action | Cancel Dialog | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00003.yaml:940 | dynamic-action.action | Cancel Dialog | P3.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:3 | page | Employee Hierarchy | P4.page | ⚠️ | Hierarchy rebuilt from base rows (A18). |
| export/f102/readable/application/pages/p00004.yaml:40 | region | Breadcrumb | P4.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00004.yaml:83 | region | Hierarchy | P4.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00004.yaml:164 | button | CONTRACT_ALL | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:188 | button | EXPAND_ALL | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:213 | dynamic-action | CONTRACT_ALL | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:229 | dynamic-action.action | Collapse Tree | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:244 | dynamic-action | EXPAND_ALL | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00004.yaml:260 | dynamic-action.action | Expand Tree | P4.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00005.yaml:3 | page | Employee Details | P5.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00005.yaml:40 | region | Employee | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:80 | region | Details | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:168 | region.column | EMPLOYEE_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:200 | region.column | FIRST_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:232 | region.column | LAST_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:264 | region.column | EMAIL | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:296 | region.column | PHONE_NUMBER | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:328 | region.column | HIRE_DATE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:363 | region.column | JOB_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:399 | region.column | SALARY | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:434 | region.column | COMMISSION_PCT | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:449 | region.column | MANAGER_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:485 | region.column | DEPARTMENT_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:521 | region | Breadcrumb | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:566 | region | Region Display Selector | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:606 | region | Job History | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:709 | region.column | JOB_TITLE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:741 | region.column | DEPARTMENT_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:773 | region.column | START_DATE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:808 | region.column | END_DATE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:843 | region.column | YEARS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:875 | region | Department | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:975 | region.column | DEPARTMENT_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1007 | region.column | DEPARTMENT_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1039 | region.column | MANAGER_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1075 | region.column | STREET_ADDRESS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1107 | region.column | POSTAL_CODE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1139 | region.column | CITY | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1171 | region.column | STATE_PROVINCE | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1203 | region.column | COUNTRY_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1235 | region.column | REGION_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1267 | region | Hierarchy | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1366 | item | P5_EMPLOYEE_ID | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1396 | item | P5_FIRST_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1426 | item | P5_LAST_NAME | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1457 | button | Up | P5.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00005.yaml:1519 | process | Select First and Last Name | P5.select-first-and-last-name | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00005.yaml:1489 | dynamic-action | Expand Tree | P5.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00005.yaml:1502 | dynamic-action.action | Expand Tree | P5.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00006.yaml:3 | page | Departments | P6.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00006.yaml:40 | region | Breadcrumb | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:83 | region | Search Results | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:189 | region.action | Full Card | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:205 | region | Search | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:256 | region.facet | P6_REGION_NAME | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:303 | region.facet | P6_COUNTRY_ID | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:350 | region.facet | P6_SEARCH | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:372 | region.facet | P6_CITY | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:419 | region.facet | P6_STATE_PROVINCE | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:467 | region.filter | P6_REGION_NAME | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:506 | region.filter | P6_COUNTRY_ID | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:545 | region.filter | P6_SEARCH | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:567 | region.filter | P6_CITY | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:606 | region.filter | P6_STATE_PROVINCE | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:645 | region | Button Bar | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:689 | item | P6_ORDER_BY | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:755 | button | RESET | P6.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3 | page | Task Details | P7.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:43 | region | Subject | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:118 | region | Overview | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:211 | region.column | CATEGORY | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:243 | region.column | INITIATED | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:278 | region.column | INITIATOR | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:310 | region.column | OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:342 | region.column | PRIORITY | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:374 | region.column | DUE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:409 | region.column | OUTCOME | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:441 | region | Details | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:529 | region.column | PARAM_LABEL | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:563 | region.column | PARAM_VALUE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:595 | region | Edit Task | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:635 | region | Delegate | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:687 | region | Priority | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:739 | region | Due | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:791 | region | Request Information | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:843 | region | Submit Information | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:895 | region | Invite Participant | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:947 | region | Remove Participant | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:999 | region | Cancel Task | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1056 | region | Edit Parameters | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1108 | region | Comments | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1212 | region.column | USER_ICON | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1244 | region.column | ICON_MODIFIER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1276 | region.column | USER_NAME | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1311 | region.column | COMMENT_TEXT | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1347 | region.column | COMMENT_DATE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1384 | region.column | COMMENT_MODIFIERS | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1416 | region.column | ACTIONS | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1448 | region.column | ATTRIBUTE_1 | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1480 | region.column | ATTRIBUTE_2 | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1512 | region.column | ATTRIBUTE_3 | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1544 | region.column | ATTRIBUTE_4 | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1576 | region.column | COLUMN_CSS_CLASS | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1608 | region | History | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1650 | region | History | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1748 | region.column | EVENT_TYPE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1780 | region.column | EVENT_TIMESTAMP | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1817 | region.column | EVENT_CREATOR | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1849 | region.column | DISPLAY_MSG | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1881 | region | Buttons | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1923 | item | P7_TASK_ID | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1953 | item | P7_SUCCESS_MESSAGE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:1983 | item | P7_NEW_OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2047 | item | P7_NEW_PRIORITY | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2107 | item | P7_NEW_DUE_DATE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2173 | item | P7_REQUEST_TEXT | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2231 | item | P7_SUBMIT_TEXT | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2289 | item | P7_NEW_POTENTIAL_OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2346 | item | P7_POTENTIAL_OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2410 | item | P7_PARAMETER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2476 | item | P7_NEW_VALUE | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2533 | item | P7_ALL_COMMENTS | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2592 | item | P7_COMMENT_TEXT | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2651 | item | P7_ALL_HISTORY | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2714 | button | RELEASE | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2755 | button | OPEN_DELEGATE_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2794 | button | OPEN_PRIORITY_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2833 | button | OPEN_DUE_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2872 | button | OPEN_REQUEST_INFORMATION_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2911 | button | OPEN_SUBMIT_INFORMATION_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2950 | button | OPEN_INVITE_PARTICIPANT_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:2989 | button | OPEN_REMOVE_PARTICIPANT_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3028 | button | OPEN_CANCEL_TASK_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3067 | button | RENEW | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3108 | button | OPEN_EDIT_PARAMETERS_DIALOG | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3148 | button | DELEGATE | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3176 | button | SET_PRIORITY | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3204 | button | SET_DUE | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3232 | button | REQUEST_INFORMATION | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3260 | button | SUBMIT_INFORMATION | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3288 | button | INVITE_PARTICIPANT | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3316 | button | REMOVE_PARTICIPANT | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3344 | button | CANCEL_TASK | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3374 | button | UPDATE_PARAMETER | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3402 | button | ADD_COMMENT | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3429 | button | CANCEL | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3455 | button | CLAIM | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3491 | button | REJECT | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3531 | button | APPROVE | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:4047 | validation | New Potential Owner | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:4068 | validation | New Value | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:4090 | process | Claim | P7.claim | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4113 | process | Approve | P7.approve | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4139 | process | Reject | P7.reject | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4165 | process | Release | P7.release | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4191 | process | Delegate | P7.delegate | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4218 | process | Change Priority | P7.change-priority | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4245 | process | Change Due Date | P7.change-due-date | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4272 | process | Request Information | P7.request-information | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f102/readable/application/pages/p00007.yaml:4299 | process | Submit Information | P7.submit-information | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f102/readable/application/pages/p00007.yaml:4326 | process | Invite Participant | P7.invite-participant | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f102/readable/application/pages/p00007.yaml:4353 | process | Remove Participant | P7.remove-participant | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f102/readable/application/pages/p00007.yaml:4380 | process | Cancel Task | P7.cancel-task | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00007.yaml:4406 | process | Renew Task | P7.renew-task | ❌ | Pending: no Expired/Errored task lifecycle or renewal deadline in the active definition (A12). |
| export/f102/readable/application/pages/p00007.yaml:4433 | process | Update Parameter | P7.update-parameter | ⚠️ | Exported operation with application-side guards and persistence; no APEX runtime (A12). |
| export/f102/readable/application/pages/p00007.yaml:4461 | process | Set Success Message | P7.set-success-message | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00007.yaml:4482 | process | Close Dialog | P7.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00007.yaml:4508 | branch | Reload Dialog | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:3571 | dynamic-action | Delegate | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3587 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3602 | dynamic-action | Change Priority | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3618 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3633 | dynamic-action | Change Due Date | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3649 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3664 | dynamic-action | Request Information | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3680 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3695 | dynamic-action | Submit Information | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3711 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3726 | dynamic-action | Invite Participant | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3742 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3757 | dynamic-action | Remove Participant | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3773 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3788 | dynamic-action | Open Cancel Task Dialog | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3804 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3819 | dynamic-action | Edit Parameters | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3835 | dynamic-action.action | Open Region | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3850 | dynamic-action | Refresh - Comments | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3867 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3882 | dynamic-action | Refresh - History | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3899 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3914 | dynamic-action | Add Comment | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3934 | dynamic-action.action | Execute Server-side Code | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3957 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3972 | dynamic-action.action | Clear | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:3988 | dynamic-action.action | Set Focus | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:4004 | dynamic-action.action | Refresh | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:4019 | dynamic-action | Cancel | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00007.yaml:4035 | dynamic-action.action | Cancel Dialog | P7.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00008.yaml:3 | page | Job Titles | P8.page | ⚠️ | Uses the proposed reconstructed view (A5). |
| export/f102/readable/application/pages/p00008.yaml:40 | region | Region Display Selector | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:80 | region | Current Employees | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:181 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00008.yaml:188 | region.column | EMPLOYEE_ID | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:235 | region.column | FIRST_NAME | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:290 | region.column | LAST_NAME | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:345 | region.column | JOB_ID | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:379 | region.column | SALARY | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:429 | region.column | HIRE_DATE | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:484 | region.column | EMAIL | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:577 | region | Breadcrumb | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:620 | region | Job Titles | P8.job-titles-grid | ⚠️ | Uses the proposed reconstructed view (A5). |
| export/f102/readable/application/pages/p00008.yaml:709 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00008.yaml:716 | region.column | JOB_ID | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:771 | region.column | JOB_TITLE | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:826 | region.column | CURRENT_EMPLOYEES | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:873 | region.column | PAST_EMPLOYEES | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:920 | region.column | MIN_SALARY | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:970 | region.column | AVG_SALARY | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1020 | region.column | MAX_SALARY | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1108 | region | Past Employees | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1210 | region.saved-report | Primary Report | P8.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00008.yaml:1217 | region.column | EMPLOYEE_ID | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1264 | region.column | FIRST_NAME | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1319 | region.column | LAST_NAME | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1374 | region.column | EMAIL | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1429 | region.column | JOB_ID | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1463 | region.column | START_DATE | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00008.yaml:1518 | region.column | END_DATE | P8.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:3 | page | Locations | P11.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00011.yaml:40 | region | Breadcrumb | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:83 | region | Locations | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:168 | region.layer | Locations | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:214 | region | Search | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:265 | region.facet | P11_CITY | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:312 | region.facet | P11_STATE_PROVINCE | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:359 | region.facet | P11_COUNTRY_ID | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:406 | region.facet | P11_DEPARTMENT_NAME | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:453 | region.facet | P11_SEARCH | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:476 | region.filter | P11_CITY | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:515 | region.filter | P11_STATE_PROVINCE | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:554 | region.filter | P11_COUNTRY_ID | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:593 | region.filter | P11_DEPARTMENT_NAME | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:632 | region.filter | P11_SEARCH | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:654 | region | Button Bar | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:698 | button | RESET | P11.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:3 | page | Department Form | P13.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00013.yaml:43 | region | Department Form | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:92 | region | Buttons | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:131 | item | P13_DEPARTMENT_ID | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:183 | item | P13_DEPARTMENT_NAME | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:243 | item | P13_MANAGER_ID | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:307 | item | P13_LOCATION_ID | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:372 | button | CANCEL | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:398 | button | DELETE | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:435 | button | SAVE | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:468 | button | CREATE | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:530 | process | Initialize form Department Form | P13.initialize-form-department-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00013.yaml:543 | process | Process form Department Form | P13.process-form-department-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00013.yaml:565 | process | Close Dialog | P13.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00013.yaml:502 | dynamic-action | Cancel Dialog | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00013.yaml:518 | dynamic-action.action | Cancel Dialog | P13.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:3 | page | Location Form | P14.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00014.yaml:43 | region | Location Form | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:92 | region | Buttons | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:131 | item | P14_LOCATION_ID | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:183 | item | P14_STREET_ADDRESS | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:243 | item | P14_POSTAL_CODE | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:303 | item | P14_CITY | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:363 | item | P14_STATE_PROVINCE | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:423 | item | P14_COUNTRY_ID | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:487 | item | P14_LATITUDE | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:544 | item | P14_LONGITUDE | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:602 | button | CANCEL | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:628 | button | DELETE | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:665 | button | SAVE | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:698 | button | CREATE | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:760 | process | Initialize form Location Form | P14.initialize-form-location-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00014.yaml:773 | process | Process form Location Form | P14.process-form-location-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00014.yaml:795 | process | Close Dialog | P14.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00014.yaml:732 | dynamic-action | Cancel Dialog | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00014.yaml:748 | dynamic-action.action | Cancel Dialog | P14.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00015.yaml:3 | page | Requests | P15.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00015.yaml:40 | region | Requests | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:161 | region.saved-report | Primary Report | P15.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00015.yaml:168 | region.column | EMPLOYEE_ID | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:209 | region.column | REQUEST_ID | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:250 | region.column | START_DATE | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:295 | region.column | END_DATE | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:340 | region.column | REASON | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:381 | region.column | STATUS | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:465 | region | Breadcrumb | P15.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00015.yaml:509 | button | CREATE | P15.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00015.yaml:541 | dynamic-action | Edit Report - Dialog Closed | P15.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00015.yaml:557 | dynamic-action.action | Refresh | P15.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:3 | page | Request Form | P16.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00016.yaml:43 | region | Request Form | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:92 | region | Buttons | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:131 | item | P16_REQUEST_ID | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:183 | item | P16_EMPLOYEE_ID | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:247 | item | P16_START_DATE | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:309 | item | P16_END_DATE | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:371 | item | P16_REASON | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:435 | item | P16_STATUS | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:491 | item | P16_CREATED | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:544 | item | P16_UPDATED | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:598 | button | UPDATE-BEFORE-SUBMIT | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:632 | button | INSERT-BEFORE-SUBMIT | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:666 | button | CANCEL | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:692 | button | DELETE | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:729 | button | UPDATE | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:763 | button | INSERT | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:826 | process | Initialize Form | P16.initialize-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00016.yaml:839 | process | Process Form | P16.process-form | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00016.yaml:861 | process | Close Dialog | P16.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00016.yaml:879 | process | Request Workflow | P16.request-workflow | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00016.yaml:904 | process.parameter | Request Subject | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:930 | process.parameter | Request ID | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:798 | dynamic-action | Cancel Dialog | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00016.yaml:814 | dynamic-action.action | Cancel Dialog | P16.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00017.yaml:3 | page | Calendar | P17.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00017.yaml:40 | region | Breadcrumb | P17.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00017.yaml:83 | region | Calendar | P17.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:3 | page | Workflows | P18.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00018.yaml:40 | region | Breadcrumb | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:83 | region | Initiated by Me - Smart Filters | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:126 | region.facet | P18_SEARCH | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:145 | region.facet | P18_TYPE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:190 | region.facet | P18_STATE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:235 | region.facet | P18_APPLICATION | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:280 | region.facet | P18_INITIATOR | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:325 | region.facet | P18_INITIATED | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:369 | region.filter | P18_SEARCH | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:388 | region.filter | P18_TYPE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:428 | region.filter | P18_STATE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:468 | region.filter | P18_APPLICATION | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:508 | region.filter | P18_INITIATOR | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:548 | region.filter | P18_INITIATED | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:586 | region | My Workflows  - Report | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:696 | region.column | WORKFLOW_ID | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:713 | region.column | WORKFLOW_DEF_NAME | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:730 | region.column | WORKFLOW_DEF_APP_NAME | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:747 | region.column | TITLE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:764 | region.column | INITIATOR | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:781 | region.column | STATE_CODE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:798 | region.column | CREATED_ON | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:818 | region.column | CREATED_AGO | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:835 | region.column | CREATED_AGO_HOURS | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:852 | region.column | LAST_UPDATED_ON | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:872 | region.column | BADGE_TEXT | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:889 | region.column | BADGE_STATE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:907 | region.action | Title Link | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:925 | item | P18_WORKFLOW_ID | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:955 | item | P18_SORT_BY | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:1021 | dynamic-action | Refresh - Initiated by Me - Report | P18.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00018.yaml:1037 | dynamic-action.action | Refresh | P18.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00018.yaml:1052 | dynamic-action.action | Refresh | P18.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:3 | page | Workflow Form | P19.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:43 | region | Subject | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:125 | region.column | TITLE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:139 | region.column | WORKFLOW_DEF_NAME | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:153 | region.column | INITIATOR | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:167 | region.column | CREATED_AGO | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:181 | region.column | BADGE_TEXT | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:195 | region.column | BADGE_STATE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:209 | region | Activities | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:330 | region.column | ACTIVITY_ID | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:347 | region.column | TYPE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:364 | region.column | NAME | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:381 | region.column | STATE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:398 | region.column | ERROR_MESSAGE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:415 | region.column | DUE_ON | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:435 | region.column | RETRY_COUNT | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:452 | region.column | START_TIME | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:472 | region.column | END_TIME | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:492 | region.column | BADGE_TEXT | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:509 | region.column | BADGE_STATE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:527 | region.action | Title Link | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:540 | region | Activity Audit | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:615 | region.column | CREATED_BY | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:632 | region.column | CREATED_ON | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:652 | region.column | ACTION | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:669 | region.column | DISPLAY_MSG | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:686 | region | Variables | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:766 | region.column | STATIC_ID | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:783 | region.column | LABEL | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:800 | region.column | DISPLAY_VALUE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:818 | region.action | Edit | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:847 | region | Edit Variable | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:887 | region | Parameters | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:965 | region.column | LABEL | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:982 | region.column | DISPLAY_VALUE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:999 | region | History | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1074 | region.column | CREATED_BY | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1091 | region.column | CREATED_ON | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1111 | region.column | ACTION | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1128 | region.column | DISPLAY_MSG | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1145 | region | Workflow Diagram | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1187 | region | Buttons | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1229 | item | P19_WORKFLOW_ID | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1259 | item | P19_ACTIVITY_ID | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1289 | item | P19_VARIABLE_ID | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1319 | item | P19_VARIABLE_LABEL | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1368 | item | P19_CURRENT_VALUE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1398 | item | P19_NEW_VALUE | P19.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00019.yaml:1457 | button | CANCEL_ACTIVITY_AUDIT | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1483 | button | CANCEL_EDIT_VARIABLE | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1509 | button | UPDATE_VARIABLE | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1537 | button | CANCEL | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1563 | button | SUSPEND | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1601 | button | RESUME | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1639 | button | TERMINATE | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1677 | button | RETRY | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2081 | process | Update Variable | P19.update-variable | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:2114 | process | Suspend | P19.suspend | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:2140 | process | Resume | P19.resume | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:2166 | process | Terminate | P19.terminate | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:2192 | process | Retry | P19.retry | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00019.yaml:2218 | process | Close Dialog | P19.close-dialog | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00019.yaml:1716 | dynamic-action | Activity Audit | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1732 | dynamic-action.action | Open Region | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1747 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1770 | dynamic-action.action | Refresh | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1785 | dynamic-action | Cancel Activity Audit | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1801 | dynamic-action.action | Close Region | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1816 | dynamic-action | Edit Variable | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1833 | dynamic-action.action | Open Region | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1848 | dynamic-action.action | Disable | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1863 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1886 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1909 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1933 | dynamic-action.action | Set Focus | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1949 | dynamic-action | Cancel Edit Variable | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1965 | dynamic-action.action | Set Value | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:1987 | dynamic-action.action | Close Region | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2002 | dynamic-action | Cancel Dialog | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2018 | dynamic-action.action | Cancel Dialog | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2029 | dynamic-action | Disable/Enable Update Button | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2050 | dynamic-action.action | Enable | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00019.yaml:2065 | dynamic-action.action | Disable | P19.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:3 | page | Tasks | P21.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p00021.yaml:40 | region | Breadcrumb | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:83 | region | My Tasks - Smart Filters | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:127 | region.facet | P21_SEARCH | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:146 | region.facet | P21_DUE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:189 | region.facet | P21_TYPE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:234 | region.facet | P21_CATEGORY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:279 | region.facet | P21_PRIORITY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:324 | region.facet | P21_STATE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:369 | region.facet | P21_OUTCOME | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:414 | region.facet | P21_APPLICATION | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:459 | region.facet | P21_INITIATOR | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:504 | region.facet | P21_INITIATED | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:548 | region.filter | P21_SEARCH | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:567 | region.filter | P21_DUE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:605 | region.filter | P21_TYPE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:645 | region.filter | P21_CATEGORY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:685 | region.filter | P21_PRIORITY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:725 | region.filter | P21_STATE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:765 | region.filter | P21_OUTCOME | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:805 | region.filter | P21_APPLICATION | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:845 | region.filter | P21_INITIATOR | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:885 | region.filter | P21_INITIATED | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:923 | region | My Tasks - Report | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1046 | region.action | Title | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1058 | region.action | Claim | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1086 | region.action | Approve | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1114 | region.action | Reject | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1143 | item | P21_TASK_ID | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1173 | item | P21_SORT_BY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1238 | item | P21_SHOW_EXPIRED | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1293 | dynamic-action | Show Success Message | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1309 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1326 | dynamic-action | Claim | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1343 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1366 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1388 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1405 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1420 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1435 | dynamic-action | Approve | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1452 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1475 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1497 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1514 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1529 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1544 | dynamic-action | Reject | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1561 | dynamic-action.action | Set Value | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1584 | dynamic-action.action | Execute Server-side Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1606 | dynamic-action.action | Execute JavaScript Code | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1623 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1638 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1653 | dynamic-action | Refresh - My Tasks - Report | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1669 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1684 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1699 | dynamic-action | Refresh - My Tasks - Report | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1716 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p00021.yaml:1731 | dynamic-action.action | Refresh | P21.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p09999.yaml:3 | page | Login Page | P9999.page | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p09999.yaml:41 | region | HR APP | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:83 | item | P9999_USERNAME | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:144 | item | P9999_PASSWORD | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:198 | item | P9999_REMEMBER | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:252 | button | LOGIN | P9999.page | ➖ | Presentation only. |
| export/f102/readable/application/pages/p09999.yaml:281 | process | Login | P9999.login | ✅ | Backend behavior available; rendering stays in the frontend. |
| export/f102/readable/application/pages/p09999.yaml:303 | process.parameter | p_username | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:320 | process.parameter | p_password | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:337 | process.parameter | p_set_persistent_auth | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:353 | process | Set Username Cookie | P9999.set-username-cookie | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p09999.yaml:375 | process.parameter | p_username | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:393 | process.parameter | p_consent | P9999.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p09999.yaml:410 | process | Get Username Cookie | P9999.get-username-cookie | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p09999.yaml:429 | process | Clear Page(s) Cache | P9999.clear-page-s-cache | ➖ | Frontend presentation / APEX session UI only. |
| export/f102/readable/application/pages/p00002.yaml:175 | lov | MANAGERS | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:216 | lov | DEPARTMENTS | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00002.yaml:607 | lov | JOBS | P2.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:525 | lov | JOBS | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:704 | lov | MANAGERS | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00003.yaml:768 | lov | DEPARTMENTS | P3.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:382 | lov | JOBS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:468 | lov | MANAGERS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:504 | lov | DEPARTMENTS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00005.yaml:1058 | lov | MANAGERS | P5.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:270 | lov | (inline) P6_REGION_NAME | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:317 | lov | (inline) P6_COUNTRY_ID | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:386 | lov | (inline) P6_CITY | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:433 | lov | (inline) P6_STATE_PROVINCE | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00006.yaml:727 | lov | (inline) P6_ORDER_BY | P6.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2021 | lov | (inline) P7_NEW_OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2083 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2384 | lov | (inline) P7_POTENTIAL_OWNER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00007.yaml:2448 | lov | (inline) P7_PARAMETER | P7.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:279 | lov | (inline) P11_CITY | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:326 | lov | (inline) P11_STATE_PROVINCE | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:373 | lov | (inline) P11_COUNTRY_ID | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00011.yaml:420 | lov | (inline) P11_DEPARTMENT_NAME | P11.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:282 | lov | MANAGERS | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00013.yaml:346 | lov | LOCATIONS | P13.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00014.yaml:462 | lov | COUNTRIES | P14.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:222 | lov | EMPLOYEES | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00016.yaml:409 | lov | (inline) P16_REASON | P16.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:159 | lov | (inline) P18_TYPE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:205 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:249 | lov | (inline) P18_APPLICATION | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:294 | lov | (inline) P18_INITIATOR | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:344 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:442 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:566 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00018.yaml:994 | lov | (inline) P18_SORT_BY | P18.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:165 | lov | UNIFIED_TASK_LIST.LOV.DUE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:204 | lov | UNIFIED_TASK_LIST.LOV.TYPE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:248 | lov | (inline) P21_CATEGORY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:294 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:339 | lov | UNIFIED_TASK_LIST.LOV.STATE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:383 | lov | (inline) P21_OUTCOME | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:428 | lov | (inline) P21_APPLICATION | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:473 | lov | (inline) P21_INITIATOR | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:523 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:585 | lov | UNIFIED_TASK_LIST.LOV.DUE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:619 | lov | UNIFIED_TASK_LIST.LOV.TYPE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:699 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:739 | lov | UNIFIED_TASK_LIST.LOV.STATE | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:903 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/pages/p00021.yaml:1212 | lov | (inline) P21_SORT_BY | P21.page | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:2 | lov | MANAGERS | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:27 | lov | LOCATIONS | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:55 | lov | COUNTRIES | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:75 | lov | EMPLOYEES | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:100 | lov | JOBS | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:120 | lov | DEPARTMENTS | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:140 | lov | UNIFIED_TASK_LIST.LOV.PRIORITY | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:162 | lov | WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:184 | lov | WORKFLOW_CONSOLE.LOV.INITIATED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:196 | lov.entry | Last hour | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:203 | lov.entry | Last 24 hours | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:210 | lov.entry | Last 7 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:217 | lov.entry | Last 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:224 | lov.entry | Older than 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:231 | lov | UNIFIED_TASK_LIST.LOV.DUE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:243 | lov.entry | Overdue | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:250 | lov.entry | Next hour | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:257 | lov.entry | Next 24 hours | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:264 | lov.entry | Next 7 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:271 | lov.entry | Next 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:278 | lov.entry | More than 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:285 | lov | UNIFIED_TASK_LIST.LOV.TYPE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:307 | lov | UNIFIED_TASK_LIST.LOV.STATE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:329 | lov | UNIFIED_TASK_LIST.LOV.INITIATED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:341 | lov.entry | Last hour | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:348 | lov.entry | Last 24 hours | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:355 | lov.entry | Last 7 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:362 | lov.entry | Last 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lovs.yaml:369 | lov.entry | Older than 30 days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/authorizations.yaml:2 | authorization | Admin Auth Scheme | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/authorizations.yaml:20 | authorization | User Auth Scheme | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/acl_roles.yaml:2 | acl-role | Admin Role | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/acl_roles.yaml:13 | acl-role | User Role | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/authentications.yaml:2 | authentication | Oracle APEX Accounts | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/authentications.yaml:22 | authentication | JWT | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lists.yaml:2 | list | Navigation Menu | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lists.yaml:14 | list.entry | Job Titles | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:41 | list.entry | Locations | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:69 | list.entry | Requests | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:97 | list.entry | Calendar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:125 | list.entry | Home | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:150 | list.entry | Employees | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:178 | list.entry | Hierarchy | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:206 | list.entry | Departments | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:233 | list.entry | Workflows | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:264 | list.entry | Tasks | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:295 | list | Navigation Bar | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/lists.yaml:307 | list.entry | Install App | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:331 | list.entry | &APP_USER. | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:355 | list.entry | --- | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/lists.yaml:379 | list.entry | Sign Out | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:2 | breadcrumb | Breadcrumb | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:8 | breadcrumb.entry | &P5_FIRST_NAME. &P5_LAST_NAME. | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:22 | breadcrumb.entry | Job Titles | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:36 | breadcrumb.entry | Locations | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:53 | breadcrumb.entry | Requests | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:67 | breadcrumb.entry | Calendar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:84 | breadcrumb.entry | Home | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:98 | breadcrumb.entry | Employees | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:112 | breadcrumb.entry | Hierarchy | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:129 | breadcrumb.entry | Departments | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:143 | breadcrumb.entry | Workflows | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/breadcrumbs.yaml:160 | breadcrumb.entry | Tasks | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/build_options.yaml:2 | build-option | Commented Out | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/app_static_files.yaml:2 | static-file | icons/app-icon-32.png | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/app_static_files.yaml:11 | static-file | icons/app-icon-192.png | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/app_static_files.yaml:20 | static-file | icons/app-icon-512.png | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/app_static_files.yaml:29 | static-file | icons/app-icon-256-rounded.p | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/app_static_files.yaml:38 | static-file | icons/app-icon-144-rounded.p | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/task_definitions.yaml:2 | task-definition | Request Approval | TASK.request-approval | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| export/f102/readable/application/shared_components/task_definitions.yaml:33 | task-definition.parameter | 1. Employee | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:49 | task-definition.parameter | 2. Reason | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:65 | task-definition.parameter | 3. Start Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:81 | task-definition.parameter | 4. End Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:98 | task-definition.participant | Business Administrator | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:107 | task-definition.participant | Potential Owner | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:116 | task-definition.participant | Potential Owner | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/task_definitions.yaml:125 | task-definition.participant | Business Administrator | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:2 | workflow | Request Workflow | WF.request-workflow | ⚠️ | Spring state machine and target runtime storage replace APEX engine (A8/A13). |
| export/f102/readable/application/shared_components/workflows.yaml:12 | workflow.parameter | Request Subject | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:26 | workflow.parameter | Request ID | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:41 | workflow.version | Version 1.2 | WF.request-workflow.f102.version-1-2 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| export/f102/readable/application/shared_components/workflows.yaml:50 | workflow.version.activity | Start | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:66 | workflow.version.activity.connection | Start | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:76 | workflow.version.activity | Request Submitted | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:100 | workflow.version.activity.connection | Evaluate days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:110 | workflow.version.activity | More than 1 day ? | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:141 | workflow.version.activity.connection | FALSE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:152 | workflow.version.activity.connection | TRUE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:163 | workflow.version.activity | Request Under Review | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:187 | workflow.version.activity.connection | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:197 | workflow.version.activity | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:235 | workflow.version.activity.connection | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:246 | workflow.version.activity.parameter | 1. Employee | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:255 | workflow.version.activity.parameter | 2. Reason | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:264 | workflow.version.activity.parameter | 3. Start Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:273 | workflow.version.activity.parameter | 4. End Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:282 | workflow.version.activity | Approved ? | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:304 | workflow.version.activity.connection | REJECTED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:316 | workflow.version.activity.connection | APPROVED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:328 | workflow.version.activity | Request Approved | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:352 | workflow.version.activity.connection | Request Approved | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:362 | workflow.version.activity | Request Rejected | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:386 | workflow.version.activity.connection | Request Rejected | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:396 | workflow.version.activity | End | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:415 | workflow.version.variable | Task Outcome | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:430 | workflow.version.participant | Workflow Administrator | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:440 | workflow.version.participant | Workflow Owner | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:450 | workflow.version | Version 1.1 | WF.request-workflow.f102.version-1-1 | ❌ | Not ported: f101 active 1.3 is the baseline (A1/A8). |
| export/f102/readable/application/shared_components/workflows.yaml:459 | workflow.version.activity | Start | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:475 | workflow.version.activity.connection | Start | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:485 | workflow.version.activity | Request Submitted | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:509 | workflow.version.activity.connection | Evaluate days | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:519 | workflow.version.activity | More than 1 day ? | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:549 | workflow.version.activity.connection | TRUE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:560 | workflow.version.activity.connection | FALSE | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:571 | workflow.version.activity | Request Under Review | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:595 | workflow.version.activity.connection | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:605 | workflow.version.activity | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:643 | workflow.version.activity.connection | Manual Approval | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:654 | workflow.version.activity.parameter | 1. Employee | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:663 | workflow.version.activity.parameter | 2. Reason | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:672 | workflow.version.activity.parameter | 3. Start Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:681 | workflow.version.activity.parameter | 4. End Date | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:690 | workflow.version.activity | Approved ? | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:712 | workflow.version.activity.connection | REJECTED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:724 | workflow.version.activity.connection | APPROVED | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:736 | workflow.version.activity | Request Approved | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:760 | workflow.version.activity.connection | Request Approved | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:770 | workflow.version.activity | Request Rejected | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:794 | workflow.version.activity.connection | Request Rejected | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:804 | workflow.version.activity | End | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:823 | workflow.version.variable | Task Outcome | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:838 | workflow.version.participant | Workflow Administrator | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/workflows.yaml:848 | workflow.version.participant | Workflow Owner | — | — | Comparison source; no independent f102 port (A1). |
| export/f102/readable/application/shared_components/plugins.yaml:2 | plugin | Avatar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:431 | plugin | Badge | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:785 | plugin | Button | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:980 | plugin | Comments | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:1642 | plugin | Content Row | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:3102 | plugin | Media List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/plugins.yaml:4021 | plugin | Timeline | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/breadcrumb_templates.yaml:2 | theme.breadcrumb-template | Breadcrumb | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/button_templates.yaml:2 | theme.button-template | Icon | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/button_templates.yaml:57 | theme.button-template | Text | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/button_templates.yaml:75 | theme.button-template | Text with Icon | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:2 | theme.classic-report-template | Alerts | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:66 | theme.classic-report-template | Badge List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:373 | theme.classic-report-template | Cards | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:800 | theme.classic-report-template | Comments | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:931 | theme.classic-report-template | Content Row | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1138 | theme.classic-report-template | Contextual Info | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1236 | theme.classic-report-template | Media List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1533 | theme.classic-report-template | Search Results | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1634 | theme.classic-report-template | Standard | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1847 | theme.classic-report-template | Timeline | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:1969 | theme.classic-report-template | Value Attribute Pairs - Colu | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml:2159 | theme.classic-report-template | Value Attribute Pairs - Row | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:2 | theme.field-template | Hidden | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:41 | theme.field-template | Optional | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:81 | theme.field-template | Optional - Above | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:120 | theme.field-template | Optional - Floating | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:159 | theme.field-template | Required | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:245 | theme.field-template | Required - Above | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/field_templates.yaml:331 | theme.field-template | Required - Floating | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/legacy_calendar_templates.yaml:2 | theme.legacy-calendar-template | Calendar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:2 | theme.list-template | Top Navigation Tabs | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:140 | theme.list-template | Top Navigation Mega Menu | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:409 | theme.list-template | Wizard Progress | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:532 | theme.list-template | Menu Bar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:658 | theme.list-template | Badge List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:981 | theme.list-template | Media List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:1252 | theme.list-template | Side Navigation Menu | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:1496 | theme.list-template | Top Navigation Menu | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:1622 | theme.list-template | Navigation Bar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:1700 | theme.list-template | Cards | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:2145 | theme.list-template | Tabs | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:2315 | theme.list-template | Menu Popup | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/list_templates.yaml:2406 | theme.list-template | Links List | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:2 | theme.page-template | Drawer | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:313 | theme.page-template | Marquee | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:729 | theme.page-template | Modal Dialog | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:963 | theme.page-template | Login | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:1233 | theme.page-template | Wizard Modal Dialog | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:1464 | theme.page-template | Left Side Column | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:1856 | theme.page-template | Right Side Column | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:2252 | theme.page-template | Left and Right Side Columns | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:2666 | theme.page-template | Minimal (No Navigation) | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/page_templates.yaml:3040 | theme.page-template | Standard | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/popup_lov_templates.yaml:2 | theme.popup-lov-template | Search Dialog | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2 | theme.region-template | Alert | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:259 | theme.region-template | Blank with Attributes | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:276 | theme.region-template | Blank with Attributes (No Grid) | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:293 | theme.region-template | Buttons Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:402 | theme.region-template | Cards Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:494 | theme.region-template | Carousel Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:964 | theme.region-template | Collapsible | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:1505 | theme.region-template | Content Block | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:1708 | theme.region-template | Hero | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:1865 | theme.region-template | Image | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2174 | theme.region-template | Inline Dialog | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2351 | theme.region-template | Inline Drawer | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2534 | theme.region-template | Inline Popup | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2789 | theme.region-template | Interactive Report | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2852 | theme.region-template | Item Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:2963 | theme.region-template | Login | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:3055 | theme.region-template | Search Results Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:3187 | theme.region-template | Standard | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:3715 | theme.region-template | Tabs Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:3837 | theme.region-template | Title Bar | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/region_templates.yaml:3954 | theme.region-template | Wizard Container | — | ➖ | Presentation only. |
| export/f102/readable/application/shared_components/theme_42/universal_theme.yaml:3 | theme.theme | Universal Theme | — | ➖ | Presentation only. |
| export/f102/readable/application/page_groups.yaml:2 | page-group | Administration | — | — | Comparison source; no independent f102 port (A1). |
