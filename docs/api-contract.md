# API contract

All request and response bodies are JSON and keys use camelCase. Dates use ISO-8601
(`yyyy-MM-dd`); date-times use ISO-8601 with time. Convert APEX display masks in the
frontend, not in requests. Authenticate by sending `Authorization: Bearer <token>`.
Roles are cumulative: ADMIN includes MANAGER, which includes EMPLOYEE.

**Access sources:** Public reads follow f101's public page authentication settings
(A1/A7). EMPLOYEE writes follow the f101 form processes and P22's Must Not Be Public
User condition (A2/A19). Task operations follow P7 authorization and Request Approval
participants (A2/A10/A17); workflow administration follows the f101 Admin Auth Scheme.

Paged responses are `{content,page,size,totalElements,totalPages,sort}`. Paged
requests accept zero-based `page`, `size` (1–1000, default 20), repeated
`sort=field,direction` and the listed filters. `search` is case-insensitive where
listed. HTTP 400 returns `{errors:[{field,message}]}` (`field` is null for a
request-level error). CRUD database integrity failures also return this 400 shape, without raw database text.
Other errors return `{timestamp,status,error,message,path,fieldErrors}`:
401 missing/invalid authentication, 403 denied role, 404 missing record,
409 stale version or workflow conflict. Illegal workflow transitions use the
actual raised message (A20); where the export supplies no literal, the proposed
transition and guard formats are recorded under A28 in [DISCOVERY.md](../DISCOVERY.md).
Send the last returned `rowVersion` with edits
and deletes where specified.

| Method | Path | Request | Response keys | Minimum access | APEX source / manifest unit |
|---|---|---|---|---|---|
| POST | /api/auth/login | username, password | token, tokenType, expiresIn, user | Public | P9999 Login / P9999.login |
| GET | /api/auth/me | — | userId, username, role, roles | EMPLOYEE | Application authentication / AUTHN.jwt |
| GET | /api/me | — | userId, username, role, roles, employee, navigation, permissions | EMPLOYEE | Shared lists / LIST.navigation-menu |
| GET | /api/dashboard/kpis | — | title, value, icon, link | Public | P1 KPI Cards / P1.page |
| GET | /api/dashboard/employees-by-department | — | departmentId, departmentName, totalEmployees | Public | P1 department donut / P1.page |
| GET | /api/dashboard/employees-by-hire-year | — | year, totalEmployees | Public | P1 hire-year chart / P1.page |
| GET | /api/dashboard/employees-by-job | — | jobId, jobTitle, totalEmployees | Public | P1 jobs chart / P1.page |
| GET | /api/dashboard/salary-growth | — | departmentId, departmentName, points (year, sumSalary, cumulativeSalary) | Public | P1 salary growth / P1.page |
| GET | /api/dashboard/salary-distribution | — | departmentName, minSalary, maxSalary, medianSalary, averageSalary | Public | P1 salary distribution / P1.page |
| GET | /api/dashboard/drill-down | page, size, sort, search, departmentId, jobId | page of employeeId, firstName, lastName, departmentId, departmentName, jobId, jobTitle, email, hireDate | Public | P10 report / P10.page |
| GET | /api/charts/employees-by-job | — | jobTitle, employeeCount | Public | P9 pie / P9.page |
| GET | /api/charts/average-salary-by-job | — | jobTitle, averageSalary | Public | P9 bar / P9.page |
| GET | /api/charts/salary-range-by-job | — | jobTitle, minSalary, maxSalary | Public | P9 range / P9.page |
| GET | /api/calendar | start, end (inclusive) | requestId, employeeId, startDate, endDate, reason, status, display, days, cssClass | Public | P17 Calendar / P17.page |
| GET | /api/employees | page, size, sort, search, departmentId, jobId, managerId, firstName, lastName, email, phoneNumber, hireDateFrom, hireDateTo, salaryMin, salaryMax, drillDown | page of Employee | Public | P2 report, P22 grid / P2.page |
| POST | /api/employees | Employee input | 201 Employee | EMPLOYEE | P3 Create / P3.process-form-employee-form |
| GET | /api/employees/{id} | — | Employee | Public | P3 initialization / P3.initialize-form-employee-form |
| PUT | /api/employees/{id} | Employee input, rowVersion | Employee | EMPLOYEE | P3 Save / P3.process-form-employee-form |
| PATCH | /api/employees/{id} | Full grid row, rowVersion | Employee | EMPLOYEE | P22 grid DML / P22.quick-edit-save-interactive-grid-data |
| DELETE | /api/employees/{id} | query rowVersion | 204 | EMPLOYEE | P3 Delete / P3.process-form-employee-form |
| POST | /api/employees/batch | created, updated (grid rows), deleted (employeeId, rowVersion) | created, updated (Employee arrays), deleted (IDs) | EMPLOYEE | P22 grid DML / P22.quick-edit-save-interactive-grid-data |
| GET | /api/employees/hierarchy | — | employeeId, employeeName, managerId, jobTitle, level, status, children | Public | P4 tree / P4.page |
| GET | /api/employees/{id}/hierarchy | — | employeeId, employeeName, managerId, jobTitle, hierarchyLevel | Public | P5 management chain / P5.page |
| GET | /api/employees/{id}/department | — | departmentId, departmentName, managerId, managerName, streetAddress, postalCode, city, stateProvince, countryName, regionName; 204 if absent | Public | P5 Department / P5.page |
| GET | /api/employees/{id}/job-history | — | startDate, endDate, years, jobTitle, departmentName | Public | P5 Job History / P5.page |
| GET | /api/departments | page, size, sort, search, city, stateProvince, countryId, regionName | page of departmentId, departmentName, managerId, streetAddress, postalCode, city, stateProvince, countryId, regionName, title, subtitle, body, secondaryBody | Public | P6 cards / P6.page |
| GET | /api/departments/facets | same filters as department list | facet names mapped to lists of value, count | Public | P6 facets / P6.page |
| POST | /api/departments | departmentName, managerId, locationId | 201 Department | EMPLOYEE | P13 Create / P13.process-form-department-form |
| GET | /api/departments/{id} | — | Department | Public | P13 Initialize / P13.initialize-form-department-form |
| PUT | /api/departments/{id} | departmentName, managerId, locationId, rowVersion | Department | EMPLOYEE | P13 Save / P13.process-form-department-form |
| DELETE | /api/departments/{id} | query rowVersion | 204 | EMPLOYEE | P13 Delete / P13.process-form-department-form |
| GET | /api/locations | page, size, sort, search, departmentName, city, stateProvince, countryId | page of LocationPoint | Public | P11 map / P11.page |
| GET | /api/locations/facets | same filters as location list | facet names mapped to lists of value, count | Public | P11 facets / P11.page |
| POST | /api/locations | Location input | 201 Location | EMPLOYEE | P14 Create / P14.process-form-location-form |
| GET | /api/locations/{id} | — | Location | Public | P14 Initialize / P14.initialize-form-location-form |
| PUT | /api/locations/{id} | Location input, rowVersion | Location | EMPLOYEE | P14 Save / P14.process-form-location-form |
| DELETE | /api/locations/{id} | query rowVersion | 204 | EMPLOYEE | P14 Delete / P14.process-form-location-form |
| GET | /api/jobs | page, size, sort, search | page of jobId, jobTitle, currentEmployees, pastEmployees, minSalary, avgSalary, maxSalary | Public | P8 master grid / P8.job-titles-grid |
| GET | /api/jobs/{id}/current-employees | page, size, sort, search | page of employeeId, firstName, lastName, email, jobId, salary, hireDate | Public | P8 current grid / P8.job-titles-grid |
| GET | /api/jobs/{id}/past-employees | page, size, sort, search | page of employeeId, firstName, lastName, email, jobId, startDate, endDate | Public | P8 past grid / P8.job-titles-grid |
| GET | /api/lovs | — | array of lookup names | EMPLOYEE | Shared LOVs / LOV.employees |
| GET | /api/lovs/{name} | lookup name | array of value, label | EMPLOYEE | Shared LOVs and P16 Reason / LOV.employees, P16.page |
| GET | /api/countries | page, size, sort, search, regionId | page of countryId, countryName, regionId, regionName | EMPLOYEE | Countries LOV / LOV.countries |
| GET | /api/regions | page, size, sort, search | page of regionId, regionName | EMPLOYEE | P6 region facet / P6.page |
| GET | /api/requests | page, size, sort, search, status, employeeId, reason, startDateFrom, startDateTo, endDateFrom, endDateTo | page of Request | Public | P15 report / P15.page |
| GET | /api/requests/{id} | — | Request | Public | P16 Initialize / P16.initialize-form |
| GET | /api/requests/{id}/history | — | fromStatus, toStatus, event, actor, changedOn, comment | EMPLOYEE | Request Workflow audit / WF.request-workflow |
| POST | /api/requests | Request input, query submit (default false) | 201 Request | EMPLOYEE | P16 Save Only / Submit Request / P16.process-form, P16.request-workflow |
| PUT | /api/requests/{id} | Request input, rowVersion, query submit (default false) | Request | EMPLOYEE | P16 Save Only / Submit Request / P16.process-form, P16.request-workflow |
| DELETE | /api/requests/{id} | query rowVersion | 204 | EMPLOYEE | P16 Delete / P16.process-form |
| GET | /api/tasks | page, size, sort, search, state, priority, outcome, initiator, type, category, actualOwner, requestId, createdFrom, createdTo, dueFrom, dueTo | page of Task, scoped to the signed-in user | Authenticated | P21 My Tasks / P21.page |
| GET | /api/tasks/{id} | — | task, parameters and updatableParameters (staticId, label, value) | Task participant | P7 details / P7.page |
| POST | /api/tasks/{id}/claim | — | message, task | MANAGER | P7 Claim / P7.claim |
| POST | /api/tasks/{id}/release | — | message, task | MANAGER | P7 Release / P7.release |
| POST | /api/tasks/{id}/approve | — | message, task | MANAGER | P7 Approve / P7.approve |
| POST | /api/tasks/{id}/reject | — | message, task | MANAGER | P7 Reject / P7.reject |
| POST | /api/tasks/{id}/delegate | newOwner | message, task | MANAGER | P7 Delegate / P7.delegate |
| POST | /api/tasks/{id}/priority | priority (1–5) | message, task | ADMIN | P7 Change Priority / P7.change-priority |
| POST | /api/tasks/{id}/due-date | dueOn (null clears) | message, task | ADMIN | P7 Change Due Date / P7.change-due-date |
| POST | /api/tasks/{id}/cancel | — | message, task | ADMIN | P7 Cancel Task / P7.cancel-task |
| POST | /api/tasks/{id}/request-information | optional text (max 4000) | message, task | MANAGER who owns the task | P7 Request Information / P7.request-information |
| POST | /api/tasks/{id}/submit-information | optional text (max 4000) | message, task | Authenticated task initiator | P7 Submit Information / P7.submit-information |
| POST | /api/tasks/{id}/invite-participant | newPotentialOwner | message, task | ADMIN | P7 Invite Participant / P7.invite-participant |
| POST | /api/tasks/{id}/remove-participant | potentialOwner | message, task | ADMIN | P7 Remove Participant / P7.remove-participant |
| POST | /api/tasks/{id}/update-parameter | parameter (static ID), newValue (max 100) | message, task | ADMIN or MANAGER who owns the task | P7 Update Parameter / P7.update-parameter |
| GET | /api/tasks/{id}/comments | — | commentId, taskId, text, createdBy, createdOn | Task participant | P7 Comments / P7.page |
| POST | /api/tasks/{id}/comments | text | 201 commentId, taskId, text, createdBy, createdOn | MANAGER | P7 Comments / P7.page |
| GET | /api/tasks/{id}/history | — | TaskHistory | MANAGER | P7 History / P7.page |
| GET | /api/tasks/{id}/delegates | — | display, value | MANAGER | P7 Delegate LOV / P7.delegate |
| GET | /api/workflows | page, size, sort, search, state, initiator, type, requestId, createdFrom, createdTo | page of Workflow | ADMIN | P18 Workflow Console / P18.page |
| GET | /api/workflows/{id} | — | workflow, activities, variables, parameters, history | ADMIN | P19 Workflow Form / P19.page |
| GET | /api/workflows/{id}/activities/{activityId}/audit | — | Audit | ADMIN | P19 Activity Audit / P19.page |
| POST | /api/workflows/{id}/suspend | — | message, workflow | ADMIN | P19 Suspend / P19.suspend |
| POST | /api/workflows/{id}/resume | — | message, workflow | ADMIN | P19 Resume / P19.resume |
| POST | /api/workflows/{id}/terminate | — | message, workflow | ADMIN | P19 Terminate / P19.terminate |
| POST | /api/workflows/{id}/retry | — | message, workflow | ADMIN | P19 Retry / P19.retry |
| PUT | /api/workflows/{id}/variables/{staticId} | value | message, workflow | ADMIN | P19 Update Variable / P19.update-variable |
| GET | /v3/api-docs | — | OpenAPI document | Public | Target tooling; no APEX equivalent |
| GET | /swagger-ui.html | — | Swagger UI redirect | Public | Target tooling; no APEX equivalent |

P21 My Tasks includes actual owners, potential owners and initiators when information is requested (A12).
P7 uses the same scope for task reads and operations, in addition to the listed role and operation-specific checks;
an authenticated nonparticipant receives 403. Submit Information separately checks the task initiator.
Request Information pauses approval in `INFORMATION_REQUESTED` without changing the request status or actual owner.
Submit Information returns the task to `ASSIGNED`. Nonblank information text is trimmed and stored as a task comment.
Participant edits change only the task's potential-owner set, not its actual owner. Only parameters marked updatable can
be changed; none in the exported Request Approval task is updatable. Renew Task is pending (A12).

- **Employee input:** firstName, lastName, email, phoneNumber, hireDate, jobId, salary,
  commissionPct, managerId, departmentId. P3 requires firstName, lastName, email,
  hireDate, jobId, salary and departmentId. P22 grid requires lastName, email,
  hireDate and jobId. **Employee** adds employeeId, jobTitle, managerName,
  departmentName and rowVersion.
- **Department:** departmentId, departmentName (required), managerId, managerName, locationId, rowVersion.
- **Location input:** streetAddress, postalCode, city (required), stateProvince, countryId,
  latitude, longitude. **Location** adds locationId, countryName and rowVersion.
  **LocationPoint** adds departmentName, locationId and tooltip to the input keys.
- **Request input:** employeeId, startDate, endDate, reason (all required). **Request**
  adds requestId, employeeName, status, days, created, updated, editable and rowVersion.
- **Task:** taskId, workflowId, taskDefName, taskType, subject, requestId, initiator,
  actualOwner, priority, priorityLabel, dueOn, state, stateLabel, outcome, completed,
  createdOn, lastUpdatedOn, allowedOperations.
- **TaskHistory:** historyId, eventType, eventTimestamp, eventCreator, displayMsg.
- **Workflow:** workflowId, workflowDefName, workflowVersion, title, initiator, state,
  stateLabel, requestId, createdOn, lastUpdatedOn, allowedOperations. **Audit:** auditId,
  activityId, createdOn, createdBy, action, displayMsg. Variables/parameters: staticId,
  label, dataType, value.
- **Activity:** activityId, staticId, type, name, state, errorMessage, dueOn,
  retryCount, startTime, endTime, badgeText, badgeState.
