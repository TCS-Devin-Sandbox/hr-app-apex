# Oracle APEX HR migration and cutover runbook

This is a preparation document, not a record of a production cutover. f101 is
the working baseline (A1); f102 is a comparison export, not a second deployed
application. Use [DISCOVERY.md](DISCOVERY.md) for source behavior, not the port
as a parity oracle. See [README.md](README.md) for local setup.

## Component mapping

The tables below index each export construct (including nested region,
workflow and task components, and LOV/authorization usage). The first column
links to the source line; the replacement column links to the file and names
the Java class or Angular class where applicable. Mappings are generated
from the live exports and the [backend manifest](docs/migration-manifest.json)
and [frontend manifest](docs/fe-manifest.json).

- **Mapped**: the manifest identifies a target. This is not a parity or acceptance claim.
- **Source cited**: target code names the specific source line, or a line
  inside that component's YAML block, or its `f101.sql` line.
- **Range cited**: target code cites a line range (for example
  `workflows.yaml:450–819`) or the whole file (`:1`) that contains the construct.
- **Parent cited**: target code cites the owning component (for example the
  breadcrumb or workflow activity) and the construct has no closer citation.
- An **ACL role** is mapped to the targets of the authorization schemes that
  name it, plus any code that cites the role.
- **Page/parent/theme context**: the target is the implementation to review;
  the construct does not have an independently attested replacement.
- **Unmapped**: no target recorded; review whether needed before sign-off.
- **Reference only**: non-baseline components or export/runtime definitions
  not implemented as separate targets. **Blocked**: recorded delivery gap.

Jump to [f101](#f101), [f102](#f102), or the [purge job](#oracle-maintenance-script).
The [component mapping appendix](docs/migration-component-details.md) lists
each nested template option, page slot and plug-in attribute or entry.
See [backend traceability](docs/TRACEABILITY.md) and
[frontend traceability](docs/FE-TRACEABILITY.md) for test/evidence links.

<!-- Generated component mapping; run node tools/build-migration-map.mjs -->

### f101

1133 export rows.

#### Shared and application components

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1] | application: HR APP | — | Unmapped | No direct target recorded in either manifest. |
| [L117][m2] | application.substitution: APP_NAME(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L126][m3] | application.component-setting: NATIVE_DISPLAY_SELECTOR(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L135][m4] | application.component-setting: NATIVE_OPEN_AI_ASSISTANT(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L144][m5] | application.component-setting: NATIVE_DATE_PICKER_APEX(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L159][m6] | application.component-setting: NATIVE_GEOCODED_ADDRESS(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L175][m7] | application.component-setting: NATIVE_MAP_REGION(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L184][m8] | application.component-setting: NATIVE_ADFBC(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L193][m9] | application.component-setting: NATIVE_GEOCODING(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L205][m10] | application.component-setting: NATIVE_SINGLE_CHECKBOX(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L218][m11] | application.component-setting: NATIVE_IR(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L227][m12] | application.component-setting: NATIVE_SELECT_MANY(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L239][m13] | application.component-setting: NATIVE_COLOR_PICKER(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L252][m14] | application.component-setting: NATIVE_STAR_RATING(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L265][m15] | application.component-setting: NATIVE_YES_NO(application:HR APP) | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m21] | lov: MANAGERS | [LookupController][m16], [LovService][m17], [LovItem][m18], [EmployeeLabels][m19], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L27][m22] | lov: LOCATIONS | [LookupController][m16], [LovService][m17], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L55][m25] | lov: COUNTRIES | [LookupController][m16], [Country][m23], [CountryRepository][m24], [LovService][m17], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L75][m26] | lov: EMPLOYEES | [LookupController][m16], [LovService][m17], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L100][m27] | lov: JOBS | [LookupController][m16], [LovService][m17], [EmployeeLabels][m19], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L120][m28] | lov: DEPARTMENTS | [LookupController][m16], [LovService][m17], [EmployeeLabels][m19], [apex-fields.ts][m20] | Mapped | A13; See the mapped target and source. |
| [L140][m31] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | [TaskController][m29], [Tasks][m30] | Mapped | A13; See the mapped target and source. |
| [L162][m34] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | [WorkflowController][m32], [Workflows][m33] | Mapped | A13; See the mapped target and source. |
| [L184][m35] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | [WorkflowController][m32], [Workflows][m33] | Mapped | A13; Date-range inputs. See A34 for missing preset LOV. |
| [L196][m36] | lov.entry: Last hour(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | [WorkflowController][m32], [Workflows][m33] | Parent context | Owning shared component only; no independent replacement attested. |
| [L203][m37] | lov.entry: Last 24 hours(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | [WorkflowController][m32], [Workflows][m33] | Parent context | Owning shared component only; no independent replacement attested. |
| [L210][m38] | lov.entry: Last 7 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | [WorkflowController][m32], [Workflows][m33] | Parent context | Owning shared component only; no independent replacement attested. |
| [L217][m39] | lov.entry: Last 30 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | [WorkflowController][m32], [Workflows][m33] | Parent context | Owning shared component only; no independent replacement attested. |
| [L224][m40] | lov.entry: Older than 30 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | [WorkflowController][m32], [Workflows][m33] | Parent context | Owning shared component only; no independent replacement attested. |
| [L231][m41] | lov: UNIFIED_TASK_LIST.LOV.DUE | [TaskController][m29], [Tasks][m30] | Mapped | A13; Date-range inputs. See A34 for missing preset LOV. |
| [L243][m42] | lov.entry: Overdue(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L250][m43] | lov.entry: Next hour(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L257][m44] | lov.entry: Next 24 hours(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L264][m45] | lov.entry: Next 7 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L271][m46] | lov.entry: Next 30 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L278][m47] | lov.entry: More than 30 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L285][m48] | lov: UNIFIED_TASK_LIST.LOV.TYPE | [TaskController][m29], [Tasks][m30] | Mapped | A13; Text filter for contract values. See A34 for missing preset LOV. |
| [L307][m49] | lov: UNIFIED_TASK_LIST.LOV.STATE | [TaskController][m29], [Tasks][m30] | Mapped | A13; See the mapped target and source. |
| [L329][m50] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | [TaskController][m29], [Tasks][m30] | Mapped | A13; Date-range inputs. See A34 for missing preset LOV. |
| [L341][m51] | lov.entry: Last hour(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L348][m52] | lov.entry: Last 24 hours(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L355][m53] | lov.entry: Last 7 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L362][m54] | lov.entry: Last 30 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L369][m55] | lov.entry: Older than 30 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | [TaskController][m29], [Tasks][m30] | Parent context | Owning shared component only; no independent replacement attested. |
| [L2][m62] | authorization: Admin Auth Scheme | [SecurityConfig][m56], [NavigationService][m57], [Role][m58], [SeedPasswordOverride][m59], [session-policy.ts][m60], [SessionService][m61] | Mapped | A2; A31; See the mapped target and source. |
| [L20][m63] | authorization: User Auth Scheme | [SecurityConfig][m56], [Role][m58], [SeedPasswordOverride][m59], [session-policy.ts][m60], [SessionService][m61] | Mapped | A2; A31; See the mapped target and source. |
| [L2][m65] | acl-role: Admin Role | [SeedPasswordOverride][m59], [V2__runtime_and_transitions.sql][m64], [SecurityConfig][m56], [NavigationService][m57], [Role][m58], [session-policy.ts][m60], [SessionService][m61] | Mapped | Enforced through Admin Auth Scheme (shared_components/authorizations.yaml:2), User Auth Scheme (shared_components/authorizations.yaml:20), which name this role. A2; A31; See the mapped target and source. |
| [L13][m66] | acl-role: User Role | [V2__runtime_and_transitions.sql][m64], [SecurityConfig][m56], [Role][m58], [SeedPasswordOverride][m59], [session-policy.ts][m60], [SessionService][m61] | Mapped | Enforced through User Auth Scheme (shared_components/authorizations.yaml:20), which name this role. A2; A31; See the mapped target and source. |
| [L2][m67] | authentication: No Authentication | [SecurityConfig][m56], [session-policy.ts][m60], [SessionService][m61] | Mapped | A7; See the mapped target and source. |
| [L20][m72] | authentication: Oracle APEX Accounts | [AuthController][m68], [SecurityConfig][m56], [AppUser][m69], [AppUserRepository][m70], [AppUserDetailsService][m71], [session-policy.ts][m60], [SessionService][m61] | Mapped | A2; A7; A6; A31; See the mapped target and source. |
| [L40][m73] | authentication: JWT | [AuthController][m68], [SecurityConfig][m56], [session-policy.ts][m60], [SessionService][m61] | Mapped | A6; A2; See the mapped target and source. |
| [L2][m78] | list: Navigation Menu | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76], [app.routes.ts][m77], [SessionService][m61] | Mapped | See the mapped target and source. |
| [L14][m79] | list.entry: Charts(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L42][m80] | list.entry: Job Titles(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L69][m81] | list.entry: Locations(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L97][m82] | list.entry: Requests(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L125][m83] | list.entry: Calendar(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L153][m84] | list.entry: Quick Edit(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L181][m85] | list.entry: Home(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L206][m86] | list.entry: Employees(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L234][m87] | list.entry: Hierarchy(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L262][m88] | list.entry: Departments(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L289][m89] | list.entry: Workflows(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L320][m90] | list.entry: Tasks(list:Navigation Menu) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L351][m91] | list: Navigation Bar | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [AuthController][m68], [App][m76] | Mapped | See the mapped target and source. |
| [L363][m92] | list.entry: Install App(list:Navigation Bar) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [AuthController][m68], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L387][m93] | list.entry: &amp;APP_USER.(list:Navigation Bar) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [AuthController][m68], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L411][m94] | list.entry: ---(list:Navigation Bar) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [AuthController][m68], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L435][m95] | list.entry: Sign Out(list:Navigation Bar) | [MeController][m74], [NavigationService][m57], [MeDtos][m75], [AuthController][m68], [App][m76] | Parent context | Owning shared component only; no independent replacement attested. |
| [L2][m96] | breadcrumb: Breadcrumb | [app.routes.ts][m77], [App][m76] | Source cited | Direct code citation; parity not asserted. |
| [L8][m97] | breadcrumb.entry: Charts(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L25][m98] | breadcrumb.entry: &amp;P5_FIRST_NAME. &amp;P5_LAST_NAME.(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L39][m99] | breadcrumb.entry: Job Titles(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L53][m100] | breadcrumb.entry: Locations(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L70][m101] | breadcrumb.entry: Requests(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L84][m102] | breadcrumb.entry: Calendar(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L101][m103] | breadcrumb.entry: Quick Edit(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L118][m104] | breadcrumb.entry: Home(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L132][m105] | breadcrumb.entry: Employees(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L146][m106] | breadcrumb.entry: Hierarchy(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L163][m107] | breadcrumb.entry: Departments(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L177][m108] | breadcrumb.entry: Workflows(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L194][m109] | breadcrumb.entry: Tasks(breadcrumb:Breadcrumb) | [app.routes.ts][m77], [App][m76] | Parent cited | Owning component breadcrumb Breadcrumb (L2) is cited; parity not asserted. |
| [L2][m110] | build-option: Commented Out | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m111] | static-file: icons/app-icon-32.png | — | Unmapped | No direct target recorded in either manifest. |
| [L11][m112] | static-file: icons/app-icon-192.png | — | Unmapped | No direct target recorded in either manifest. |
| [L20][m113] | static-file: icons/app-icon-512.png | — | Unmapped | No direct target recorded in either manifest. |
| [L29][m114] | static-file: icons/app-icon-256-rounded.p | — | Unmapped | No direct target recorded in either manifest. |
| [L38][m115] | static-file: icons/app-icon-144-rounded.p | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m125] | task-definition: Request Approval | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Mapped | A9; A10; A17; A1; A8; A20; See the mapped target and source. |
| [L33][m126] | task-definition.parameter: 1. Employee(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L49][m127] | task-definition.parameter: 2. Reason(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L65][m128] | task-definition.parameter: 3. Start Date(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L81][m129] | task-definition.parameter: 4. End Date(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L98][m130] | task-definition.participant: Potential Owner(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L107][m131] | task-definition.participant: Business Administrator(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L116][m132] | task-definition.participant: Business Administrator(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L125][m133] | task-definition.participant: Potential Owner(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L134][m134] | task-definition.participant: Potential Owner(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L143][m135] | task-definition.participant: Business Administrator(task-definition:Request Approval) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L2][m136] | workflow: Request Workflow | [WorkflowService][m116], [TransitionTable][m117], [RequestForm][m123], [TaskDetails][m124] | Mapped | A8; A9; A12; A17; A1; A20; See the mapped target and source. |
| [L12][m137] | workflow.parameter: Request Subject(workflow:Request Workflow) | [WorkflowService][m116], [TransitionTable][m117], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L26][m138] | workflow.parameter: Request ID(workflow:Request Workflow) | [WorkflowService][m116], [TransitionTable][m117], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L41][m139] | workflow.version: Version 1.4(workflow:Request Workflow) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L50][m140] | workflow.version.activity: Start(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L66][m141] | workflow.version.activity.connection: Start(workflow.version.activity:Start) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L76][m142] | workflow.version.activity: Request Submitted(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L100][m143] | workflow.version.activity.connection: Evaluate days(workflow.version.activity:Request Submitted) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L110][m144] | workflow.version.activity: More than 1 day ?(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L141][m145] | workflow.version.activity.connection: FALSE(workflow.version.activity:More than 1 day ?) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L152][m146] | workflow.version.activity.connection: TRUE(workflow.version.activity:More than 1 day ?) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L163][m147] | workflow.version.activity: Request Under Review(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L187][m148] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Request Under Review) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L197][m149] | workflow.version.activity: Manual Approval(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L235][m150] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Manual Approval) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L246][m151] | workflow.version.activity.parameter: 1. Employee(workflow.version.activity:Manual Approval) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L255][m152] | workflow.version.activity.parameter: 2. Reason(workflow.version.activity:Manual Approval) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L264][m153] | workflow.version.activity.parameter: 3. Start Date(workflow.version.activity:Manual Approval) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L273][m154] | workflow.version.activity.parameter: 4. End Date(workflow.version.activity:Manual Approval) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L282][m155] | workflow.version.activity: Approved ?(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L304][m156] | workflow.version.activity.connection: REJECTED(workflow.version.activity:Approved ?) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L316][m157] | workflow.version.activity.connection: APPROVED(workflow.version.activity:Approved ?) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L328][m158] | workflow.version.activity: Request Approved(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L352][m159] | workflow.version.activity.connection: Request Approved(workflow.version.activity:Request Approved) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L362][m160] | workflow.version.activity: Request Rejected(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L386][m161] | workflow.version.activity.connection: Request Rejected(workflow.version.activity:Request Rejected) | — | Reference only | A8; A17; A8. Inactive export version. |
| [L396][m162] | workflow.version.activity: End(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L415][m163] | workflow.version.variable: Task Outcome(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L430][m164] | workflow.version.participant: Workflow Administrator(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L440][m165] | workflow.version.participant: Workflow Owner(workflow.version:Version 1.4) | — | Reference only | Owning shared component only; no independent replacement attested. |
| [L450][m172] | workflow.version: Version 1.3(workflow:Request Workflow) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [RequestStatus][m166], [RequestStatusTransition][m167], [RequestStatusTransitionRepository][m168], [WorkflowInstance][m169], [WorkflowRules][m170], [WorkflowActivity][m171], [RequestForm][m123], [TaskDetails][m124] | Mapped | A8; A17; A1; A20; A28; See the mapped target and source. |
| [L459][m173] | workflow.version.activity: Start(workflow.version:Version 1.3) | [WorkflowActivity][m171], [RequestWorkflowEngine][m118], [WorkflowRules][m170] | Source cited | Direct code citation; parity not asserted. |
| [L475][m174] | workflow.version.activity.connection: Start(workflow.version.activity:Start) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [WorkflowActivity][m171], [RequestWorkflowEngine][m118], [WorkflowRules][m170] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Start (L459) is cited; parity not asserted. |
| [L485][m175] | workflow.version.activity: Request Submitted(workflow.version:Version 1.3) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L509][m176] | workflow.version.activity.connection: Evaluate days(workflow.version.activity:Request Submitted) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L519][m177] | workflow.version.activity: More than 1 day ?(workflow.version:Version 1.3) | [WorkflowRules][m170], [WorkflowService][m116] | Source cited | Direct code citation; parity not asserted. |
| [L550][m178] | workflow.version.activity.connection: FALSE(workflow.version.activity:More than 1 day ?) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [WorkflowRules][m170] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity More than 1 day ? (L519) is cited; parity not asserted. |
| [L561][m179] | workflow.version.activity.connection: TRUE(workflow.version.activity:More than 1 day ?) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [WorkflowRules][m170] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity More than 1 day ? (L519) is cited; parity not asserted. |
| [L572][m180] | workflow.version.activity: Request Under Review(workflow.version:Version 1.3) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L596][m181] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Request Under Review) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L606][m182] | workflow.version.activity: Manual Approval(workflow.version:Version 1.3) | [TaskParameter][m119], [RequestWorkflowEngine][m118] | Source cited | Direct code citation; parity not asserted. |
| [L644][m183] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Manual Approval) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [TaskParameter][m119], [RequestWorkflowEngine][m118] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Manual Approval (L606) is cited; parity not asserted. |
| [L655][m184] | workflow.version.activity.parameter: 1. Employee(workflow.version.activity:Manual Approval) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [TaskParameter][m119], [RequestWorkflowEngine][m118] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Manual Approval (L606) is cited; parity not asserted. |
| [L664][m185] | workflow.version.activity.parameter: 2. Reason(workflow.version.activity:Manual Approval) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [TaskParameter][m119], [RequestWorkflowEngine][m118] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Manual Approval (L606) is cited; parity not asserted. |
| [L673][m186] | workflow.version.activity.parameter: 3. Start Date(workflow.version.activity:Manual Approval) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [TaskParameter][m119], [RequestWorkflowEngine][m118] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Manual Approval (L606) is cited; parity not asserted. |
| [L682][m187] | workflow.version.activity.parameter: 4. End Date(workflow.version.activity:Manual Approval) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [TaskParameter][m119], [RequestWorkflowEngine][m118] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Manual Approval (L606) is cited; parity not asserted. |
| [L691][m188] | workflow.version.activity: Approved ?(workflow.version:Version 1.3) | [RequestWorkflowEngine][m118], [WorkflowRules][m170], [WorkflowService][m116] | Source cited | Direct code citation; parity not asserted. |
| [L713][m189] | workflow.version.activity.connection: REJECTED(workflow.version.activity:Approved ?) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [RequestWorkflowEngine][m118], [WorkflowRules][m170] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Approved ? (L691) is cited; parity not asserted. |
| [L725][m190] | workflow.version.activity.connection: APPROVED(workflow.version.activity:Approved ?) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64], [RequestWorkflowEngine][m118], [WorkflowRules][m170] | Range cited | Within cited range shared_components/workflows.yaml:450–819; Owning component workflow.version.activity Approved ? (L691) is cited; parity not asserted. |
| [L737][m191] | workflow.version.activity: Request Approved(workflow.version:Version 1.3) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L761][m192] | workflow.version.activity.connection: Request Approved(workflow.version.activity:Request Approved) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L771][m193] | workflow.version.activity: Request Rejected(workflow.version:Version 1.3) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L795][m194] | workflow.version.activity.connection: Request Rejected(workflow.version.activity:Request Rejected) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L805][m195] | workflow.version.activity: End(workflow.version:Version 1.3) | [RequestStatusTransition][m167], [TransitionTable][m117], [WorkflowService][m116], [V2__runtime_and_transitions.sql][m64] | Range cited | Within cited range shared_components/workflows.yaml:450–819; parity not asserted. |
| [L824][m196] | workflow.version.variable: Task Outcome(workflow.version:Version 1.3) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [RequestStatus][m166], [RequestStatusTransition][m167], [RequestStatusTransitionRepository][m168], [WorkflowInstance][m169], [WorkflowRules][m170], [WorkflowActivity][m171], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L839][m197] | workflow.version.participant: Workflow Administrator(workflow.version:Version 1.3) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [RequestStatus][m166], [RequestStatusTransition][m167], [RequestStatusTransitionRepository][m168], [WorkflowInstance][m169], [WorkflowRules][m170], [WorkflowActivity][m171], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L849][m198] | workflow.version.participant: Workflow Owner(workflow.version:Version 1.3) | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [RequestStatus][m166], [RequestStatusTransition][m167], [RequestStatusTransitionRepository][m168], [WorkflowInstance][m169], [WorkflowRules][m170], [WorkflowActivity][m171], [RequestForm][m123], [TaskDetails][m124] | Parent context | Owning shared component only; no independent replacement attested. |
| [L2][m199] | plugin: Avatar | — | Unmapped | No direct target recorded in either manifest. |
| [L431][m200] | plugin: Badge | — | Unmapped | No direct target recorded in either manifest. |
| [L785][m201] | plugin: Button | — | Unmapped | No direct target recorded in either manifest. |
| [L980][m202] | plugin: Comments | — | Unmapped | No direct target recorded in either manifest. |
| [L1642][m203] | plugin: Content Row | — | Unmapped | No direct target recorded in either manifest. |
| [L3102][m204] | plugin: Media List | — | Unmapped | No direct target recorded in either manifest. |
| [L4021][m205] | plugin: Timeline | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m208] | theme.breadcrumb-template: Breadcrumb | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m209] | theme.button-template: Icon | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L57][m210] | theme.button-template: Text | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L75][m211] | theme.button-template: Text with Icon | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m212] | theme.classic-report-template: Alerts | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L66][m213] | theme.classic-report-template: Badge List | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L373][m214] | theme.classic-report-template: Cards | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L800][m215] | theme.classic-report-template: Comments | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L931][m216] | theme.classic-report-template: Content Row | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1138][m217] | theme.classic-report-template: Contextual Info | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1236][m218] | theme.classic-report-template: Media List | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1533][m219] | theme.classic-report-template: Search Results | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1634][m220] | theme.classic-report-template: Standard | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1847][m221] | theme.classic-report-template: Timeline | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1969][m222] | theme.classic-report-template: Value Attribute Pairs - Colu | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2159][m223] | theme.classic-report-template: Value Attribute Pairs - Row | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m224] | theme.field-template: Hidden | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L41][m225] | theme.field-template: Optional | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L81][m226] | theme.field-template: Optional - Above | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L120][m227] | theme.field-template: Optional - Floating | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L159][m228] | theme.field-template: Required | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L245][m229] | theme.field-template: Required - Above | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L331][m230] | theme.field-template: Required - Floating | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m231] | theme.legacy-calendar-template: Calendar | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m232] | theme.list-template: Top Navigation Tabs | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L140][m233] | theme.list-template: Top Navigation Mega Menu | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L409][m234] | theme.list-template: Wizard Progress | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L532][m235] | theme.list-template: Menu Bar | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L658][m236] | theme.list-template: Badge List | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L981][m237] | theme.list-template: Media List | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1252][m238] | theme.list-template: Side Navigation Menu | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1496][m239] | theme.list-template: Top Navigation Menu | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1622][m240] | theme.list-template: Navigation Bar | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1700][m241] | theme.list-template: Cards | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2145][m242] | theme.list-template: Tabs | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2315][m243] | theme.list-template: Menu Popup | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2406][m244] | theme.list-template: Links List | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m245] | theme.page-template: Drawer | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L313][m246] | theme.page-template: Marquee | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L729][m247] | theme.page-template: Modal Dialog | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L963][m248] | theme.page-template: Login | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1233][m249] | theme.page-template: Wizard Modal Dialog | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1464][m250] | theme.page-template: Left Side Column | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1856][m251] | theme.page-template: Right Side Column | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2252][m252] | theme.page-template: Left and Right Side Columns | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2666][m253] | theme.page-template: Minimal (No Navigation) | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3040][m254] | theme.page-template: Standard | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m255] | theme.popup-lov-template: Search Dialog | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m256] | theme.region-template: Alert | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L259][m257] | theme.region-template: Blank with Attributes | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L276][m258] | theme.region-template: Blank with Attributes (No Grid) | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L293][m259] | theme.region-template: Buttons Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L402][m260] | theme.region-template: Cards Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L494][m261] | theme.region-template: Carousel Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L964][m262] | theme.region-template: Collapsible | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1505][m263] | theme.region-template: Content Block | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1708][m264] | theme.region-template: Hero | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1865][m265] | theme.region-template: Image | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2174][m266] | theme.region-template: Inline Dialog | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2351][m267] | theme.region-template: Inline Drawer | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2534][m268] | theme.region-template: Inline Popup | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2789][m269] | theme.region-template: Interactive Report | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2852][m270] | theme.region-template: Item Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2963][m271] | theme.region-template: Login | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3055][m272] | theme.region-template: Search Results Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3187][m273] | theme.region-template: Standard | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3715][m274] | theme.region-template: Tabs Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3837][m275] | theme.region-template: Title Bar | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3954][m276] | theme.region-template: Wizard Container | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L3][m277] | theme.theme: Universal Theme | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m278] | page-group: Administration | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m279] | supporting-object.substitutions: APP_NAME | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m280] | supporting-object.supporting-objects: supporting_objects.yaml | — | Unmapped | No direct target recorded in either manifest. |
| [L2][m281] | theme.global-template-option: Deferred Page Rendering | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L20][m282] | theme.global-template-option: Center | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L36][m283] | theme.global-template-option: End | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L52][m284] | theme.global-template-option: Show Form Labels Above | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L71][m285] | theme.global-template-option: Stretch Form Fields | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L87][m286] | theme.global-template-option: Display as Block | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L106][m287] | theme.global-template-option: Display as Block | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L125][m288] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L144][m289] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L163][m290] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L182][m291] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L201][m292] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L220][m293] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L239][m294] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L258][m295] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L277][m296] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L296][m297] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L315][m298] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L334][m299] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L353][m300] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L372][m301] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L391][m302] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L410][m303] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L429][m304] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L448][m305] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L467][m306] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L486][m307] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L505][m308] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L524][m309] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L543][m310] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L562][m311] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L581][m312] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L600][m313] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L619][m314] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L638][m315] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L657][m316] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L676][m317] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L695][m318] | theme.global-template-option: Medium | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L714][m319] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L733][m320] | theme.global-template-option: Display as Pill Button | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L752][m321] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L768][m322] | theme.global-template-option: X Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L784][m323] | theme.global-template-option: Stretch Form Item | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L821][m324] | theme.global-template-option: H1 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L840][m325] | theme.global-template-option: H2 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L859][m326] | theme.global-template-option: H3 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L878][m327] | theme.global-template-option: H4 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L897][m328] | theme.global-template-option: H5 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L916][m329] | theme.global-template-option: H6 | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L935][m330] | theme.global-template-option: Bold | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L951][m331] | theme.global-template-option: Normal | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L967][m332] | theme.global-template-option: Remove Padding | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L986][m333] | theme.global-template-option: Display as Link | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1005][m334] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1021][m335] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1037][m336] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1053][m337] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1069][m338] | theme.global-template-option: Tiny | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1088][m339] | theme.global-template-option: Standard | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1107][m340] | theme.global-template-option: Primary | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1123][m341] | theme.global-template-option: Stretch | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1142][m342] | theme.global-template-option: Danger | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1158][m343] | theme.global-template-option: Success | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1174][m344] | theme.global-template-option: Remove UI Decoration | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1190][m345] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1209][m346] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1225][m347] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1244][m348] | theme.global-template-option: Warning | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1260][m349] | theme.global-template-option: Simple | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1276][m350] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1292][m351] | theme.global-template-option: Small | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1308][m352] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1324][m353] | theme.global-template-option: First Button | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1343][m354] | theme.global-template-option: Inner Button | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1359][m355] | theme.global-template-option: Last Button | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1375][m356] | theme.global-template-option: Left | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1394][m357] | theme.global-template-option: Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1410][m358] | theme.global-template-option: X Large | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1426][m359] | theme.global-template-option: Slim | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1445][m360] | theme.global-template-option: None | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L2][m361] | theme.template-option-group: Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L16][m362] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L27][m363] | theme.template-option-group: Page Layout | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L39][m364] | theme.template-option-group: Page Background | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L51][m365] | theme.template-option-group: Alert Title | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L66][m366] | theme.template-option-group: Alert Icons | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L81][m367] | theme.template-option-group: Alert Display | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L95][m368] | theme.template-option-group: Alert Type | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L109][m369] | theme.template-option-group: Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L124][m370] | theme.template-option-group: Body Padding | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L139][m371] | theme.template-option-group: Body Height | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L154][m372] | theme.template-option-group: Timer | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L169][m373] | theme.template-option-group: Accent | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L184][m374] | theme.template-option-group: Header | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L199][m375] | theme.template-option-group: Body Overflow | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L213][m376] | theme.template-option-group: Animation | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L228][m377] | theme.template-option-group: Collapsible Button Icons | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L243][m378] | theme.template-option-group: Collapsible Icon Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L258][m379] | theme.template-option-group: Default State | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L272][m380] | theme.template-option-group: Region Title | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L286][m381] | theme.template-option-group: Body Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L301][m382] | theme.template-option-group: Heading Font | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L316][m383] | theme.template-option-group: Icon Shape | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L331][m384] | theme.template-option-group: Display Icon | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L346][m385] | theme.template-option-group: Ratio | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L357][m386] | theme.template-option-group: Scale | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L368][m387] | theme.template-option-group: Shape | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L379][m388] | theme.template-option-group: Filter | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L390][m389] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L401][m390] | theme.template-option-group: Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L415][m391] | theme.template-option-group: Callout Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L430][m392] | theme.template-option-group: Alignment | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L445][m393] | theme.template-option-group: Login Header | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L460][m394] | theme.template-option-group: Result Appearance | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L472][m395] | theme.template-option-group: Icon Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L484][m396] | theme.template-option-group: Layout | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L496][m397] | theme.template-option-group: Tab Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L508][m398] | theme.template-option-group: Tabs Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L520][m399] | theme.template-option-group: Hide Steps For | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L531][m400] | theme.template-option-group: Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L546][m401] | theme.template-option-group: Badge Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L557][m402] | theme.template-option-group: Layout | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L571][m403] | theme.template-option-group: Icon Shape | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L586][m404] | theme.template-option-group: Animation | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L601][m405] | theme.template-option-group: Body Text | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L616][m406] | theme.template-option-group: Icons | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L631][m407] | theme.template-option-group: Comments Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L646][m408] | theme.template-option-group: Title | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L658][m409] | theme.template-option-group: Selection | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L670][m410] | theme.template-option-group: Icon | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L682][m411] | theme.template-option-group: Description | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L694][m412] | theme.template-option-group: Misc | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L706][m413] | theme.template-option-group: Actions | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L718][m414] | theme.template-option-group: Content Alignment | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L730][m415] | theme.template-option-group: Display Items | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L742][m416] | theme.template-option-group: Display Labels | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L754][m417] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L766][m418] | theme.template-option-group: Report Border | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L781][m419] | theme.template-option-group: Alternating Rows | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L795][m420] | theme.template-option-group: Row Highlighting | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L809][m421] | theme.template-option-group: Label Width | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L821][m422] | theme.template-option-group: Desktop | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L836][m423] | theme.template-option-group: Mobile | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L851][m424] | theme.template-option-group: Layout | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L863][m425] | theme.template-option-group: Label Display | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L874][m426] | theme.template-option-group: Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L886][m427] | theme.template-option-group: Badge Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L897][m428] | theme.template-option-group: Icon Shape | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L912][m429] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L924][m430] | theme.template-option-group: Collapse Mode | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L935][m431] | theme.template-option-group: Animation | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L950][m432] | theme.template-option-group: Icons | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L962][m433] | theme.template-option-group: Body Text | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L977][m434] | theme.template-option-group: Display Icons | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L989][m435] | theme.template-option-group: Required Indicator | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1001][m436] | theme.template-option-group: Icon Hover Animation | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1013][m437] | theme.template-option-group: Icon Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1027][m438] | theme.template-option-group: Sort Order Alignment | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1042][m439] | theme.template-option-group: Label Position | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1057][m440] | theme.template-option-group: Item Width | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1072][m441] | theme.template-option-group: Item Pre Text | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1087][m442] | theme.template-option-group: Item Post Text | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1102][m443] | theme.template-option-group: Top Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1117][m444] | theme.template-option-group: Bottom Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1132][m445] | theme.template-option-group: Right Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1147][m446] | theme.template-option-group: Left Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1162][m447] | theme.template-option-group: Bottom Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1177][m448] | theme.template-option-group: Left Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1192][m449] | theme.template-option-group: Right Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1207][m450] | theme.template-option-group: Top Margin | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1222][m451] | theme.template-option-group: Item Group Display | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1237][m452] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1249][m453] | theme.template-option-group: Pagination Display | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1264][m454] | theme.template-option-group: Heading Level | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1276][m455] | theme.template-option-group: Display Text Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1291][m456] | theme.template-option-group: Content Padding | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1306][m457] | theme.template-option-group: Style | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1321][m458] | theme.template-option-group: Spacing Top | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1336][m459] | theme.template-option-group: Spacing Bottom | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1351][m460] | theme.template-option-group: Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1366][m461] | theme.template-option-group: Item Spacing | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1381][m462] | theme.template-option-group: Type | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1393][m463] | theme.template-option-group: Width | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1408][m464] | theme.template-option-group: Spacing Left | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1423][m465] | theme.template-option-group: Spacing Right | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1438][m466] | theme.template-option-group: Button Set | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1453][m467] | theme.template-option-group: Label Alignment | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L1468][m468] | theme.template-option-group: Item Size | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L63][m469] | theme.style: Redwood Light | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L83][m470] | theme.style: Vita | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L98][m471] | theme.style: Vita - Dark | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L113][m472] | theme.style: Vita - Red | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |
| [L128][m473] | theme.style: Vita - Slate | [styles.scss][m206], [_variables.scss][m207] | Theme context | No one-for-one Universal Theme port (A39). |

#### P0 — Global Page

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m474] | page: Global Page | [App][m76], [app.routes.ts][m77] | Mapped | Global application shell, breadcrumbs and navigation. |

#### P1 — Home

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m480] | page: Home | [DashboardController][m475], [DashboardService][m476], [DashboardDtos][m477], [DbClock][m478], [Home][m479] | Mapped | A14; KPI links and live data series. A35 records chart rendering differences. |
| [L41][m482] | region: Employees Distribution by Department | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L118][m483] | region.series: Employee Distribution | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Employees Distribution by Department (L41) is cited; parity not asserted. |
| [L158][m484] | region: Salary Growth Over the Years by Department | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L239][m485] | region.series: Shipping | [DbClock][m478] | Source cited | Direct code citation; parity not asserted. |
| [L317][m486] | region.series: Sales | [DashboardService][m476], [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477] | Range cited | Within cited range pages/p00001.yaml:249–590; Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L395][m487] | region.series: IT | [DashboardService][m476], [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477] | Range cited | Within cited range pages/p00001.yaml:249–590; Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L473][m488] | region.series: Purchasing | [DashboardService][m476], [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477] | Range cited | Within cited range pages/p00001.yaml:249–590; Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L551][m489] | region.series: Finance | [DashboardService][m476], [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477] | Range cited | Within cited range pages/p00001.yaml:249–590; Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L630][m490] | region.axis: x | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L653][m491] | region.axis: y | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Growth Over the Years by Department (L158) is cited; parity not asserted. |
| [L678][m492] | region: Employees Distribution by Job Title | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L755][m493] | region.series: Employee Distribution | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Employees Distribution by Job Title (L678) is cited; parity not asserted. |
| [L797][m494] | region: KPI Cards | [Home][m479], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476], [DbClock][m478] | Source cited | Direct code citation; parity not asserted. |
| [L910][m495] | region: Salary Distribution by Department | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L987][m496] | region.series: Salary Distribution | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Distribution by Department (L910) is cited; parity not asserted. |
| [L1025][m497] | region.axis: x | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Distribution by Department (L910) is cited; parity not asserted. |
| [L1047][m498] | region.axis: y | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Distribution by Department (L910) is cited; parity not asserted. |
| [L1073][m499] | region: Employees by Hire Date | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L1152][m500] | region.series: Employee | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Employees by Hire Date (L1073) is cited; parity not asserted. |
| [L1194][m501] | region.axis: x | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Employees by Hire Date (L1073) is cited; parity not asserted. |
| [L1217][m502] | region.axis: y | [Home][m479], [Series][m481], [DashboardController][m475], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Employees by Hire Date (L1073) is cited; parity not asserted. |

#### P2 — Employees

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m510] | page: Employees | [EmployeeController][m503], [EmployeeService][m504], [Employee][m505], [EmployeeRepository][m506], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeLabels][m19], [Employees][m509] | Mapped | A29; See the mapped target and source. |
| [L41][m513] | region: Employees | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Source cited | Direct code citation; parity not asserted. |
| [L162][m514] | region.saved-report: Primary Report | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Parent cited | Owning component region Employees (L41) is cited; parity not asserted. |
| [L169][m515] | region.column: MANAGER_ID | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Parent cited | Owning component region Employees (L41) is cited; parity not asserted. |
| [L210][m516] | region.column: DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L251][m517] | region.column: DETAILS | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L301][m518] | region.column: EDIT | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L352][m519] | region.column: EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L393][m520] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L434][m521] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L475][m522] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L516][m523] | region.column: PHONE_NUMBER | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Parent cited | Owning component region Employees (L41) is cited; parity not asserted. |
| [L557][m524] | region.column: HIRE_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L602][m525] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L643][m526] | region.column: SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L687][m527] | region.column: COMMISSION_PCT | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Parent cited | Owning component region Employees (L41) is cited; parity not asserted. |
| [L774][m528] | region: Breadcrumb | [Employees][m509] | Page context | Owning page only; no independent target attested. |
| [L818][m529] | button: CREATE | [Employees][m509] | Source cited | Direct code citation; parity not asserted. |
| [L853][m530] | dynamic-action: Edit Report - Dialog Closed | [Employees][m509] | Page context | Owning page only; no independent target attested. |
| [L869][m531] | dynamic-action.action: Refresh | [Employees][m509] | Page context | Owning page only; no independent target attested. |
| [L176][m532] | lov: MANAGERS | [Employees][m509], [Report][m511], [ApiService][m512], [EmployeeController][m503], [Employee][m505], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeRepository][m506], [EmployeeLabels][m19], [EmployeeService][m504] | Parent cited | Owning component region Employees (L41) is cited; parity not asserted. |
| [L217][m533] | lov: DEPARTMENTS | [apex-fields.ts][m20] | Parent cited | Owning component region.column DEPARTMENT_ID (L210) is cited; parity not asserted. |
| [L349][m534] | authorization: Must Not Be Public User | [apex-fields.ts][m20] | Parent cited | Owning component region.column EDIT (L301) is cited; parity not asserted. |
| [L609][m535] | lov: JOBS | [apex-fields.ts][m20] | Parent cited | Owning component region.column JOB_ID (L602) is cited; parity not asserted. |

#### P3 — Employee Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m538] | page: Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeForm][m537] | Mapped | A20; See the mapped target and source. |
| [L44][m540] | region: Employee Form | [V1__init_schema.sql][m539] | Source cited | Direct code citation; parity not asserted. |
| [L93][m541] | region: Buttons | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L132][m542] | item: P3_EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L184][m544] | item: P3_FIRST_NAME | [apex-fields.ts][m20], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L244][m545] | item: P3_LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L304][m546] | item: P3_EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L364][m547] | item: P3_PHONE_NUMBER | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L424][m549] | item: P3_HIRE_DATE | [apex-fields.ts][m20], [form-fields.ts][m548], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L486][m550] | item: P3_JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L550][m551] | item: P3_SALARY | [apex-fields.ts][m20], [form-fields.ts][m548], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L608][m552] | item: P3_COMMISSION_PCT | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L665][m553] | item: P3_MANAGER_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L729][m554] | item: P3_DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L794][m555] | button: CANCEL | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L820][m556] | button: DELETE | [EmployeeForm][m537] | Source cited | Direct code citation; parity not asserted. |
| [L861][m557] | button: SAVE | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L897][m558] | button: CREATE | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L962][m559] | process: Initialize form Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeService][m504], [Employee][m505], [EmployeeDto][m507], [EmployeeForm][m537] | Mapped | See the mapped target and source. |
| [L975][m564] | process: Process form Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeService][m504], [EmployeeValues][m560], [RowVersion][m561], [ApexMessages][m562], [EmployeeForm][m537], [RecordForm][m563], [ApiService][m512], [EmployeeDto][m507] | Mapped | A20; A27; See the mapped target and source. |
| [L997][m565] | process: Close Dialog | [EmployeeForm][m537], [RecordForm][m563] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L934][m566] | dynamic-action: Cancel Dialog | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L950][m567] | dynamic-action.action: Cancel Dialog | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L525][m568] | lov: JOBS | [EmployeeRequest][m536], [apex-fields.ts][m20] | Range cited | Within cited range pages/p00003.yaml:184–778; Owning component item P3_JOB_ID (L486) is cited; parity not asserted. |
| [L704][m569] | lov: MANAGERS | [EmployeeRequest][m536], [apex-fields.ts][m20] | Range cited | Within cited range pages/p00003.yaml:184–778; Owning component item P3_MANAGER_ID (L665) is cited; parity not asserted. |
| [L768][m570] | lov: DEPARTMENTS | [EmployeeRequest][m536], [apex-fields.ts][m20] | Range cited | Within cited range pages/p00003.yaml:184–778; Owning component item P3_DEPARTMENT_ID (L729) is cited; parity not asserted. |
| [L859][m571] | authorization: Must Not Be Public User | [EmployeeForm][m537] | Parent cited | Owning component button DELETE (L820) is cited; parity not asserted. |
| [L895][m572] | authorization: Must Not Be Public User | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |
| [L931][m573] | authorization: Must Not Be Public User | [EmployeeForm][m537] | Page context | Owning page only; no independent target attested. |

#### P4 — Employee Hierarchy

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m579] | page: Employee Hierarchy | [EmployeeController][m503], [EmployeeDetailsService][m574], [EmpHierarchyView][m575], [EmpHierarchyViewRepository][m576], [EmployeeDetailsDtos][m577], [Hierarchy][m578] | Mapped | A18; A18: EMP_HIERARCHY_VIEW rebuilt from employees and jobs; proposed hierarchy view rules await owner approval; See the mapped target and source. |
| [L41][m580] | region: Breadcrumb | [Hierarchy][m578] | Source cited | Direct code citation; parity not asserted. |
| [L84][m581] | region: Hierarchy | [EmployeeController][m503], [EmpHierarchyView][m575], [EmployeeDetailsDtos][m577], [EmpHierarchyViewRepository][m576], [EmployeeDetailsService][m574], [Hierarchy][m578] | Source cited | Direct code citation; parity not asserted. |
| [L165][m582] | button: CONTRACT_ALL | [Hierarchy][m578] | Page context | Owning page only; no independent target attested. |
| [L189][m583] | button: EXPAND_ALL | [Hierarchy][m578] | Source cited | Direct code citation; parity not asserted. |
| [L214][m584] | dynamic-action: CONTRACT_ALL | [Hierarchy][m578] | Page context | Owning page only; no independent target attested. |
| [L230][m585] | dynamic-action.action: Collapse Tree | [Hierarchy][m578] | Source cited | Direct code citation; parity not asserted. |
| [L245][m586] | dynamic-action: EXPAND_ALL | [Hierarchy][m578] | Page context | Owning page only; no independent target attested. |
| [L261][m587] | dynamic-action.action: Expand Tree | [Hierarchy][m578] | Page context | Owning page only; no independent target attested. |

#### P5 — Employee Details

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m592] | page: Employee Details | [EmployeeController][m503], [EmployeeDetailsService][m574], [EmpHierarchyView][m575], [EmployeeDetailsDtos][m577], [JobHistory][m588], [JobHistoryRepository][m589], [OracleDates][m590], [EmployeeDetails][m591] | Mapped | See the mapped target and source. |
| [L41][m593] | region: Employee | [EmployeeDetails][m591] | Source cited | Direct code citation; parity not asserted. |
| [L81][m595] | region: Details | [EmployeeDetails][m591], [SimpleTable][m594] | Source cited | Direct code citation; parity not asserted. |
| [L169][m596] | region.column: EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L201][m597] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L233][m598] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L265][m599] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L297][m600] | region.column: PHONE_NUMBER | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L329][m601] | region.column: HIRE_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L364][m602] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L400][m603] | region.column: SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L435][m604] | region.column: COMMISSION_PCT | [EmployeeDetails][m591], [SimpleTable][m594] | Parent cited | Owning component region Details (L81) is cited; parity not asserted. |
| [L450][m605] | region.column: MANAGER_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L486][m606] | region.column: DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L522][m607] | region: Breadcrumb | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L567][m608] | region: Region Display Selector | [EmployeeDetails][m591] | Source cited | Direct code citation; parity not asserted. |
| [L607][m609] | region: Job History | [EmployeeController][m503], [JobHistory][m588], [EmployeeDetailsDtos][m577], [JobHistoryRepository][m589], [EmployeeDetailsService][m574], [OracleDates][m590] | Source cited | Direct code citation; parity not asserted. |
| [L710][m610] | region.column: JOB_TITLE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L742][m611] | region.column: DEPARTMENT_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L774][m612] | region.column: START_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L809][m613] | region.column: END_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L844][m614] | region.column: YEARS | [apex-fields.ts][m20], [EmployeeDetails][m591], [SimpleTable][m594] | Source cited | Direct code citation; parity not asserted. |
| [L876][m615] | region: Department | [EmployeeController][m503], [EmployeeDetailsDtos][m577], [EmployeeDetailsService][m574], [V1__init_schema.sql][m539] | Source cited | Direct code citation; parity not asserted. |
| [L976][m616] | region.column: DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1008][m617] | region.column: DEPARTMENT_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1040][m618] | region.column: MANAGER_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1076][m619] | region.column: STREET_ADDRESS | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1108][m620] | region.column: POSTAL_CODE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1140][m621] | region.column: CITY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1172][m622] | region.column: STATE_PROVINCE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1204][m623] | region.column: COUNTRY_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1236][m624] | region.column: REGION_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1268][m625] | region: Hierarchy | [EmployeeController][m503], [EmpHierarchyView][m575], [EmployeeDetailsDtos][m577], [EmployeeDetailsService][m574], [EmployeeDetails][m591] | Source cited | Direct code citation; parity not asserted. |
| [L1367][m626] | item: P5_EMPLOYEE_ID | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L1397][m627] | item: P5_FIRST_NAME | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L1427][m628] | item: P5_LAST_NAME | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L1458][m629] | button: Up | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L1520][m630] | process: Select First and Last Name | [EmployeeController][m503], [EmployeeDetails][m591] | Mapped | See the mapped target and source. |
| [L1490][m631] | dynamic-action: Expand Tree | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L1503][m632] | dynamic-action.action: Expand Tree | [EmployeeDetails][m591] | Page context | Owning page only; no independent target attested. |
| [L383][m633] | lov: JOBS | [apex-fields.ts][m20] | Parent cited | Owning component region.column JOB_ID (L364) is cited; parity not asserted. |
| [L469][m634] | lov: MANAGERS | [apex-fields.ts][m20] | Parent cited | Owning component region.column MANAGER_ID (L1040) is cited; parity not asserted. |
| [L505][m635] | lov: DEPARTMENTS | [apex-fields.ts][m20] | Parent cited | Owning component region.column DEPARTMENT_ID (L976) is cited; parity not asserted. |
| [L1059][m636] | lov: MANAGERS | [apex-fields.ts][m20] | Parent cited | Owning component region.column MANAGER_ID (L1040) is cited; parity not asserted. |

#### P6 — Departments

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m645] | page: Departments | [DepartmentController][m637], [DepartmentService][m638], [Department][m639], [DepartmentRepository][m640], [DepartmentDtos][m641], [Region][m642], [RegionRepository][m643], [LovService][m17], [LookupController][m16], [Departments][m644] | Mapped | See the mapped target and source. |
| [L41][m646] | region: Breadcrumb | [Departments][m644] | Page context | Owning page only; no independent target attested. |
| [L84][m647] | region: Search Results | [DepartmentController][m637], [Department][m639], [DepartmentDtos][m641], [DepartmentRepository][m640], [DepartmentService][m638], [Departments][m644] | Source cited | Direct code citation; parity not asserted. |
| [L190][m648] | region.action: Full Card | [Departments][m644] | Source cited | Direct code citation; parity not asserted. |
| [L206][m649] | region: Search | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Source cited | Direct code citation; parity not asserted. |
| [L257][m650] | region.facet: P6_REGION_NAME | [LookupController][m16], [Region][m642], [RegionRepository][m643], [LovService][m17] | Source cited | Direct code citation; parity not asserted. |
| [L304][m651] | region.facet: P6_COUNTRY_ID | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L351][m652] | region.facet: P6_SEARCH | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L373][m653] | region.facet: P6_CITY | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L420][m654] | region.facet: P6_STATE_PROVINCE | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L468][m655] | region.filter: P6_REGION_NAME | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L507][m656] | region.filter: P6_COUNTRY_ID | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L546][m657] | region.filter: P6_SEARCH | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L568][m658] | region.filter: P6_CITY | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L607][m659] | region.filter: P6_STATE_PROVINCE | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L646][m660] | region: Button Bar | [Departments][m644] | Page context | Owning page only; no independent target attested. |
| [L690][m661] | item: P6_ORDER_BY | [Departments][m644] | Source cited | Direct code citation; parity not asserted. |
| [L756][m662] | button: RESET | [Departments][m644] | Page context | Owning page only; no independent target attested. |
| [L271][m663] | lov: (inline) P6_REGION_NAME | [LookupController][m16], [Region][m642], [RegionRepository][m643], [LovService][m17] | Parent cited | Owning component region.facet P6_REGION_NAME (L257) is cited; parity not asserted. |
| [L318][m664] | lov: (inline) P6_COUNTRY_ID | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L387][m665] | lov: (inline) P6_CITY | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L434][m666] | lov: (inline) P6_STATE_PROVINCE | [DepartmentController][m637], [DepartmentService][m638], [Departments][m644] | Parent cited | Owning component region Search (L206) is cited; parity not asserted. |
| [L728][m667] | lov: (inline) P6_ORDER_BY | [Departments][m644] | Parent cited | Owning component item P6_ORDER_BY (L690) is cited; parity not asserted. |

#### P7 — Task Details

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m676] | page: Task Details | [TaskController][m29], [TaskService][m122], [Task][m120], [TaskRepository][m668], [TaskDtos][m669], [TaskParameter][m119], [TaskParameterRepository][m670], [TaskComment][m671], [TaskCommentRepository][m672], [TaskHistory][m673], [TaskHistoryRepository][m674], [TaskPolicy][m121], [TaskOperation][m675], [TaskDetails][m124] | Mapped | A2; A10; A12; A13; A17; A20; Participant-scoped actions and history. See A12, A34 and A37. |
| [L43][m677] | region: Subject | [Task][m120], [TaskDtos][m669], [TaskRepository][m668], [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L118][m678] | region: Overview | [TaskDetails][m124], [SimpleTable][m594] | Source cited | Direct code citation; parity not asserted. |
| [L211][m679] | region.column: CATEGORY | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L243][m680] | region.column: INITIATED | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L278][m681] | region.column: INITIATOR | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L310][m682] | region.column: OWNER | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L342][m683] | region.column: PRIORITY | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L374][m684] | region.column: DUE | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L409][m685] | region.column: OUTCOME | [TaskDetails][m124], [SimpleTable][m594] | Parent cited | Owning component region Overview (L118) is cited; parity not asserted. |
| [L441][m686] | region: Details | [TaskParameter][m119], [TaskDtos][m669], [TaskParameterRepository][m670] | Source cited | Direct code citation; parity not asserted. |
| [L529][m687] | region.column: PARAM_LABEL | [TaskDetails][m124], [SimpleTable][m594] | Source cited | Direct code citation; parity not asserted. |
| [L563][m688] | region.column: PARAM_VALUE | [TaskParameter][m119], [TaskDtos][m669], [TaskParameterRepository][m670] | Parent cited | Owning component region Details (L441) is cited; parity not asserted. |
| [L595][m689] | region: Edit Task | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L635][m690] | region: Delegate | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L687][m691] | region: Priority | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L739][m692] | region: Due | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L791][m693] | region: Request Information | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L843][m694] | region: Submit Information | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L895][m695] | region: Invite Participant | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L947][m696] | region: Remove Participant | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L999][m697] | region: Cancel Task | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1056][m698] | region: Edit Parameters | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1108][m699] | region: Comments | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L1212][m700] | region.column: USER_ICON | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1244][m701] | region.column: ICON_MODIFIER | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1276][m702] | region.column: USER_NAME | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1311][m703] | region.column: COMMENT_TEXT | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1347][m704] | region.column: COMMENT_DATE | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1384][m705] | region.column: COMMENT_MODIFIERS | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1416][m706] | region.column: ACTIONS | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1448][m707] | region.column: ATTRIBUTE_1 | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1480][m708] | region.column: ATTRIBUTE_2 | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1512][m709] | region.column: ATTRIBUTE_3 | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1544][m710] | region.column: ATTRIBUTE_4 | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1576][m711] | region.column: COLUMN_CSS_CLASS | [TaskDetails][m124], [SimpleTable][m594], [TaskController][m29], [TaskComment][m671], [TaskDtos][m669], [TaskCommentRepository][m672], [TaskService][m122] | Parent cited | Owning component region Comments (L1108) is cited; parity not asserted. |
| [L1608][m712] | region: History | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1650][m713] | region: History | [TaskDetails][m124], [SimpleTable][m594], [TaskHistory][m673], [TaskDtos][m669], [TaskHistoryRepository][m674], [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L1748][m714] | region.column: EVENT_TYPE | [TaskDetails][m124], [SimpleTable][m594], [TaskHistory][m673], [TaskDtos][m669], [TaskHistoryRepository][m674], [TaskService][m122] | Parent cited | Owning component region History (L1650) is cited; parity not asserted. |
| [L1780][m715] | region.column: EVENT_TIMESTAMP | [TaskDetails][m124], [SimpleTable][m594], [TaskHistory][m673], [TaskDtos][m669], [TaskHistoryRepository][m674], [TaskService][m122] | Parent cited | Owning component region History (L1650) is cited; parity not asserted. |
| [L1817][m716] | region.column: EVENT_CREATOR | [TaskDetails][m124], [SimpleTable][m594], [TaskHistory][m673], [TaskDtos][m669], [TaskHistoryRepository][m674], [TaskService][m122] | Parent cited | Owning component region History (L1650) is cited; parity not asserted. |
| [L1849][m717] | region.column: DISPLAY_MSG | [TaskDetails][m124], [SimpleTable][m594], [TaskHistory][m673], [TaskDtos][m669], [TaskHistoryRepository][m674], [TaskService][m122] | Parent cited | Owning component region History (L1650) is cited; parity not asserted. |
| [L1881][m718] | region: Buttons | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1923][m719] | item: P7_TASK_ID | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1953][m720] | item: P7_SUCCESS_MESSAGE | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L1983][m721] | item: P7_NEW_OWNER | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2047][m722] | item: P7_NEW_PRIORITY | [TaskDtos][m669] | Source cited | Direct code citation; parity not asserted. |
| [L2107][m723] | item: P7_NEW_DUE_DATE | [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L2173][m724] | item: P7_REQUEST_TEXT | [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:2173–2268; parity not asserted. |
| [L2231][m725] | item: P7_SUBMIT_TEXT | [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:2173–2268; parity not asserted. |
| [L2289][m726] | item: P7_NEW_POTENTIAL_OWNER | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2346][m727] | item: P7_POTENTIAL_OWNER | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2410][m728] | item: P7_PARAMETER | [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:2410–2456; parity not asserted. |
| [L2476][m729] | item: P7_NEW_VALUE | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2533][m730] | item: P7_ALL_COMMENTS | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2592][m731] | item: P7_COMMENT_TEXT | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2651][m732] | item: P7_ALL_HISTORY | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2714][m734] | button: RELEASE | [TaskDetails][m124], [task-actions.ts][m733] | Source cited | Direct code citation; parity not asserted. |
| [L2755][m735] | button: OPEN_DELEGATE_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2794][m736] | button: OPEN_PRIORITY_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2833][m737] | button: OPEN_DUE_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2872][m738] | button: OPEN_REQUEST_INFORMATION_DIALOG | [TaskService][m122], [TaskOperation][m675], [TaskPolicy][m121] | Source cited | Direct code citation; parity not asserted. |
| [L2911][m739] | button: OPEN_SUBMIT_INFORMATION_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2950][m740] | button: OPEN_INVITE_PARTICIPANT_DIALOG | [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L2989][m741] | button: OPEN_REMOVE_PARTICIPANT_DIALOG | [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L3028][m742] | button: OPEN_CANCEL_TASK_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3067][m743] | button: RENEW | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3108][m744] | button: OPEN_EDIT_PARAMETERS_DIALOG | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3148][m745] | button: DELEGATE | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3176][m746] | button: SET_PRIORITY | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3204][m747] | button: SET_DUE | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3232][m748] | button: REQUEST_INFORMATION | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3260][m749] | button: SUBMIT_INFORMATION | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3288][m750] | button: INVITE_PARTICIPANT | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3316][m751] | button: REMOVE_PARTICIPANT | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3344][m752] | button: CANCEL_TASK | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3374][m753] | button: UPDATE_PARAMETER | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3402][m754] | button: ADD_COMMENT | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3429][m755] | button: CANCEL | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3455][m756] | button: CLAIM | [TaskDetails][m124], [task-actions.ts][m733] | Source cited | Direct code citation; parity not asserted. |
| [L3491][m757] | button: REJECT | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3531][m758] | button: APPROVE | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L4047][m759] | validation: New Potential Owner | [TaskDetails][m124], [task-actions.ts][m733] | Source cited | Direct code citation; parity not asserted. |
| [L4068][m760] | validation: New Value | [TaskDtos][m669], [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:4068–4087; Within cited range pages/p00007.yaml:4067–4087; parity not asserted. |
| [L4090][m761] | process: Claim | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733], [ApiService][m512] | Mapped | A2; A10; A12; A13; A17; A20; See the mapped target and source. |
| [L4113][m763] | process: Approve | [TaskController][m29], [GlobalExceptionHandler][m762], [TaskDetails][m124], [task-actions.ts][m733], [TaskService][m122] | Mapped | A2; A10; A12; A13; A17; A20; A22; See the mapped target and source. |
| [L4139][m764] | process: Reject | [TaskController][m29], [GlobalExceptionHandler][m762], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A13; A17; A20; A22; See the mapped target and source. |
| [L4165][m765] | process: Release | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A13; A17; A20; See the mapped target and source. |
| [L4191][m766] | process: Delegate | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A13; A17; A20; A22; See the mapped target and source. |
| [L4218][m767] | process: Change Priority | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A13; A17; A20; See the mapped target and source. |
| [L4245][m768] | process: Change Due Date | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733], [form-fields.ts][m548] | Mapped | A2; A10; A12; A13; A17; A20; See the mapped target and source. |
| [L4272][m769] | process: Request Information | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A20; See the mapped target and source. |
| [L4299][m770] | process: Submit Information | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A20; See the mapped target and source. |
| [L4326][m771] | process: Invite Participant | [TaskController][m29], [TaskDtos][m669], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A20; A22; See the mapped target and source. |
| [L4353][m772] | process: Remove Participant | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A20; A22; Username input pending a removable-participants LOV. See A37. |
| [L4380][m773] | process: Cancel Task | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A13; A17; A20; See the mapped target and source. |
| [L4406][m774] | process: Renew Task | — | Blocked | A12; A12: The port does not produce expired or errored tasks; confirm how Renew Task would reconnect to the workflow.; A12. Phase 2 exposes no Renew Task endpoint. |
| [L4433][m775] | process: Update Parameter | [TaskController][m29], [TaskDtos][m669], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Mapped | A2; A10; A12; A20; A23; See the mapped target and source. |
| [L4461][m776] | process: Set Success Message | [TaskDetails][m124], [task-actions.ts][m733] | Mapped | Display the operation response’s message. |
| [L4482][m777] | process: Close Dialog | [TaskDetails][m124] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L4508][m778] | branch: Reload Dialog | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3571][m779] | dynamic-action: Delegate | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3587][m780] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3602][m781] | dynamic-action: Change Priority | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3618][m782] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3633][m783] | dynamic-action: Change Due Date | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3649][m784] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3664][m785] | dynamic-action: Request Information | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3680][m786] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3695][m787] | dynamic-action: Submit Information | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3711][m788] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3726][m789] | dynamic-action: Invite Participant | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3742][m790] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3757][m791] | dynamic-action: Remove Participant | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3773][m792] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3788][m793] | dynamic-action: Open Cancel Task Dialog | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3804][m794] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3819][m795] | dynamic-action: Edit Parameters | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3835][m796] | dynamic-action.action: Open Region | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3850][m797] | dynamic-action: Refresh - Comments | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3867][m798] | dynamic-action.action: Refresh | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3882][m799] | dynamic-action: Refresh - History | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3899][m800] | dynamic-action.action: Refresh | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L3914][m801] | dynamic-action: Add Comment | [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L3934][m802] | dynamic-action.action: Execute Server-side Code | [TaskController][m29], [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:3914–3955; Owning component dynamic-action Add Comment (L3914) is cited; parity not asserted. |
| [L3957][m803] | dynamic-action.action: Refresh | [TaskService][m122] | Parent cited | Owning component dynamic-action Add Comment (L3914) is cited; parity not asserted. |
| [L3972][m804] | dynamic-action.action: Clear | [TaskService][m122] | Parent cited | Owning component dynamic-action Add Comment (L3914) is cited; parity not asserted. |
| [L3988][m805] | dynamic-action.action: Set Focus | [TaskService][m122] | Parent cited | Owning component dynamic-action Add Comment (L3914) is cited; parity not asserted. |
| [L4004][m806] | dynamic-action.action: Refresh | [TaskService][m122] | Parent cited | Owning component dynamic-action Add Comment (L3914) is cited; parity not asserted. |
| [L4019][m807] | dynamic-action: Cancel | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L4035][m808] | dynamic-action.action: Cancel Dialog | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2021][m809] | lov: (inline) P7_NEW_OWNER | [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L2083][m810] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | [TaskDtos][m669] | Parent cited | Owning component item P7_NEW_PRIORITY (L2047) is cited; parity not asserted. |
| [L2384][m811] | lov: (inline) P7_POTENTIAL_OWNER | [TaskDetails][m124] | Page context | Owning page only; no independent target attested. |
| [L2448][m812] | lov: (inline) P7_PARAMETER | [TaskService][m122] | Range cited | Within cited range pages/p00007.yaml:2410–2456; parity not asserted. |

#### P8 — Job Titles

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m815] | page: Job Titles | [JobController][m813], [Jobs][m814] | Mapped | A5; See the mapped target and source. |
| [L41][m816] | region: Region Display Selector | [Jobs][m814] | Page context | Owning page only; no independent target attested. |
| [L81][m819] | region: Current Employees | [Jobs][m814], [JobController][m813], [JobDtos][m817], [JobService][m818] | Source cited | Direct code citation; parity not asserted. |
| [L182][m820] | region.saved-report: Primary Report | [Jobs][m814], [JobController][m813], [JobDtos][m817], [JobService][m818] | Parent cited | Owning component region Current Employees (L81) is cited; parity not asserted. |
| [L189][m821] | region.column: EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L236][m822] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L291][m823] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L346][m824] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L380][m825] | region.column: SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L430][m826] | region.column: HIRE_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L485][m827] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L578][m828] | region: Breadcrumb | [Jobs][m814] | Page context | Owning page only; no independent target attested. |
| [L621][m833] | region: Job Titles | [JobController][m813], [JobService][m818], [Job][m829], [JobRepository][m830], [JobDetailsView][m831], [JobDetailsViewRepository][m832], [JobDtos][m817], [JobHistory][m588], [Jobs][m814] | Mapped | A5; A5: JOB_DETAILS_VIEW rebuilt from jobs, employees and job_history; proposed CURRENT_EMPLOYEES, PAST_EMPLOYEES, MIN_SALARY, AVG_SALARY and MAX_SALARY rules await owner approval; See the mapped target and source. |
| [L710][m834] | region.saved-report: Primary Report | [Jobs][m814] | Page context | Owning page only; no independent target attested. |
| [L717][m835] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L772][m836] | region.column: JOB_TITLE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L827][m837] | region.column: CURRENT_EMPLOYEES | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L874][m838] | region.column: PAST_EMPLOYEES | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L921][m839] | region.column: MIN_SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L971][m840] | region.column: AVG_SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1021][m841] | region.column: MAX_SALARY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1109][m842] | region: Past Employees | [Jobs][m814], [JobController][m813], [JobHistory][m588], [JobDtos][m817], [JobService][m818] | Source cited | Direct code citation; parity not asserted. |
| [L1211][m843] | region.saved-report: Primary Report | [Jobs][m814], [JobController][m813], [JobHistory][m588], [JobDtos][m817], [JobService][m818] | Parent cited | Owning component region Past Employees (L1109) is cited; parity not asserted. |
| [L1218][m844] | region.column: EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1265][m845] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1320][m846] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1375][m847] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1430][m848] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1464][m849] | region.column: START_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L1519][m850] | region.column: END_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |

#### P9 — Charts

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m853] | page: Charts | [ChartsController][m851], [DashboardService][m476], [DashboardDtos][m477], [Charts][m852] | Mapped | See the mapped target and source. |
| [L41][m854] | region: Breadcrumb | [Charts][m852] | Page context | Owning page only; no independent target attested. |
| [L84][m855] | region: Percentage of Employees by Job Title | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L161][m856] | region.series: Employees by Job Title | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Percentage of Employees by Job Title (L84) is cited; parity not asserted. |
| [L195][m857] | region: Average Salary by Job Title | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L274][m858] | region.series: Average Salary by Job Title | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Average Salary by Job Title (L195) is cited; parity not asserted. |
| [L312][m859] | region.axis: y | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Average Salary by Job Title (L195) is cited; parity not asserted. |
| [L337][m860] | region.axis: x | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Average Salary by Job Title (L195) is cited; parity not asserted. |
| [L359][m861] | region: Salary Range for Each Job | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Source cited | Direct code citation; parity not asserted. |
| [L438][m862] | region.series: Min | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Range for Each Job (L359) is cited; parity not asserted. |
| [L479][m863] | region.series: Max | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Range for Each Job (L359) is cited; parity not asserted. |
| [L518][m864] | region.axis: x | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Range for Each Job (L359) is cited; parity not asserted. |
| [L539][m865] | region.axis: y | [Charts][m852], [Series][m481], [ChartsController][m851], [DashboardDtos][m477], [DashboardService][m476] | Parent cited | Owning component region Salary Range for Each Job (L359) is cited; parity not asserted. |
| [L561][m866] | region: Minimum and Maximum Salary for Each Job Title | [Charts][m852], [Series][m481] | Source cited | Direct code citation; parity not asserted. |
| [L638][m867] | region.series: Minimum and Maximum Salary for Each Job Title | [Charts][m852], [Series][m481] | Parent cited | Owning component region Minimum and Maximum Salary for Each Job Title (L561) is cited; parity not asserted. |
| [L668][m868] | region.axis: y | [Charts][m852], [Series][m481] | Parent cited | Owning component region Minimum and Maximum Salary for Each Job Title (L561) is cited; parity not asserted. |
| [L693][m869] | region.axis: x | [Charts][m852], [Series][m481] | Parent cited | Owning component region Minimum and Maximum Salary for Each Job Title (L561) is cited; parity not asserted. |

#### P10 — Employee Drill Down

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m873] | page: Employee Drill Down | [DashboardController][m475], [DrillDownService][m870], [DrillDownEmployee][m871], [Employee][m505], [EmployeeService][m504], [DrillDown][m872] | Mapped | See the mapped target and source. |
| [L44][m874] | region: Employee Drill Down | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Source cited | Direct code citation; parity not asserted. |
| [L124][m875] | region.saved-report: Primary Report | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L131][m876] | region.column: EMPLOYEE_ID | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L149][m877] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L190][m878] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L231][m879] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L272][m880] | region.column: PHONE_NUMBER | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L290][m881] | region.column: HIRE_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L335][m882] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L376][m883] | region.column: SALARY | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L394][m884] | region.column: COMMISSION_PCT | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L412][m885] | region.column: MANAGER_ID | [DashboardController][m475], [Employee][m505], [DrillDownEmployee][m871], [DrillDownService][m870], [EmployeeService][m504] | Parent cited | Owning component region Employee Drill Down (L44) is cited; parity not asserted. |
| [L430][m886] | region.column: DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L472][m887] | item: P10_DEPARTMENT_ID | [DrillDown][m872] | Page context | Owning page only; no independent target attested. |
| [L502][m888] | item: P10_JOB_ID | [DrillDown][m872] | Page context | Owning page only; no independent target attested. |
| [L342][m889] | lov: JOBS | [apex-fields.ts][m20] | Parent cited | Owning component region.column JOB_ID (L335) is cited; parity not asserted. |
| [L437][m890] | lov: DEPARTMENTS | [apex-fields.ts][m20] | Parent cited | Owning component region.column DEPARTMENT_ID (L430) is cited; parity not asserted. |

#### P11 — Locations

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m897] | page: Locations | [LocationController][m891], [LocationService][m892], [Location][m893], [LocationRepository][m894], [LocationDtos][m895], [Locations][m896] | Mapped | Location facets and latitude/longitude plot. See A35 for basemap. |
| [L41][m898] | region: Breadcrumb | [Locations][m896] | Page context | Owning page only; no independent target attested. |
| [L84][m899] | region: Locations | [Locations][m896], [LocationController][m891], [Location][m893], [LocationDtos][m895], [LocationRepository][m894], [LocationService][m892] | Source cited | Direct code citation; parity not asserted. |
| [L169][m900] | region.layer: Locations | [Locations][m896] | Source cited | Direct code citation; parity not asserted. |
| [L215][m901] | region: Search | [LocationController][m891], [LocationService][m892], [Locations][m896] | Source cited | Direct code citation; parity not asserted. |
| [L266][m902] | region.facet: P11_CITY | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L313][m903] | region.facet: P11_STATE_PROVINCE | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L360][m904] | region.facet: P11_COUNTRY_ID | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L407][m905] | region.facet: P11_DEPARTMENT_NAME | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L454][m906] | region.facet: P11_SEARCH | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L477][m907] | region.filter: P11_CITY | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L516][m908] | region.filter: P11_STATE_PROVINCE | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L555][m909] | region.filter: P11_COUNTRY_ID | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L594][m910] | region.filter: P11_DEPARTMENT_NAME | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L633][m911] | region.filter: P11_SEARCH | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L655][m912] | region: Button Bar | [Locations][m896] | Page context | Owning page only; no independent target attested. |
| [L699][m913] | button: RESET | [Locations][m896] | Page context | Owning page only; no independent target attested. |
| [L280][m914] | lov: (inline) P11_CITY | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L327][m915] | lov: (inline) P11_STATE_PROVINCE | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L374][m916] | lov: (inline) P11_COUNTRY_ID | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |
| [L421][m917] | lov: (inline) P11_DEPARTMENT_NAME | [LocationController][m891], [LocationService][m892], [Locations][m896] | Parent cited | Owning component region Search (L215) is cited; parity not asserted. |

#### P13 — Department Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m919] | page: Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentForm][m918] | Mapped | A21; See the mapped target and source. |
| [L44][m920] | region: Department Form | [V1__init_schema.sql][m539] | Source cited | Direct code citation; parity not asserted. |
| [L93][m921] | region: Buttons | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L132][m922] | item: P13_DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L184][m923] | item: P13_DEPARTMENT_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L244][m924] | item: P13_MANAGER_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L308][m925] | item: P13_LOCATION_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L373][m926] | button: CANCEL | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L399][m927] | button: DELETE | [DepartmentForm][m918] | Source cited | Direct code citation; parity not asserted. |
| [L440][m928] | button: SAVE | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L476][m929] | button: CREATE | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L541][m930] | process: Initialize form Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentService][m638], [Department][m639], [DepartmentForm][m918] | Mapped | A21; See the mapped target and source. |
| [L554][m931] | process: Process form Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentService][m638], [RowVersion][m561], [ApexMessages][m562], [DepartmentForm][m918], [RecordForm][m563] | Mapped | A21; A27; See the mapped target and source. |
| [L576][m932] | process: Close Dialog | [DepartmentForm][m918], [RecordForm][m563] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L513][m933] | dynamic-action: Cancel Dialog | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L529][m934] | dynamic-action.action: Cancel Dialog | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L283][m935] | lov: MANAGERS | [apex-fields.ts][m20] | Parent cited | Owning component item P13_MANAGER_ID (L244) is cited; parity not asserted. |
| [L347][m936] | lov: LOCATIONS | [apex-fields.ts][m20] | Parent cited | Owning component item P13_LOCATION_ID (L308) is cited; parity not asserted. |
| [L438][m937] | authorization: Must Not Be Public User | [DepartmentForm][m918] | Parent cited | Owning component button DELETE (L399) is cited; parity not asserted. |
| [L474][m938] | authorization: Must Not Be Public User | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |
| [L510][m939] | authorization: Must Not Be Public User | [DepartmentForm][m918] | Page context | Owning page only; no independent target attested. |

#### P14 — Location Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m941] | page: Location Form | [LocationController][m891], [LocationDtos][m895], [LocationForm][m940] | Mapped | A21; See the mapped target and source. |
| [L44][m942] | region: Location Form | [V1__init_schema.sql][m539] | Source cited | Direct code citation; parity not asserted. |
| [L93][m943] | region: Buttons | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L132][m944] | item: P14_LOCATION_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L184][m945] | item: P14_STREET_ADDRESS | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L244][m946] | item: P14_POSTAL_CODE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L304][m947] | item: P14_CITY | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L364][m948] | item: P14_STATE_PROVINCE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L424][m949] | item: P14_COUNTRY_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L488][m950] | item: P14_LATITUDE | [rules.ts][m543], [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L545][m951] | item: P14_LONGITUDE | [rules.ts][m543], [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L603][m952] | button: CANCEL | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L629][m953] | button: DELETE | [LocationForm][m940] | Source cited | Direct code citation; parity not asserted. |
| [L670][m954] | button: SAVE | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L706][m955] | button: CREATE | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L771][m956] | process: Initialize form Location Form | [LocationController][m891], [LocationDtos][m895], [LocationService][m892], [Location][m893], [LocationForm][m940] | Mapped | A21; See the mapped target and source. |
| [L784][m957] | process: Process form Location Form | [LocationController][m891], [LocationDtos][m895], [LocationService][m892], [RowVersion][m561], [ApexMessages][m562], [LocationForm][m940], [RecordForm][m563] | Mapped | A21; A27; See the mapped target and source. |
| [L806][m958] | process: Close Dialog | [LocationForm][m940], [RecordForm][m563] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L743][m959] | dynamic-action: Cancel Dialog | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L759][m960] | dynamic-action.action: Cancel Dialog | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L463][m961] | lov: COUNTRIES | [apex-fields.ts][m20] | Parent cited | Owning component item P14_COUNTRY_ID (L424) is cited; parity not asserted. |
| [L668][m962] | authorization: Must Not Be Public User | [LocationForm][m940] | Parent cited | Owning component button DELETE (L629) is cited; parity not asserted. |
| [L704][m963] | authorization: Must Not Be Public User | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |
| [L740][m964] | authorization: Must Not Be Public User | [LocationForm][m940] | Page context | Owning page only; no independent target attested. |

#### P15 — Requests

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m971] | page: Requests | [RequestController][m965], [RequestService][m966], [Request][m967], [RequestRepository][m968], [RequestDto][m969], [Requests][m970] | Mapped | A4; See the mapped target and source. |
| [L41][m972] | region: Requests | [Requests][m970], [Report][m511], [RequestController][m965], [Request][m967], [RequestDto][m969], [RequestRepository][m968], [RequestService][m966] | Source cited | Direct code citation; parity not asserted. |
| [L154][m973] | region.saved-report: Primary Report | [Requests][m970], [Report][m511], [RequestController][m965], [Request][m967], [RequestDto][m969], [RequestRepository][m968], [RequestService][m966] | Parent cited | Owning component region Requests (L41) is cited; parity not asserted. |
| [L161][m974] | region.column: EMPLOYEE_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L202][m975] | region.column: CREATED | [Requests][m970], [Report][m511], [RequestController][m965], [Request][m967], [RequestDto][m969], [RequestRepository][m968], [RequestService][m966] | Parent cited | Owning component region Requests (L41) is cited; parity not asserted. |
| [L244][m976] | region.column: UPDATED | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L289][m977] | region.column: REQUEST_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L330][m978] | region.column: START_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L375][m979] | region.column: END_DATE | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L420][m980] | region.column: REASON | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L461][m981] | region.column: STATUS | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L545][m982] | region: Breadcrumb | [Requests][m970] | Page context | Owning page only; no independent target attested. |
| [L589][m983] | button: CREATE | [Requests][m970] | Page context | Owning page only; no independent target attested. |
| [L624][m984] | dynamic-action: Edit Report - Dialog Closed | [Requests][m970] | Source cited | Direct code citation; parity not asserted. |
| [L640][m985] | dynamic-action.action: Refresh | [Requests][m970] | Parent cited | Owning component dynamic-action Edit Report - Dialog Closed (L624) is cited; parity not asserted. |
| [L168][m986] | lov: EMPLOYEES | [apex-fields.ts][m20] | Parent cited | Owning component region.column EMPLOYEE_ID (L161) is cited; parity not asserted. |
| [L621][m987] | authorization: Must Not Be Public User | [Requests][m970] | Page context | Owning page only; no independent target attested. |

#### P16 — Request Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m989] | page: Request Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestStatus][m166], [LovService][m17], [RequestForm][m123] | Mapped | A4; A15; A16; A8; A20; A21; A26; Request form, status, transitions and related task capabilities. See A33. |
| [L44][m990] | region: Request Form | [V1__init_schema.sql][m539] | Source cited | Direct code citation; parity not asserted. |
| [L93][m991] | region: Buttons | [RequestForm][m123] | Page context | Owning page only; no independent target attested. |
| [L132][m992] | item: P16_REQUEST_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L184][m993] | item: P16_EMPLOYEE_ID | [apex-fields.ts][m20], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L248][m994] | item: P16_START_DATE | [apex-fields.ts][m20], [form-fields.ts][m548], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L310][m995] | item: P16_END_DATE | [apex-fields.ts][m20], [form-fields.ts][m548], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L372][m996] | item: P16_REASON | [apex-fields.ts][m20], [LovService][m17] | Source cited | Direct code citation; parity not asserted. |
| [L436][m997] | item: P16_STATUS | [apex-fields.ts][m20], [RequestStatus][m166], [WorkflowService][m116] | Source cited | Direct code citation; parity not asserted. |
| [L492][m998] | item: P16_CREATED | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L545][m999] | item: P16_UPDATED | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L599][m1000] | button: UPDATE-BEFORE-SUBMIT | [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L636][m1001] | button: INSERT-BEFORE-SUBMIT | [rules.ts][m543], [RequestDto][m969] | Source cited | Direct code citation; parity not asserted. |
| [L673][m1002] | button: CANCEL | [RequestController][m965] | Range cited | Within cited range pages/p00016.yaml:599–813; parity not asserted. |
| [L699][m1003] | button: DELETE | [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L741][m1004] | button: UPDATE | [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L778][m1005] | button: INSERT | [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L844][m1006] | process: Initialize Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [Request][m967], [RequestDto][m969], [RequestForm][m123] | Mapped | A4; A8; A20; A21; See the mapped target and source. |
| [L857][m1007] | process: Process Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [TransitionTable][m117], [RowVersion][m561], [ApexMessages][m562], [RequestForm][m123], [form-fields.ts][m548], [RecordForm][m563], [RequestDto][m969] | Mapped | A4; A8; A20; A21; A27; A28; See the mapped target and source. |
| [L879][m1008] | process: Close Dialog | [RequestForm][m123], [RecordForm][m563] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L897][m1009] | process: Request Workflow | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [RequestWorkflowEngine][m118], [WorkflowRules][m170], [RequestForm][m123] | Mapped | A8; A4; A20; A21; A25; A28; See the mapped target and source. |
| [L922][m1010] | process.parameter: Request Subject | [WorkflowRules][m170] | Source cited | Direct code citation; parity not asserted. |
| [L948][m1011] | process.parameter: Request ID | [RequestForm][m123] | Page context | Owning page only; no independent target attested. |
| [L816][m1012] | dynamic-action: Cancel Dialog | [RequestForm][m123] | Page context | Owning page only; no independent target attested. |
| [L832][m1013] | dynamic-action.action: Cancel Dialog | [RequestForm][m123] | Page context | Owning page only; no independent target attested. |
| [L223][m1014] | lov: EMPLOYEES | [RequestInput][m988], [apex-fields.ts][m20], [rules.ts][m543] | Range cited | Within cited range pages/p00016.yaml:184–421; Owning component item P16_EMPLOYEE_ID (L184) is cited; parity not asserted. |
| [L410][m1015] | lov: (inline) P16_REASON | [RequestInput][m988], [apex-fields.ts][m20], [LovService][m17] | Range cited | Within cited range pages/p00016.yaml:184–421; Owning component item P16_REASON (L372) is cited; parity not asserted. |
| [L634][m1016] | authorization: Must Not Be Public User | [RequestController][m965], [V2__runtime_and_transitions.sql][m64], [rules.ts][m543] | Range cited | Within cited range pages/p00016.yaml:599–813; Within cited range pages/p00016.yaml:599–671; Owning component button UPDATE-BEFORE-SUBMIT (L599) is cited; parity not asserted. |
| [L671][m1017] | authorization: Must Not Be Public User | [RequestController][m965], [V2__runtime_and_transitions.sql][m64], [rules.ts][m543], [RequestDto][m969] | Range cited | Within cited range pages/p00016.yaml:599–813; Within cited range pages/p00016.yaml:599–671; Owning component button INSERT-BEFORE-SUBMIT (L636) is cited; parity not asserted. |
| [L739][m1018] | authorization: Must Not Be Public User | [RequestController][m965], [rules.ts][m543] | Range cited | Within cited range pages/p00016.yaml:599–813; Owning component button DELETE (L699) is cited; parity not asserted. |
| [L776][m1019] | authorization: Must Not Be Public User | [RequestController][m965], [V2__runtime_and_transitions.sql][m64], [rules.ts][m543] | Range cited | Within cited range pages/p00016.yaml:599–813; Within cited range pages/p00016.yaml:743–813; Owning component button UPDATE (L741) is cited; parity not asserted. |
| [L813][m1020] | authorization: Must Not Be Public User | [RequestController][m965], [V2__runtime_and_transitions.sql][m64], [rules.ts][m543] | Range cited | Within cited range pages/p00016.yaml:599–813; Within cited range pages/p00016.yaml:743–813; Owning component button INSERT (L778) is cited; parity not asserted. |

#### P17 — Calendar

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1025] | page: Calendar | [CalendarController][m1021], [CalendarService][m1022], [CalendarEvent][m1023], [Request][m967], [Calendar][m1024] | Mapped | A29; Server-backed month view. See A35 for APEX calendar controls. |
| [L41][m1026] | region: Breadcrumb | [Calendar][m1024] | Page context | Owning page only; no independent target attested. |
| [L84][m1027] | region: Calendar | [Calendar][m1024], [CalendarController][m1021], [Request][m967], [CalendarEvent][m1023], [CalendarService][m1022] | Source cited | Direct code citation; parity not asserted. |

#### P18 — Workflows

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1031] | page: Workflows | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowInstance][m169], [WorkflowInstanceRepository][m1029], [WorkflowDtos][m1030], [Workflows][m33] | Mapped | A2; A12; A13; See the mapped target and source. |
| [L40][m1032] | region: Breadcrumb | [Workflows][m33] | Source cited | Direct code citation; parity not asserted. |
| [L83][m1033] | region: Initiated by Me - Smart Filters | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L126][m1034] | region.facet: P18_SEARCH | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L145][m1035] | region.facet: P18_TYPE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L190][m1036] | region.facet: P18_STATE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L235][m1037] | region.facet: P18_APPLICATION | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L280][m1038] | region.facet: P18_INITIATOR | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L325][m1039] | region.facet: P18_INITIATED | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L369][m1040] | region.filter: P18_SEARCH | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L388][m1041] | region.filter: P18_TYPE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L428][m1042] | region.filter: P18_STATE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L468][m1043] | region.filter: P18_APPLICATION | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L508][m1044] | region.filter: P18_INITIATOR | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L548][m1045] | region.filter: P18_INITIATED | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L586][m1046] | region: My Workflows - Report | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Source cited | Direct code citation; parity not asserted. |
| [L696][m1047] | region.column: WORKFLOW_ID | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L713][m1048] | region.column: WORKFLOW_DEF_NAME | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L730][m1049] | region.column: WORKFLOW_DEF_APP_NAME | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L747][m1050] | region.column: TITLE | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L764][m1051] | region.column: INITIATOR | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L781][m1052] | region.column: STATE_CODE | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L798][m1053] | region.column: CREATED_ON | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L818][m1054] | region.column: CREATED_AGO | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L835][m1055] | region.column: CREATED_AGO_HOURS | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L852][m1056] | region.column: LAST_UPDATED_ON | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L872][m1057] | region.column: BADGE_TEXT | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L889][m1058] | region.column: BADGE_STATE | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L907][m1059] | region.action: Title Link | [Workflows][m33], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowInstanceRepository][m1029], [WorkflowConsoleService][m1028] | Parent cited | Owning component region My Workflows - Report (L586) is cited; parity not asserted. |
| [L925][m1060] | item: P18_WORKFLOW_ID | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L955][m1061] | item: P18_SORT_BY | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L1021][m1062] | dynamic-action: Refresh - Initiated by Me - Report | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L1037][m1063] | dynamic-action.action: Refresh | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L1052][m1064] | dynamic-action.action: Refresh | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L159][m1065] | lov: (inline) P18_TYPE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L205][m1066] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L249][m1067] | lov: (inline) P18_APPLICATION | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L294][m1068] | lov: (inline) P18_INITIATOR | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L344][m1069] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L442][m1070] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L566][m1071] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | [Workflows][m33] | Page context | Owning page only; no independent target attested. |
| [L994][m1072] | lov: (inline) P18_SORT_BY | [Workflows][m33] | Page context | Owning page only; no independent target attested. |

#### P19 — Workflow Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1079] | page: Workflow Form | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowDtos][m1030], [WorkflowInstance][m169], [WorkflowActivity][m171], [WorkflowActivityRepository][m1073], [WorkflowAudit][m1074], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowVariable][m1076], [WorkflowVariableRepository][m1077], [WorkflowService][m116], [RequestService][m966], [RequestController][m965], [WorkflowForm][m1078] | Mapped | A12; A13; A2; Allowed operations, activity audit, variables, parameters and history. See A35. |
| [L43][m1080] | region: Subject | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Source cited | Direct code citation; parity not asserted. |
| [L125][m1081] | region.column: TITLE | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L139][m1082] | region.column: WORKFLOW_DEF_NAME | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L153][m1083] | region.column: INITIATOR | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L167][m1084] | region.column: CREATED_AGO | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L181][m1085] | region.column: BADGE_TEXT | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L195][m1086] | region.column: BADGE_STATE | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowInstance][m169], [WorkflowDtos][m1030], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Subject (L43) is cited; parity not asserted. |
| [L209][m1087] | region: Activities | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Source cited | Direct code citation; parity not asserted. |
| [L330][m1088] | region.column: ACTIVITY_ID | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L347][m1089] | region.column: TYPE | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L364][m1090] | region.column: NAME | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L381][m1091] | region.column: STATE | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L398][m1092] | region.column: ERROR_MESSAGE | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L415][m1093] | region.column: DUE_ON | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L435][m1094] | region.column: RETRY_COUNT | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L452][m1095] | region.column: START_TIME | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L472][m1096] | region.column: END_TIME | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L492][m1097] | region.column: BADGE_TEXT | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L509][m1098] | region.column: BADGE_STATE | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L527][m1099] | region.action: Title Link | [WorkflowForm][m1078], [WorkflowActivity][m171], [WorkflowDtos][m1030], [WorkflowActivityRepository][m1073] | Parent cited | Owning component region Activities (L209) is cited; parity not asserted. |
| [L540][m1100] | region: Activity Audit | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowConsoleService][m1028] | Source cited | Direct code citation; parity not asserted. |
| [L615][m1101] | region.column: CREATED_BY | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Activity Audit (L540) is cited; parity not asserted. |
| [L632][m1102] | region.column: CREATED_ON | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Activity Audit (L540) is cited; parity not asserted. |
| [L652][m1103] | region.column: ACTION | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Activity Audit (L540) is cited; parity not asserted. |
| [L669][m1104] | region.column: DISPLAY_MSG | [WorkflowForm][m1078], [WorkflowController][m32], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowConsoleService][m1028] | Parent cited | Owning component region Activity Audit (L540) is cited; parity not asserted. |
| [L686][m1105] | region: Variables | [WorkflowForm][m1078], [WorkflowVariable][m1076], [WorkflowDtos][m1030], [WorkflowVariableRepository][m1077] | Source cited | Direct code citation; parity not asserted. |
| [L766][m1106] | region.column: STATIC_ID | [WorkflowForm][m1078], [WorkflowVariable][m1076], [WorkflowDtos][m1030], [WorkflowVariableRepository][m1077] | Parent cited | Owning component region Variables (L686) is cited; parity not asserted. |
| [L783][m1107] | region.column: LABEL | [WorkflowForm][m1078], [WorkflowVariable][m1076], [WorkflowDtos][m1030], [WorkflowVariableRepository][m1077] | Parent cited | Owning component region Variables (L686) is cited; parity not asserted. |
| [L800][m1108] | region.column: DISPLAY_VALUE | [WorkflowForm][m1078], [WorkflowVariable][m1076], [WorkflowDtos][m1030], [WorkflowVariableRepository][m1077] | Parent cited | Owning component region Variables (L686) is cited; parity not asserted. |
| [L818][m1109] | region.action: Edit | [WorkflowForm][m1078], [WorkflowVariable][m1076], [WorkflowDtos][m1030], [WorkflowVariableRepository][m1077] | Parent cited | Owning component region Variables (L686) is cited; parity not asserted. |
| [L847][m1110] | region: Edit Variable | [WorkflowForm][m1078] | Source cited | Direct code citation; parity not asserted. |
| [L887][m1111] | region: Parameters | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L965][m1112] | region.column: LABEL | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L982][m1113] | region.column: DISPLAY_VALUE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L999][m1114] | region: History | [WorkflowForm][m1078], [RequestController][m965], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [RequestService][m966], [WorkflowService][m116] | Source cited | Direct code citation; parity not asserted. |
| [L1074][m1115] | region.column: CREATED_BY | [WorkflowForm][m1078], [RequestController][m965], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [RequestService][m966], [WorkflowService][m116] | Parent cited | Owning component region History (L999) is cited; parity not asserted. |
| [L1091][m1116] | region.column: CREATED_ON | [WorkflowForm][m1078], [RequestController][m965], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [RequestService][m966], [WorkflowService][m116] | Parent cited | Owning component region History (L999) is cited; parity not asserted. |
| [L1111][m1117] | region.column: ACTION | [WorkflowForm][m1078], [RequestController][m965], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [RequestService][m966], [WorkflowService][m116] | Parent cited | Owning component region History (L999) is cited; parity not asserted. |
| [L1128][m1118] | region.column: DISPLAY_MSG | [WorkflowForm][m1078], [RequestController][m965], [WorkflowAudit][m1074], [WorkflowDtos][m1030], [RequestService][m966], [WorkflowService][m116] | Parent cited | Owning component region History (L999) is cited; parity not asserted. |
| [L1145][m1119] | region: Workflow Diagram | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1187][m1120] | region: Buttons | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1229][m1121] | item: P19_WORKFLOW_ID | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1259][m1122] | item: P19_ACTIVITY_ID | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1289][m1123] | item: P19_VARIABLE_ID | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1319][m1124] | item: P19_VARIABLE_LABEL | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1368][m1125] | item: P19_CURRENT_VALUE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1398][m1126] | item: P19_NEW_VALUE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1457][m1127] | button: CANCEL_ACTIVITY_AUDIT | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1483][m1128] | button: CANCEL_EDIT_VARIABLE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1509][m1129] | button: UPDATE_VARIABLE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1537][m1130] | button: CANCEL | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1563][m1131] | button: SUSPEND | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1601][m1132] | button: RESUME | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1639][m1133] | button: TERMINATE | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1677][m1134] | button: RETRY | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2081][m1135] | process: Update Variable | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078], [ApiService][m512] | Mapped | A2; A12; A13; A24; See the mapped target and source. |
| [L2114][m1136] | process: Suspend | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Mapped | A2; A12; A13; A24; See the mapped target and source. |
| [L2140][m1137] | process: Resume | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Mapped | A2; A12; A13; A24; See the mapped target and source. |
| [L2166][m1138] | process: Terminate | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Mapped | A2; A12; A13; A24; See the mapped target and source. |
| [L2192][m1139] | process: Retry | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Mapped | A2; A12; A13; A24; See the mapped target and source. |
| [L2218][m1140] | process: Close Dialog | [WorkflowForm][m1078] | Mapped | Page navigation takes the place of the APEX dialog lifecycle. |
| [L1716][m1141] | dynamic-action: Activity Audit | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1732][m1142] | dynamic-action.action: Open Region | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1747][m1143] | dynamic-action.action: Set Value | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1770][m1144] | dynamic-action.action: Refresh | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1785][m1145] | dynamic-action: Cancel Activity Audit | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1801][m1146] | dynamic-action.action: Close Region | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1816][m1147] | dynamic-action: Edit Variable | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1833][m1148] | dynamic-action.action: Open Region | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1848][m1149] | dynamic-action.action: Disable | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1863][m1150] | dynamic-action.action: Set Value | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1886][m1151] | dynamic-action.action: Set Value | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1909][m1152] | dynamic-action.action: Set Value | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1933][m1153] | dynamic-action.action: Set Focus | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1949][m1154] | dynamic-action: Cancel Edit Variable | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1965][m1155] | dynamic-action.action: Set Value | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L1987][m1156] | dynamic-action.action: Close Region | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2002][m1157] | dynamic-action: Cancel Dialog | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2018][m1158] | dynamic-action.action: Cancel Dialog | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2029][m1159] | dynamic-action: Disable/Enable Update Button | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2050][m1160] | dynamic-action.action: Enable | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |
| [L2065][m1161] | dynamic-action.action: Disable | [WorkflowForm][m1078] | Page context | Owning page only; no independent target attested. |

#### P21 — Tasks

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1162] | page: Tasks | [TaskController][m29], [TaskService][m122], [Task][m120], [TaskDtos][m669], [Tasks][m30] | Mapped | A2; A10; A12; A13; See the mapped target and source. |
| [L40][m1163] | region: Breadcrumb | [Tasks][m30] | Source cited | Direct code citation; parity not asserted. |
| [L83][m1164] | region: My Tasks - Smart Filters | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L127][m1165] | region.facet: P21_SEARCH | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L146][m1166] | region.facet: P21_DUE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L189][m1167] | region.facet: P21_TYPE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L234][m1168] | region.facet: P21_CATEGORY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L279][m1169] | region.facet: P21_PRIORITY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L324][m1170] | region.facet: P21_STATE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L369][m1171] | region.facet: P21_OUTCOME | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L414][m1172] | region.facet: P21_APPLICATION | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L459][m1173] | region.facet: P21_INITIATOR | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L504][m1174] | region.facet: P21_INITIATED | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L548][m1175] | region.filter: P21_SEARCH | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L567][m1176] | region.filter: P21_DUE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L605][m1177] | region.filter: P21_TYPE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L645][m1178] | region.filter: P21_CATEGORY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L685][m1179] | region.filter: P21_PRIORITY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L725][m1180] | region.filter: P21_STATE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L765][m1181] | region.filter: P21_OUTCOME | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L805][m1182] | region.filter: P21_APPLICATION | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L845][m1183] | region.filter: P21_INITIATOR | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L885][m1184] | region.filter: P21_INITIATED | [Tasks][m30] | Source cited | Direct code citation; parity not asserted. |
| [L923][m1185] | region: My Tasks - Report | [Task][m120], [TaskDtos][m669], [TaskService][m122] | Source cited | Direct code citation; parity not asserted. |
| [L1046][m1186] | region.action: Title | [Task][m120], [TaskDtos][m669], [TaskService][m122] | Parent cited | Owning component region My Tasks - Report (L923) is cited; parity not asserted. |
| [L1058][m1187] | region.action: Claim | [Task][m120], [TaskDtos][m669], [TaskService][m122] | Parent cited | Owning component region My Tasks - Report (L923) is cited; parity not asserted. |
| [L1086][m1188] | region.action: Approve | [Task][m120], [TaskDtos][m669], [TaskService][m122] | Parent cited | Owning component region My Tasks - Report (L923) is cited; parity not asserted. |
| [L1114][m1189] | region.action: Reject | [Task][m120], [TaskDtos][m669], [TaskService][m122] | Parent cited | Owning component region My Tasks - Report (L923) is cited; parity not asserted. |
| [L1143][m1190] | item: P21_TASK_ID | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1173][m1191] | item: P21_SORT_BY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1238][m1192] | item: P21_SHOW_EXPIRED | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1293][m1193] | dynamic-action: Show Success Message | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1309][m1194] | dynamic-action.action: Execute JavaScript Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1326][m1195] | dynamic-action: Claim | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1343][m1196] | dynamic-action.action: Set Value | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1366][m1197] | dynamic-action.action: Execute Server-side Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1388][m1198] | dynamic-action.action: Execute JavaScript Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1405][m1199] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1420][m1200] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1435][m1201] | dynamic-action: Approve | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1452][m1202] | dynamic-action.action: Set Value | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1475][m1203] | dynamic-action.action: Execute Server-side Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1497][m1204] | dynamic-action.action: Execute JavaScript Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1514][m1205] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1529][m1206] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1544][m1207] | dynamic-action: Reject | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1561][m1208] | dynamic-action.action: Set Value | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1584][m1209] | dynamic-action.action: Execute Server-side Code | [Tasks][m30] | Source cited | Direct code citation; parity not asserted. |
| [L1606][m1210] | dynamic-action.action: Execute JavaScript Code | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1623][m1211] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1638][m1212] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1653][m1213] | dynamic-action: Refresh - My Tasks - Report | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1669][m1214] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1684][m1215] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1699][m1216] | dynamic-action: Refresh - My Tasks - Report | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L1716][m1217] | dynamic-action.action: Refresh | [Tasks][m30] | Source cited | Direct code citation; parity not asserted. |
| [L1731][m1218] | dynamic-action.action: Refresh | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L165][m1219] | lov: UNIFIED_TASK_LIST.LOV.DUE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L204][m1220] | lov: UNIFIED_TASK_LIST.LOV.TYPE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L248][m1221] | lov: (inline) P21_CATEGORY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L294][m1222] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L339][m1223] | lov: UNIFIED_TASK_LIST.LOV.STATE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L383][m1224] | lov: (inline) P21_OUTCOME | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L428][m1225] | lov: (inline) P21_APPLICATION | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L473][m1226] | lov: (inline) P21_INITIATOR | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L523][m1227] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L585][m1228] | lov: UNIFIED_TASK_LIST.LOV.DUE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L619][m1229] | lov: UNIFIED_TASK_LIST.LOV.TYPE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L699][m1230] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L739][m1231] | lov: UNIFIED_TASK_LIST.LOV.STATE | [Tasks][m30] | Page context | Owning page only; no independent target attested. |
| [L903][m1232] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | [Tasks][m30] | Parent cited | Owning component region.filter P21_INITIATED (L885) is cited; parity not asserted. |
| [L1212][m1233] | lov: (inline) P21_SORT_BY | [Tasks][m30] | Page context | Owning page only; no independent target attested. |

#### P22 — Quick Edit

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1236] | page: Quick Edit | [EmployeeController][m503], [EmployeeGridRow][m1234], [EmployeeService][m504], [QuickEdit][m1235] | Mapped | A7; A19; A20; A21; Staged row editing and batch save. See A19, A20 and A36. |
| [L41][m1237] | region: Breadcrumb | [QuickEdit][m1235] | Source cited | Direct code citation; parity not asserted. |
| [L84][m1238] | region: Quick Edit | [EmployeeService][m504], [QuickEdit][m1235] | Source cited | Direct code citation; parity not asserted. |
| [L184][m1239] | region.saved-report: Primary Report | [EmployeeService][m504], [QuickEdit][m1235] | Parent cited | Owning component region Quick Edit (L84) is cited; parity not asserted. |
| [L191][m1240] | region.column: APEX$ROW_ACTION | [EmployeeService][m504], [QuickEdit][m1235] | Parent cited | Owning component region Quick Edit (L84) is cited; parity not asserted. |
| [L200][m1241] | region.column: APEX$ROW_SELECTOR | [EmployeeService][m504], [QuickEdit][m1235] | Parent cited | Owning component region Quick Edit (L84) is cited; parity not asserted. |
| [L214][m1242] | region.column: EMPLOYEE_ID | [QuickEdit][m1235], [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L261][m1243] | region.column: FIRST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L316][m1244] | region.column: LAST_NAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L371][m1245] | region.column: EMAIL | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L426][m1246] | region.column: PHONE_NUMBER | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L481][m1247] | region.column: HIRE_DATE | [apex-fields.ts][m20], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L536][m1248] | region.column: JOB_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L592][m1249] | region.column: SALARY | [apex-fields.ts][m20], [rules.ts][m543] | Source cited | Direct code citation; parity not asserted. |
| [L642][m1250] | region.column: COMMISSION_PCT | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L689][m1251] | region.column: MANAGER_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L744][m1252] | region.column: DEPARTMENT_ID | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L839][m1255] | process: Quick Edit - Save Interactive Grid Data | [EmployeeController][m503], [EmployeeGridRow][m1234], [EmployeeService][m504], [EmployeeBatchRequest][m1253], [EmployeeBatchResponse][m1254], [EmployeeDto][m507], [Employee][m505], [RowVersion][m561], [ApexMessages][m562], [QuickEdit][m1235], [apex-fields.ts][m20] | Mapped | A19; A20; A21; A27; A29; See the mapped target and source. |
| [L559][m1256] | lov: JOBS | [apex-fields.ts][m20] | Parent cited | Owning component region.column JOB_ID (L536) is cited; parity not asserted. |
| [L712][m1257] | lov: MANAGERS | [apex-fields.ts][m20] | Parent cited | Owning component region.column MANAGER_ID (L689) is cited; parity not asserted. |
| [L767][m1258] | lov: DEPARTMENTS | [apex-fields.ts][m20] | Parent cited | Owning component region.column DEPARTMENT_ID (L744) is cited; parity not asserted. |

#### P9999 — Login Page

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1260] | page: Login Page | [AuthController][m68], [LoginPage][m1259] | Mapped | A2; A7; See the mapped target and source. |
| [L41][m1261] | region: HR APP | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L83][m1262] | item: P9999_USERNAME | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L144][m1263] | item: P9999_PASSWORD | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L198][m1264] | item: P9999_REMEMBER | [apex-fields.ts][m20] | Source cited | Direct code citation; parity not asserted. |
| [L252][m1265] | button: LOGIN | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L281][m1270] | process: Login | [AuthController][m68], [AuthService][m1266], [LoginRequest][m1267], [LoginResponse][m1268], [UserInfo][m1269], [LoginPage][m1259], [ApiService][m512], [SessionService][m61], [AppUserDetailsService][m71] | Mapped | A2; A30; See the mapped target and source. |
| [L303][m1271] | process.parameter: p_username | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L320][m1272] | process.parameter: p_password | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L337][m1273] | process.parameter: p_set_persistent_auth | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L353][m1274] | process: Set Username Cookie | [LoginPage][m1259] | Mapped | Browser remembers the username with consent. See A38. |
| [L375][m1275] | process.parameter: p_username | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L393][m1276] | process.parameter: p_consent | [LoginPage][m1259] | Page context | Owning page only; no independent target attested. |
| [L410][m1277] | process: Get Username Cookie | [LoginPage][m1259] | Mapped | Read remembered username from browser storage. See A38. |
| [L429][m1278] | process: Clear Page(s) Cache | [LoginPage][m1259] | Mapped | Component state resets on leaving the route. See A38. |

### f102

1049 export rows.

#### Shared and application components

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1279] | application: HR APP | — | Reference only | Not baseline (A1). |
| [L117][m1280] | application.substitution: APP_NAME(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L126][m1281] | application.component-setting: NATIVE_DISPLAY_SELECTOR(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L135][m1282] | application.component-setting: NATIVE_OPEN_AI_ASSISTANT(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L144][m1283] | application.component-setting: NATIVE_DATE_PICKER_APEX(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L159][m1284] | application.component-setting: NATIVE_GEOCODED_ADDRESS(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L175][m1285] | application.component-setting: NATIVE_MAP_REGION(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L184][m1286] | application.component-setting: NATIVE_ADFBC(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L193][m1287] | application.component-setting: NATIVE_GEOCODING(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L205][m1288] | application.component-setting: NATIVE_SINGLE_CHECKBOX(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L218][m1289] | application.component-setting: NATIVE_IR(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L227][m1290] | application.component-setting: NATIVE_SELECT_MANY(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L239][m1291] | application.component-setting: NATIVE_COLOR_PICKER(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L252][m1292] | application.component-setting: NATIVE_STAR_RATING(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L265][m1293] | application.component-setting: NATIVE_YES_NO(application:HR APP) | — | Reference only | Not baseline (A1). |
| [L2][m1294] | lov: MANAGERS | — | Reference only | Not baseline (A1). |
| [L27][m1295] | lov: LOCATIONS | — | Reference only | Not baseline (A1). |
| [L55][m1296] | lov: COUNTRIES | — | Reference only | Not baseline (A1). |
| [L75][m1297] | lov: EMPLOYEES | — | Reference only | Not baseline (A1). |
| [L100][m1298] | lov: JOBS | — | Reference only | Not baseline (A1). |
| [L120][m1299] | lov: DEPARTMENTS | — | Reference only | Not baseline (A1). |
| [L140][m1300] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | — | Reference only | Not baseline (A1). |
| [L162][m1301] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | — | Reference only | Not baseline (A1). |
| [L184][m1302] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L196][m1303] | lov.entry: Last hour(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L203][m1304] | lov.entry: Last 24 hours(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L210][m1305] | lov.entry: Last 7 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L217][m1306] | lov.entry: Last 30 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L224][m1307] | lov.entry: Older than 30 days(lov:WORKFLOW_CONSOLE.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L231][m1308] | lov: UNIFIED_TASK_LIST.LOV.DUE | — | Reference only | Not baseline (A1). |
| [L243][m1309] | lov.entry: Overdue(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L250][m1310] | lov.entry: Next hour(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L257][m1311] | lov.entry: Next 24 hours(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L264][m1312] | lov.entry: Next 7 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L271][m1313] | lov.entry: Next 30 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L278][m1314] | lov.entry: More than 30 days(lov:UNIFIED_TASK_LIST.LOV.DUE) | — | Reference only | Not baseline (A1). |
| [L285][m1315] | lov: UNIFIED_TASK_LIST.LOV.TYPE | — | Reference only | Not baseline (A1). |
| [L307][m1316] | lov: UNIFIED_TASK_LIST.LOV.STATE | — | Reference only | Not baseline (A1). |
| [L329][m1317] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L341][m1318] | lov.entry: Last hour(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L348][m1319] | lov.entry: Last 24 hours(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L355][m1320] | lov.entry: Last 7 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L362][m1321] | lov.entry: Last 30 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L369][m1322] | lov.entry: Older than 30 days(lov:UNIFIED_TASK_LIST.LOV.INITIATED) | — | Reference only | Not baseline (A1). |
| [L2][m1323] | authorization: Admin Auth Scheme | — | Reference only | Not baseline (A1). |
| [L20][m1324] | authorization: User Auth Scheme | — | Reference only | Not baseline (A1). |
| [L2][m1325] | acl-role: Admin Role | — | Reference only | Not baseline (A1). |
| [L13][m1326] | acl-role: User Role | — | Reference only | Not baseline (A1). |
| [L2][m1327] | authentication: Oracle APEX Accounts | — | Reference only | Not baseline (A1). |
| [L22][m1328] | authentication: JWT | — | Reference only | Not baseline (A1). |
| [L2][m1329] | list: Navigation Menu | — | Reference only | Not baseline (A1). |
| [L14][m1330] | list.entry: Job Titles(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L41][m1331] | list.entry: Locations(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L69][m1332] | list.entry: Requests(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L97][m1333] | list.entry: Calendar(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L125][m1334] | list.entry: Home(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L150][m1335] | list.entry: Employees(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L178][m1336] | list.entry: Hierarchy(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L206][m1337] | list.entry: Departments(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L233][m1338] | list.entry: Workflows(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L264][m1339] | list.entry: Tasks(list:Navigation Menu) | — | Reference only | Not baseline (A1). |
| [L295][m1340] | list: Navigation Bar | — | Reference only | Not baseline (A1). |
| [L307][m1341] | list.entry: Install App(list:Navigation Bar) | — | Reference only | Not baseline (A1). |
| [L331][m1342] | list.entry: &amp;APP_USER.(list:Navigation Bar) | — | Reference only | Not baseline (A1). |
| [L355][m1343] | list.entry: ---(list:Navigation Bar) | — | Reference only | Not baseline (A1). |
| [L379][m1344] | list.entry: Sign Out(list:Navigation Bar) | — | Reference only | Not baseline (A1). |
| [L2][m1345] | breadcrumb: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L8][m1346] | breadcrumb.entry: &amp;P5_FIRST_NAME. &amp;P5_LAST_NAME.(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L22][m1347] | breadcrumb.entry: Job Titles(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L36][m1348] | breadcrumb.entry: Locations(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L53][m1349] | breadcrumb.entry: Requests(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L67][m1350] | breadcrumb.entry: Calendar(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L84][m1351] | breadcrumb.entry: Home(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L98][m1352] | breadcrumb.entry: Employees(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L112][m1353] | breadcrumb.entry: Hierarchy(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L129][m1354] | breadcrumb.entry: Departments(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L143][m1355] | breadcrumb.entry: Workflows(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L160][m1356] | breadcrumb.entry: Tasks(breadcrumb:Breadcrumb) | — | Reference only | Not baseline (A1). |
| [L2][m1357] | build-option: Commented Out | — | Reference only | Not baseline (A1). |
| [L2][m1358] | static-file: icons/app-icon-32.png | — | Reference only | Not baseline (A1). |
| [L11][m1359] | static-file: icons/app-icon-192.png | — | Reference only | Not baseline (A1). |
| [L20][m1360] | static-file: icons/app-icon-512.png | — | Reference only | Not baseline (A1). |
| [L29][m1361] | static-file: icons/app-icon-256-rounded.p | — | Reference only | Not baseline (A1). |
| [L38][m1362] | static-file: icons/app-icon-144-rounded.p | — | Reference only | Not baseline (A1). |
| [L2][m1363] | task-definition: Request Approval | [WorkflowService][m116], [TransitionTable][m117], [RequestWorkflowEngine][m118], [TaskParameter][m119], [Task][m120], [TaskPolicy][m121], [TaskService][m122], [Role][m58], [SeedPasswordOverride][m59], [RequestForm][m123], [TaskDetails][m124] | Reference only | Target is the f101 implementation (A1). |
| [L33][m1364] | task-definition.parameter: 1. Employee(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L49][m1365] | task-definition.parameter: 2. Reason(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L65][m1366] | task-definition.parameter: 3. Start Date(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L81][m1367] | task-definition.parameter: 4. End Date(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L98][m1368] | task-definition.participant: Business Administrator(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L107][m1369] | task-definition.participant: Potential Owner(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L116][m1370] | task-definition.participant: Potential Owner(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L125][m1371] | task-definition.participant: Business Administrator(task-definition:Request Approval) | — | Reference only | Not baseline (A1). |
| [L2][m1372] | workflow: Request Workflow | [WorkflowService][m116], [TransitionTable][m117], [RequestForm][m123], [TaskDetails][m124] | Reference only | Target is the f101 implementation (A1). |
| [L12][m1373] | workflow.parameter: Request Subject(workflow:Request Workflow) | — | Reference only | Not baseline (A1). |
| [L26][m1374] | workflow.parameter: Request ID(workflow:Request Workflow) | — | Reference only | Not baseline (A1). |
| [L41][m1375] | workflow.version: Version 1.2(workflow:Request Workflow) | — | Reference only | Not baseline (A1). |
| [L50][m1376] | workflow.version.activity: Start(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L66][m1377] | workflow.version.activity.connection: Start(workflow.version.activity:Start) | — | Reference only | Not baseline (A1). |
| [L76][m1378] | workflow.version.activity: Request Submitted(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L100][m1379] | workflow.version.activity.connection: Evaluate days(workflow.version.activity:Request Submitted) | — | Reference only | Not baseline (A1). |
| [L110][m1380] | workflow.version.activity: More than 1 day ?(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L141][m1381] | workflow.version.activity.connection: FALSE(workflow.version.activity:More than 1 day ?) | — | Reference only | Not baseline (A1). |
| [L152][m1382] | workflow.version.activity.connection: TRUE(workflow.version.activity:More than 1 day ?) | — | Reference only | Not baseline (A1). |
| [L163][m1383] | workflow.version.activity: Request Under Review(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L187][m1384] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Request Under Review) | — | Reference only | Not baseline (A1). |
| [L197][m1385] | workflow.version.activity: Manual Approval(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L235][m1386] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L246][m1387] | workflow.version.activity.parameter: 1. Employee(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L255][m1388] | workflow.version.activity.parameter: 2. Reason(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L264][m1389] | workflow.version.activity.parameter: 3. Start Date(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L273][m1390] | workflow.version.activity.parameter: 4. End Date(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L282][m1391] | workflow.version.activity: Approved ?(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L304][m1392] | workflow.version.activity.connection: REJECTED(workflow.version.activity:Approved ?) | — | Reference only | Not baseline (A1). |
| [L316][m1393] | workflow.version.activity.connection: APPROVED(workflow.version.activity:Approved ?) | — | Reference only | Not baseline (A1). |
| [L328][m1394] | workflow.version.activity: Request Approved(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L352][m1395] | workflow.version.activity.connection: Request Approved(workflow.version.activity:Request Approved) | — | Reference only | Not baseline (A1). |
| [L362][m1396] | workflow.version.activity: Request Rejected(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L386][m1397] | workflow.version.activity.connection: Request Rejected(workflow.version.activity:Request Rejected) | — | Reference only | Not baseline (A1). |
| [L396][m1398] | workflow.version.activity: End(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L415][m1399] | workflow.version.variable: Task Outcome(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L430][m1400] | workflow.version.participant: Workflow Administrator(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L440][m1401] | workflow.version.participant: Workflow Owner(workflow.version:Version 1.2) | — | Reference only | Not baseline (A1). |
| [L450][m1402] | workflow.version: Version 1.1(workflow:Request Workflow) | — | Reference only | Not baseline (A1). |
| [L459][m1403] | workflow.version.activity: Start(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L475][m1404] | workflow.version.activity.connection: Start(workflow.version.activity:Start) | — | Reference only | Not baseline (A1). |
| [L485][m1405] | workflow.version.activity: Request Submitted(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L509][m1406] | workflow.version.activity.connection: Evaluate days(workflow.version.activity:Request Submitted) | — | Reference only | Not baseline (A1). |
| [L519][m1407] | workflow.version.activity: More than 1 day ?(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L549][m1408] | workflow.version.activity.connection: TRUE(workflow.version.activity:More than 1 day ?) | — | Reference only | Not baseline (A1). |
| [L560][m1409] | workflow.version.activity.connection: FALSE(workflow.version.activity:More than 1 day ?) | — | Reference only | Not baseline (A1). |
| [L571][m1410] | workflow.version.activity: Request Under Review(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L595][m1411] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Request Under Review) | — | Reference only | Not baseline (A1). |
| [L605][m1412] | workflow.version.activity: Manual Approval(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L643][m1413] | workflow.version.activity.connection: Manual Approval(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L654][m1414] | workflow.version.activity.parameter: 1. Employee(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L663][m1415] | workflow.version.activity.parameter: 2. Reason(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L672][m1416] | workflow.version.activity.parameter: 3. Start Date(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L681][m1417] | workflow.version.activity.parameter: 4. End Date(workflow.version.activity:Manual Approval) | — | Reference only | Not baseline (A1). |
| [L690][m1418] | workflow.version.activity: Approved ?(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L712][m1419] | workflow.version.activity.connection: REJECTED(workflow.version.activity:Approved ?) | — | Reference only | Not baseline (A1). |
| [L724][m1420] | workflow.version.activity.connection: APPROVED(workflow.version.activity:Approved ?) | — | Reference only | Not baseline (A1). |
| [L736][m1421] | workflow.version.activity: Request Approved(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L760][m1422] | workflow.version.activity.connection: Request Approved(workflow.version.activity:Request Approved) | — | Reference only | Not baseline (A1). |
| [L770][m1423] | workflow.version.activity: Request Rejected(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L794][m1424] | workflow.version.activity.connection: Request Rejected(workflow.version.activity:Request Rejected) | — | Reference only | Not baseline (A1). |
| [L804][m1425] | workflow.version.activity: End(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L823][m1426] | workflow.version.variable: Task Outcome(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L838][m1427] | workflow.version.participant: Workflow Administrator(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L848][m1428] | workflow.version.participant: Workflow Owner(workflow.version:Version 1.1) | — | Reference only | Not baseline (A1). |
| [L2][m1429] | plugin: Avatar | — | Reference only | Not baseline (A1). |
| [L431][m1430] | plugin: Badge | — | Reference only | Not baseline (A1). |
| [L785][m1431] | plugin: Button | — | Reference only | Not baseline (A1). |
| [L980][m1432] | plugin: Comments | — | Reference only | Not baseline (A1). |
| [L1642][m1433] | plugin: Content Row | — | Reference only | Not baseline (A1). |
| [L3102][m1434] | plugin: Media List | — | Reference only | Not baseline (A1). |
| [L4021][m1435] | plugin: Timeline | — | Reference only | Not baseline (A1). |
| [L2][m1436] | theme.breadcrumb-template: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L2][m1437] | theme.button-template: Icon | — | Reference only | Not baseline (A1). |
| [L57][m1438] | theme.button-template: Text | — | Reference only | Not baseline (A1). |
| [L75][m1439] | theme.button-template: Text with Icon | — | Reference only | Not baseline (A1). |
| [L2][m1440] | theme.classic-report-template: Alerts | — | Reference only | Not baseline (A1). |
| [L66][m1441] | theme.classic-report-template: Badge List | — | Reference only | Not baseline (A1). |
| [L373][m1442] | theme.classic-report-template: Cards | — | Reference only | Not baseline (A1). |
| [L800][m1443] | theme.classic-report-template: Comments | — | Reference only | Not baseline (A1). |
| [L931][m1444] | theme.classic-report-template: Content Row | — | Reference only | Not baseline (A1). |
| [L1138][m1445] | theme.classic-report-template: Contextual Info | — | Reference only | Not baseline (A1). |
| [L1236][m1446] | theme.classic-report-template: Media List | — | Reference only | Not baseline (A1). |
| [L1533][m1447] | theme.classic-report-template: Search Results | — | Reference only | Not baseline (A1). |
| [L1634][m1448] | theme.classic-report-template: Standard | — | Reference only | Not baseline (A1). |
| [L1847][m1449] | theme.classic-report-template: Timeline | — | Reference only | Not baseline (A1). |
| [L1969][m1450] | theme.classic-report-template: Value Attribute Pairs - Colu | — | Reference only | Not baseline (A1). |
| [L2159][m1451] | theme.classic-report-template: Value Attribute Pairs - Row | — | Reference only | Not baseline (A1). |
| [L2][m1452] | theme.field-template: Hidden | — | Reference only | Not baseline (A1). |
| [L41][m1453] | theme.field-template: Optional | — | Reference only | Not baseline (A1). |
| [L81][m1454] | theme.field-template: Optional - Above | — | Reference only | Not baseline (A1). |
| [L120][m1455] | theme.field-template: Optional - Floating | — | Reference only | Not baseline (A1). |
| [L159][m1456] | theme.field-template: Required | — | Reference only | Not baseline (A1). |
| [L245][m1457] | theme.field-template: Required - Above | — | Reference only | Not baseline (A1). |
| [L331][m1458] | theme.field-template: Required - Floating | — | Reference only | Not baseline (A1). |
| [L2][m1459] | theme.legacy-calendar-template: Calendar | — | Reference only | Not baseline (A1). |
| [L2][m1460] | theme.list-template: Top Navigation Tabs | — | Reference only | Not baseline (A1). |
| [L140][m1461] | theme.list-template: Top Navigation Mega Menu | — | Reference only | Not baseline (A1). |
| [L409][m1462] | theme.list-template: Wizard Progress | — | Reference only | Not baseline (A1). |
| [L532][m1463] | theme.list-template: Menu Bar | — | Reference only | Not baseline (A1). |
| [L658][m1464] | theme.list-template: Badge List | — | Reference only | Not baseline (A1). |
| [L981][m1465] | theme.list-template: Media List | — | Reference only | Not baseline (A1). |
| [L1252][m1466] | theme.list-template: Side Navigation Menu | — | Reference only | Not baseline (A1). |
| [L1496][m1467] | theme.list-template: Top Navigation Menu | — | Reference only | Not baseline (A1). |
| [L1622][m1468] | theme.list-template: Navigation Bar | — | Reference only | Not baseline (A1). |
| [L1700][m1469] | theme.list-template: Cards | — | Reference only | Not baseline (A1). |
| [L2145][m1470] | theme.list-template: Tabs | — | Reference only | Not baseline (A1). |
| [L2315][m1471] | theme.list-template: Menu Popup | — | Reference only | Not baseline (A1). |
| [L2406][m1472] | theme.list-template: Links List | — | Reference only | Not baseline (A1). |
| [L2][m1473] | theme.page-template: Drawer | — | Reference only | Not baseline (A1). |
| [L313][m1474] | theme.page-template: Marquee | — | Reference only | Not baseline (A1). |
| [L729][m1475] | theme.page-template: Modal Dialog | — | Reference only | Not baseline (A1). |
| [L963][m1476] | theme.page-template: Login | — | Reference only | Not baseline (A1). |
| [L1233][m1477] | theme.page-template: Wizard Modal Dialog | — | Reference only | Not baseline (A1). |
| [L1464][m1478] | theme.page-template: Left Side Column | — | Reference only | Not baseline (A1). |
| [L1856][m1479] | theme.page-template: Right Side Column | — | Reference only | Not baseline (A1). |
| [L2252][m1480] | theme.page-template: Left and Right Side Columns | — | Reference only | Not baseline (A1). |
| [L2666][m1481] | theme.page-template: Minimal (No Navigation) | — | Reference only | Not baseline (A1). |
| [L3040][m1482] | theme.page-template: Standard | — | Reference only | Not baseline (A1). |
| [L2][m1483] | theme.popup-lov-template: Search Dialog | — | Reference only | Not baseline (A1). |
| [L2][m1484] | theme.region-template: Alert | — | Reference only | Not baseline (A1). |
| [L259][m1485] | theme.region-template: Blank with Attributes | — | Reference only | Not baseline (A1). |
| [L276][m1486] | theme.region-template: Blank with Attributes (No Grid) | — | Reference only | Not baseline (A1). |
| [L293][m1487] | theme.region-template: Buttons Container | — | Reference only | Not baseline (A1). |
| [L402][m1488] | theme.region-template: Cards Container | — | Reference only | Not baseline (A1). |
| [L494][m1489] | theme.region-template: Carousel Container | — | Reference only | Not baseline (A1). |
| [L964][m1490] | theme.region-template: Collapsible | — | Reference only | Not baseline (A1). |
| [L1505][m1491] | theme.region-template: Content Block | — | Reference only | Not baseline (A1). |
| [L1708][m1492] | theme.region-template: Hero | — | Reference only | Not baseline (A1). |
| [L1865][m1493] | theme.region-template: Image | — | Reference only | Not baseline (A1). |
| [L2174][m1494] | theme.region-template: Inline Dialog | — | Reference only | Not baseline (A1). |
| [L2351][m1495] | theme.region-template: Inline Drawer | — | Reference only | Not baseline (A1). |
| [L2534][m1496] | theme.region-template: Inline Popup | — | Reference only | Not baseline (A1). |
| [L2789][m1497] | theme.region-template: Interactive Report | — | Reference only | Not baseline (A1). |
| [L2852][m1498] | theme.region-template: Item Container | — | Reference only | Not baseline (A1). |
| [L2963][m1499] | theme.region-template: Login | — | Reference only | Not baseline (A1). |
| [L3055][m1500] | theme.region-template: Search Results Container | — | Reference only | Not baseline (A1). |
| [L3187][m1501] | theme.region-template: Standard | — | Reference only | Not baseline (A1). |
| [L3715][m1502] | theme.region-template: Tabs Container | — | Reference only | Not baseline (A1). |
| [L3837][m1503] | theme.region-template: Title Bar | — | Reference only | Not baseline (A1). |
| [L3954][m1504] | theme.region-template: Wizard Container | — | Reference only | Not baseline (A1). |
| [L3][m1505] | theme.theme: Universal Theme | — | Reference only | Not baseline (A1). |
| [L2][m1506] | page-group: Administration | — | Reference only | Not baseline (A1). |
| [L2][m1507] | theme.global-template-option: Deferred Page Rendering | — | Reference only | Not baseline (A1). |
| [L20][m1508] | theme.global-template-option: Center | — | Reference only | Not baseline (A1). |
| [L36][m1509] | theme.global-template-option: End | — | Reference only | Not baseline (A1). |
| [L52][m1510] | theme.global-template-option: Show Form Labels Above | — | Reference only | Not baseline (A1). |
| [L71][m1511] | theme.global-template-option: Stretch Form Fields | — | Reference only | Not baseline (A1). |
| [L87][m1512] | theme.global-template-option: Display as Block | — | Reference only | Not baseline (A1). |
| [L106][m1513] | theme.global-template-option: Display as Block | — | Reference only | Not baseline (A1). |
| [L125][m1514] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L144][m1515] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L163][m1516] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L182][m1517] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L201][m1518] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L220][m1519] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L239][m1520] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L258][m1521] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L277][m1522] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L296][m1523] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L315][m1524] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L334][m1525] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L353][m1526] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L372][m1527] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L391][m1528] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L410][m1529] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L429][m1530] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L448][m1531] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L467][m1532] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L486][m1533] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L505][m1534] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L524][m1535] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L543][m1536] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L562][m1537] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L581][m1538] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L600][m1539] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L619][m1540] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L638][m1541] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L657][m1542] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L676][m1543] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L695][m1544] | theme.global-template-option: Medium | — | Reference only | Not baseline (A1). |
| [L714][m1545] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L733][m1546] | theme.global-template-option: Display as Pill Button | — | Reference only | Not baseline (A1). |
| [L752][m1547] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L768][m1548] | theme.global-template-option: X Large | — | Reference only | Not baseline (A1). |
| [L784][m1549] | theme.global-template-option: Stretch Form Item | — | Reference only | Not baseline (A1). |
| [L821][m1550] | theme.global-template-option: H1 | — | Reference only | Not baseline (A1). |
| [L840][m1551] | theme.global-template-option: H2 | — | Reference only | Not baseline (A1). |
| [L859][m1552] | theme.global-template-option: H3 | — | Reference only | Not baseline (A1). |
| [L878][m1553] | theme.global-template-option: H4 | — | Reference only | Not baseline (A1). |
| [L897][m1554] | theme.global-template-option: H5 | — | Reference only | Not baseline (A1). |
| [L916][m1555] | theme.global-template-option: H6 | — | Reference only | Not baseline (A1). |
| [L935][m1556] | theme.global-template-option: Bold | — | Reference only | Not baseline (A1). |
| [L951][m1557] | theme.global-template-option: Normal | — | Reference only | Not baseline (A1). |
| [L967][m1558] | theme.global-template-option: Remove Padding | — | Reference only | Not baseline (A1). |
| [L986][m1559] | theme.global-template-option: Display as Link | — | Reference only | Not baseline (A1). |
| [L1005][m1560] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L1021][m1561] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1037][m1562] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L1053][m1563] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1069][m1564] | theme.global-template-option: Tiny | — | Reference only | Not baseline (A1). |
| [L1088][m1565] | theme.global-template-option: Standard | — | Reference only | Not baseline (A1). |
| [L1107][m1566] | theme.global-template-option: Primary | — | Reference only | Not baseline (A1). |
| [L1123][m1567] | theme.global-template-option: Stretch | — | Reference only | Not baseline (A1). |
| [L1142][m1568] | theme.global-template-option: Danger | — | Reference only | Not baseline (A1). |
| [L1158][m1569] | theme.global-template-option: Success | — | Reference only | Not baseline (A1). |
| [L1174][m1570] | theme.global-template-option: Remove UI Decoration | — | Reference only | Not baseline (A1). |
| [L1190][m1571] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1209][m1572] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L1225][m1573] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L1244][m1574] | theme.global-template-option: Warning | — | Reference only | Not baseline (A1). |
| [L1260][m1575] | theme.global-template-option: Simple | — | Reference only | Not baseline (A1). |
| [L1276][m1576] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1292][m1577] | theme.global-template-option: Small | — | Reference only | Not baseline (A1). |
| [L1308][m1578] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1324][m1579] | theme.global-template-option: First Button | — | Reference only | Not baseline (A1). |
| [L1343][m1580] | theme.global-template-option: Inner Button | — | Reference only | Not baseline (A1). |
| [L1359][m1581] | theme.global-template-option: Last Button | — | Reference only | Not baseline (A1). |
| [L1375][m1582] | theme.global-template-option: Left | — | Reference only | Not baseline (A1). |
| [L1394][m1583] | theme.global-template-option: Large | — | Reference only | Not baseline (A1). |
| [L1410][m1584] | theme.global-template-option: X Large | — | Reference only | Not baseline (A1). |
| [L1426][m1585] | theme.global-template-option: Slim | — | Reference only | Not baseline (A1). |
| [L1445][m1586] | theme.global-template-option: None | — | Reference only | Not baseline (A1). |
| [L2][m1587] | theme.template-option-group: Position | — | Reference only | Not baseline (A1). |
| [L16][m1588] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L27][m1589] | theme.template-option-group: Page Layout | — | Reference only | Not baseline (A1). |
| [L39][m1590] | theme.template-option-group: Page Background | — | Reference only | Not baseline (A1). |
| [L51][m1591] | theme.template-option-group: Alert Title | — | Reference only | Not baseline (A1). |
| [L66][m1592] | theme.template-option-group: Alert Icons | — | Reference only | Not baseline (A1). |
| [L81][m1593] | theme.template-option-group: Alert Display | — | Reference only | Not baseline (A1). |
| [L95][m1594] | theme.template-option-group: Alert Type | — | Reference only | Not baseline (A1). |
| [L109][m1595] | theme.template-option-group: Style | — | Reference only | Not baseline (A1). |
| [L124][m1596] | theme.template-option-group: Body Padding | — | Reference only | Not baseline (A1). |
| [L139][m1597] | theme.template-option-group: Body Height | — | Reference only | Not baseline (A1). |
| [L154][m1598] | theme.template-option-group: Timer | — | Reference only | Not baseline (A1). |
| [L169][m1599] | theme.template-option-group: Accent | — | Reference only | Not baseline (A1). |
| [L184][m1600] | theme.template-option-group: Header | — | Reference only | Not baseline (A1). |
| [L199][m1601] | theme.template-option-group: Body Overflow | — | Reference only | Not baseline (A1). |
| [L213][m1602] | theme.template-option-group: Animation | — | Reference only | Not baseline (A1). |
| [L228][m1603] | theme.template-option-group: Collapsible Button Icons | — | Reference only | Not baseline (A1). |
| [L243][m1604] | theme.template-option-group: Collapsible Icon Position | — | Reference only | Not baseline (A1). |
| [L258][m1605] | theme.template-option-group: Default State | — | Reference only | Not baseline (A1). |
| [L272][m1606] | theme.template-option-group: Region Title | — | Reference only | Not baseline (A1). |
| [L286][m1607] | theme.template-option-group: Body Style | — | Reference only | Not baseline (A1). |
| [L301][m1608] | theme.template-option-group: Heading Font | — | Reference only | Not baseline (A1). |
| [L316][m1609] | theme.template-option-group: Icon Shape | — | Reference only | Not baseline (A1). |
| [L331][m1610] | theme.template-option-group: Display Icon | — | Reference only | Not baseline (A1). |
| [L346][m1611] | theme.template-option-group: Ratio | — | Reference only | Not baseline (A1). |
| [L357][m1612] | theme.template-option-group: Scale | — | Reference only | Not baseline (A1). |
| [L368][m1613] | theme.template-option-group: Shape | — | Reference only | Not baseline (A1). |
| [L379][m1614] | theme.template-option-group: Filter | — | Reference only | Not baseline (A1). |
| [L390][m1615] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L401][m1616] | theme.template-option-group: Position | — | Reference only | Not baseline (A1). |
| [L415][m1617] | theme.template-option-group: Callout Position | — | Reference only | Not baseline (A1). |
| [L430][m1618] | theme.template-option-group: Alignment | — | Reference only | Not baseline (A1). |
| [L445][m1619] | theme.template-option-group: Login Header | — | Reference only | Not baseline (A1). |
| [L460][m1620] | theme.template-option-group: Result Appearance | — | Reference only | Not baseline (A1). |
| [L472][m1621] | theme.template-option-group: Icon Size | — | Reference only | Not baseline (A1). |
| [L484][m1622] | theme.template-option-group: Layout | — | Reference only | Not baseline (A1). |
| [L496][m1623] | theme.template-option-group: Tab Style | — | Reference only | Not baseline (A1). |
| [L508][m1624] | theme.template-option-group: Tabs Size | — | Reference only | Not baseline (A1). |
| [L520][m1625] | theme.template-option-group: Hide Steps For | — | Reference only | Not baseline (A1). |
| [L531][m1626] | theme.template-option-group: Style | — | Reference only | Not baseline (A1). |
| [L546][m1627] | theme.template-option-group: Badge Size | — | Reference only | Not baseline (A1). |
| [L557][m1628] | theme.template-option-group: Layout | — | Reference only | Not baseline (A1). |
| [L571][m1629] | theme.template-option-group: Icon Shape | — | Reference only | Not baseline (A1). |
| [L586][m1630] | theme.template-option-group: Animation | — | Reference only | Not baseline (A1). |
| [L601][m1631] | theme.template-option-group: Body Text | — | Reference only | Not baseline (A1). |
| [L616][m1632] | theme.template-option-group: Icons | — | Reference only | Not baseline (A1). |
| [L631][m1633] | theme.template-option-group: Comments Style | — | Reference only | Not baseline (A1). |
| [L646][m1634] | theme.template-option-group: Title | — | Reference only | Not baseline (A1). |
| [L658][m1635] | theme.template-option-group: Selection | — | Reference only | Not baseline (A1). |
| [L670][m1636] | theme.template-option-group: Icon | — | Reference only | Not baseline (A1). |
| [L682][m1637] | theme.template-option-group: Description | — | Reference only | Not baseline (A1). |
| [L694][m1638] | theme.template-option-group: Misc | — | Reference only | Not baseline (A1). |
| [L706][m1639] | theme.template-option-group: Actions | — | Reference only | Not baseline (A1). |
| [L718][m1640] | theme.template-option-group: Content Alignment | — | Reference only | Not baseline (A1). |
| [L730][m1641] | theme.template-option-group: Display Items | — | Reference only | Not baseline (A1). |
| [L742][m1642] | theme.template-option-group: Display Labels | — | Reference only | Not baseline (A1). |
| [L754][m1643] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L766][m1644] | theme.template-option-group: Report Border | — | Reference only | Not baseline (A1). |
| [L781][m1645] | theme.template-option-group: Alternating Rows | — | Reference only | Not baseline (A1). |
| [L795][m1646] | theme.template-option-group: Row Highlighting | — | Reference only | Not baseline (A1). |
| [L809][m1647] | theme.template-option-group: Label Width | — | Reference only | Not baseline (A1). |
| [L821][m1648] | theme.template-option-group: Desktop | — | Reference only | Not baseline (A1). |
| [L836][m1649] | theme.template-option-group: Mobile | — | Reference only | Not baseline (A1). |
| [L851][m1650] | theme.template-option-group: Layout | — | Reference only | Not baseline (A1). |
| [L863][m1651] | theme.template-option-group: Label Display | — | Reference only | Not baseline (A1). |
| [L874][m1652] | theme.template-option-group: Style | — | Reference only | Not baseline (A1). |
| [L886][m1653] | theme.template-option-group: Badge Size | — | Reference only | Not baseline (A1). |
| [L897][m1654] | theme.template-option-group: Icon Shape | — | Reference only | Not baseline (A1). |
| [L912][m1655] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L924][m1656] | theme.template-option-group: Collapse Mode | — | Reference only | Not baseline (A1). |
| [L935][m1657] | theme.template-option-group: Animation | — | Reference only | Not baseline (A1). |
| [L950][m1658] | theme.template-option-group: Icons | — | Reference only | Not baseline (A1). |
| [L962][m1659] | theme.template-option-group: Body Text | — | Reference only | Not baseline (A1). |
| [L977][m1660] | theme.template-option-group: Display Icons | — | Reference only | Not baseline (A1). |
| [L989][m1661] | theme.template-option-group: Required Indicator | — | Reference only | Not baseline (A1). |
| [L1001][m1662] | theme.template-option-group: Icon Hover Animation | — | Reference only | Not baseline (A1). |
| [L1013][m1663] | theme.template-option-group: Icon Position | — | Reference only | Not baseline (A1). |
| [L1027][m1664] | theme.template-option-group: Sort Order Alignment | — | Reference only | Not baseline (A1). |
| [L1042][m1665] | theme.template-option-group: Label Position | — | Reference only | Not baseline (A1). |
| [L1057][m1666] | theme.template-option-group: Item Width | — | Reference only | Not baseline (A1). |
| [L1072][m1667] | theme.template-option-group: Item Pre Text | — | Reference only | Not baseline (A1). |
| [L1087][m1668] | theme.template-option-group: Item Post Text | — | Reference only | Not baseline (A1). |
| [L1102][m1669] | theme.template-option-group: Top Margin | — | Reference only | Not baseline (A1). |
| [L1117][m1670] | theme.template-option-group: Bottom Margin | — | Reference only | Not baseline (A1). |
| [L1132][m1671] | theme.template-option-group: Right Margin | — | Reference only | Not baseline (A1). |
| [L1147][m1672] | theme.template-option-group: Left Margin | — | Reference only | Not baseline (A1). |
| [L1162][m1673] | theme.template-option-group: Bottom Margin | — | Reference only | Not baseline (A1). |
| [L1177][m1674] | theme.template-option-group: Left Margin | — | Reference only | Not baseline (A1). |
| [L1192][m1675] | theme.template-option-group: Right Margin | — | Reference only | Not baseline (A1). |
| [L1207][m1676] | theme.template-option-group: Top Margin | — | Reference only | Not baseline (A1). |
| [L1222][m1677] | theme.template-option-group: Item Group Display | — | Reference only | Not baseline (A1). |
| [L1237][m1678] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L1249][m1679] | theme.template-option-group: Pagination Display | — | Reference only | Not baseline (A1). |
| [L1264][m1680] | theme.template-option-group: Heading Level | — | Reference only | Not baseline (A1). |
| [L1276][m1681] | theme.template-option-group: Display Text Style | — | Reference only | Not baseline (A1). |
| [L1291][m1682] | theme.template-option-group: Content Padding | — | Reference only | Not baseline (A1). |
| [L1306][m1683] | theme.template-option-group: Style | — | Reference only | Not baseline (A1). |
| [L1321][m1684] | theme.template-option-group: Spacing Top | — | Reference only | Not baseline (A1). |
| [L1336][m1685] | theme.template-option-group: Spacing Bottom | — | Reference only | Not baseline (A1). |
| [L1351][m1686] | theme.template-option-group: Size | — | Reference only | Not baseline (A1). |
| [L1366][m1687] | theme.template-option-group: Item Spacing | — | Reference only | Not baseline (A1). |
| [L1381][m1688] | theme.template-option-group: Type | — | Reference only | Not baseline (A1). |
| [L1393][m1689] | theme.template-option-group: Width | — | Reference only | Not baseline (A1). |
| [L1408][m1690] | theme.template-option-group: Spacing Left | — | Reference only | Not baseline (A1). |
| [L1423][m1691] | theme.template-option-group: Spacing Right | — | Reference only | Not baseline (A1). |
| [L1438][m1692] | theme.template-option-group: Button Set | — | Reference only | Not baseline (A1). |
| [L1453][m1693] | theme.template-option-group: Label Alignment | — | Reference only | Not baseline (A1). |
| [L1468][m1694] | theme.template-option-group: Item Size | — | Reference only | Not baseline (A1). |
| [L63][m1695] | theme.style: Redwood Light | — | Reference only | Not baseline (A1). |
| [L83][m1696] | theme.style: Vita | — | Reference only | Not baseline (A1). |
| [L98][m1697] | theme.style: Vita - Dark | — | Reference only | Not baseline (A1). |
| [L113][m1698] | theme.style: Vita - Red | — | Reference only | Not baseline (A1). |
| [L128][m1699] | theme.style: Vita - Slate | — | Reference only | Not baseline (A1). |

#### P0 — Global Page

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1700] | page: Global Page | [App][m76] | Reference only | Target is the f101 implementation (A1). |

#### P1 — Home

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1701] | page: Home | [DashboardController][m475], [DashboardService][m476], [DashboardDtos][m477], [DbClock][m478], [Home][m479] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1702] | region: Employees Distribution by Department | — | Reference only | Not baseline (A1). |
| [L117][m1703] | region.series: Employee Distribution | — | Reference only | Not baseline (A1). |
| [L147][m1704] | region: Salary Growth Over the Years by Department | — | Reference only | Not baseline (A1). |
| [L228][m1705] | region.series: Shipping | — | Reference only | Not baseline (A1). |
| [L306][m1706] | region.series: Sales | — | Reference only | Not baseline (A1). |
| [L384][m1707] | region.series: IT | — | Reference only | Not baseline (A1). |
| [L462][m1708] | region.series: Purchasing | — | Reference only | Not baseline (A1). |
| [L540][m1709] | region.series: Finance | — | Reference only | Not baseline (A1). |
| [L619][m1710] | region.axis: x | — | Reference only | Not baseline (A1). |
| [L642][m1711] | region.axis: y | — | Reference only | Not baseline (A1). |
| [L667][m1712] | region: Employees Distribution by Job Title | — | Reference only | Not baseline (A1). |
| [L744][m1713] | region.series: Employee Distribution | — | Reference only | Not baseline (A1). |
| [L776][m1714] | region: KPI Cards | — | Reference only | Not baseline (A1). |
| [L889][m1715] | region: Salary Distribution by Department | — | Reference only | Not baseline (A1). |
| [L966][m1716] | region.series: Salary Distribution | — | Reference only | Not baseline (A1). |
| [L1004][m1717] | region.axis: x | — | Reference only | Not baseline (A1). |
| [L1026][m1718] | region.axis: y | — | Reference only | Not baseline (A1). |
| [L1052][m1719] | region: Employees by Hire Date | — | Reference only | Not baseline (A1). |
| [L1131][m1720] | region.series: Employee | — | Reference only | Not baseline (A1). |
| [L1173][m1721] | region.axis: x | — | Reference only | Not baseline (A1). |
| [L1196][m1722] | region.axis: y | — | Reference only | Not baseline (A1). |

#### P2 — Employees

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1723] | page: Employees | [EmployeeController][m503], [EmployeeService][m504], [Employee][m505], [EmployeeRepository][m506], [EmployeeDto][m507], [EmployeeFilter][m508], [EmployeeLabels][m19], [Employees][m509] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1724] | region: Employees | — | Reference only | Not baseline (A1). |
| [L161][m1725] | region.saved-report: Primary Report | — | Reference only | Not baseline (A1). |
| [L168][m1726] | region.column: MANAGER_ID | — | Reference only | Not baseline (A1). |
| [L209][m1727] | region.column: DEPARTMENT_ID | — | Reference only | Not baseline (A1). |
| [L250][m1728] | region.column: DETAILS | — | Reference only | Not baseline (A1). |
| [L300][m1729] | region.column: EDIT | — | Reference only | Not baseline (A1). |
| [L350][m1730] | region.column: EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L391][m1731] | region.column: FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L432][m1732] | region.column: LAST_NAME | — | Reference only | Not baseline (A1). |
| [L473][m1733] | region.column: EMAIL | — | Reference only | Not baseline (A1). |
| [L514][m1734] | region.column: PHONE_NUMBER | — | Reference only | Not baseline (A1). |
| [L555][m1735] | region.column: HIRE_DATE | — | Reference only | Not baseline (A1). |
| [L600][m1736] | region.column: JOB_ID | — | Reference only | Not baseline (A1). |
| [L641][m1737] | region.column: SALARY | — | Reference only | Not baseline (A1). |
| [L685][m1738] | region.column: COMMISSION_PCT | — | Reference only | Not baseline (A1). |
| [L772][m1739] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L816][m1740] | button: CREATE | — | Reference only | Not baseline (A1). |
| [L848][m1741] | dynamic-action: Edit Report - Dialog Closed | — | Reference only | Not baseline (A1). |
| [L864][m1742] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L175][m1743] | lov: MANAGERS | — | Reference only | Not baseline (A1). |
| [L216][m1744] | lov: DEPARTMENTS | — | Reference only | Not baseline (A1). |
| [L607][m1745] | lov: JOBS | — | Reference only | Not baseline (A1). |

#### P3 — Employee Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1746] | page: Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeForm][m537] | Reference only | Target is the f101 implementation (A1). |
| [L44][m1747] | region: Employee Form | — | Reference only | Not baseline (A1). |
| [L93][m1748] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L132][m1749] | item: P3_EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L184][m1750] | item: P3_FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L244][m1751] | item: P3_LAST_NAME | — | Reference only | Not baseline (A1). |
| [L304][m1752] | item: P3_EMAIL | — | Reference only | Not baseline (A1). |
| [L364][m1753] | item: P3_PHONE_NUMBER | — | Reference only | Not baseline (A1). |
| [L424][m1754] | item: P3_HIRE_DATE | — | Reference only | Not baseline (A1). |
| [L486][m1755] | item: P3_JOB_ID | — | Reference only | Not baseline (A1). |
| [L550][m1756] | item: P3_SALARY | — | Reference only | Not baseline (A1). |
| [L608][m1757] | item: P3_COMMISSION_PCT | — | Reference only | Not baseline (A1). |
| [L665][m1758] | item: P3_MANAGER_ID | — | Reference only | Not baseline (A1). |
| [L729][m1759] | item: P3_DEPARTMENT_ID | — | Reference only | Not baseline (A1). |
| [L794][m1760] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L820][m1761] | button: DELETE | — | Reference only | Not baseline (A1). |
| [L857][m1762] | button: SAVE | — | Reference only | Not baseline (A1). |
| [L890][m1763] | button: CREATE | — | Reference only | Not baseline (A1). |
| [L952][m1764] | process: Initialize form Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeService][m504], [Employee][m505], [EmployeeDto][m507], [EmployeeForm][m537] | Reference only | Target is the f101 implementation (A1). |
| [L965][m1765] | process: Process form Employee Form | [EmployeeController][m503], [EmployeeRequest][m536], [EmployeeService][m504], [EmployeeValues][m560], [RowVersion][m561], [ApexMessages][m562], [EmployeeForm][m537] | Reference only | Target is the f101 implementation (A1). |
| [L987][m1766] | process: Close Dialog | [EmployeeForm][m537], [RecordForm][m563] | Reference only | Target is the f101 implementation (A1). |
| [L924][m1767] | dynamic-action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L940][m1768] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L525][m1769] | lov: JOBS | — | Reference only | Not baseline (A1). |
| [L704][m1770] | lov: MANAGERS | — | Reference only | Not baseline (A1). |
| [L768][m1771] | lov: DEPARTMENTS | — | Reference only | Not baseline (A1). |

#### P4 — Employee Hierarchy

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1772] | page: Employee Hierarchy | [EmployeeController][m503], [EmployeeDetailsService][m574], [EmpHierarchyView][m575], [EmpHierarchyViewRepository][m576], [EmployeeDetailsDtos][m577], [Hierarchy][m578] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1773] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m1774] | region: Hierarchy | — | Reference only | Not baseline (A1). |
| [L164][m1775] | button: CONTRACT_ALL | — | Reference only | Not baseline (A1). |
| [L188][m1776] | button: EXPAND_ALL | — | Reference only | Not baseline (A1). |
| [L213][m1777] | dynamic-action: CONTRACT_ALL | — | Reference only | Not baseline (A1). |
| [L229][m1778] | dynamic-action.action: Collapse Tree | — | Reference only | Not baseline (A1). |
| [L244][m1779] | dynamic-action: EXPAND_ALL | — | Reference only | Not baseline (A1). |
| [L260][m1780] | dynamic-action.action: Expand Tree | — | Reference only | Not baseline (A1). |

#### P5 — Employee Details

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1781] | page: Employee Details | [EmployeeController][m503], [EmployeeDetailsService][m574], [EmpHierarchyView][m575], [EmployeeDetailsDtos][m577], [JobHistory][m588], [JobHistoryRepository][m589], [OracleDates][m590], [EmployeeDetails][m591] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1782] | region: Employee | — | Reference only | Not baseline (A1). |
| [L80][m1783] | region: Details | — | Reference only | Not baseline (A1). |
| [L168][m1784] | region.column: EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L200][m1785] | region.column: FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L232][m1786] | region.column: LAST_NAME | — | Reference only | Not baseline (A1). |
| [L264][m1787] | region.column: EMAIL | — | Reference only | Not baseline (A1). |
| [L296][m1788] | region.column: PHONE_NUMBER | — | Reference only | Not baseline (A1). |
| [L328][m1789] | region.column: HIRE_DATE | — | Reference only | Not baseline (A1). |
| [L363][m1790] | region.column: JOB_ID | — | Reference only | Not baseline (A1). |
| [L399][m1791] | region.column: SALARY | — | Reference only | Not baseline (A1). |
| [L434][m1792] | region.column: COMMISSION_PCT | — | Reference only | Not baseline (A1). |
| [L449][m1793] | region.column: MANAGER_ID | — | Reference only | Not baseline (A1). |
| [L485][m1794] | region.column: DEPARTMENT_ID | — | Reference only | Not baseline (A1). |
| [L521][m1795] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L566][m1796] | region: Region Display Selector | — | Reference only | Not baseline (A1). |
| [L606][m1797] | region: Job History | — | Reference only | Not baseline (A1). |
| [L709][m1798] | region.column: JOB_TITLE | — | Reference only | Not baseline (A1). |
| [L741][m1799] | region.column: DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |
| [L773][m1800] | region.column: START_DATE | — | Reference only | Not baseline (A1). |
| [L808][m1801] | region.column: END_DATE | — | Reference only | Not baseline (A1). |
| [L843][m1802] | region.column: YEARS | — | Reference only | Not baseline (A1). |
| [L875][m1803] | region: Department | — | Reference only | Not baseline (A1). |
| [L975][m1804] | region.column: DEPARTMENT_ID | — | Reference only | Not baseline (A1). |
| [L1007][m1805] | region.column: DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |
| [L1039][m1806] | region.column: MANAGER_ID | — | Reference only | Not baseline (A1). |
| [L1075][m1807] | region.column: STREET_ADDRESS | — | Reference only | Not baseline (A1). |
| [L1107][m1808] | region.column: POSTAL_CODE | — | Reference only | Not baseline (A1). |
| [L1139][m1809] | region.column: CITY | — | Reference only | Not baseline (A1). |
| [L1171][m1810] | region.column: STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L1203][m1811] | region.column: COUNTRY_NAME | — | Reference only | Not baseline (A1). |
| [L1235][m1812] | region.column: REGION_NAME | — | Reference only | Not baseline (A1). |
| [L1267][m1813] | region: Hierarchy | — | Reference only | Not baseline (A1). |
| [L1366][m1814] | item: P5_EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L1396][m1815] | item: P5_FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L1426][m1816] | item: P5_LAST_NAME | — | Reference only | Not baseline (A1). |
| [L1457][m1817] | button: Up | — | Reference only | Not baseline (A1). |
| [L1519][m1818] | process: Select First and Last Name | [EmployeeController][m503], [EmployeeDetails][m591] | Reference only | Target is the f101 implementation (A1). |
| [L1489][m1819] | dynamic-action: Expand Tree | — | Reference only | Not baseline (A1). |
| [L1502][m1820] | dynamic-action.action: Expand Tree | — | Reference only | Not baseline (A1). |
| [L382][m1821] | lov: JOBS | — | Reference only | Not baseline (A1). |
| [L468][m1822] | lov: MANAGERS | — | Reference only | Not baseline (A1). |
| [L504][m1823] | lov: DEPARTMENTS | — | Reference only | Not baseline (A1). |
| [L1058][m1824] | lov: MANAGERS | — | Reference only | Not baseline (A1). |

#### P6 — Departments

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1825] | page: Departments | [DepartmentController][m637], [DepartmentService][m638], [Department][m639], [DepartmentRepository][m640], [DepartmentDtos][m641], [Region][m642], [RegionRepository][m643], [LovService][m17], [LookupController][m16], [Departments][m644] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1826] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m1827] | region: Search Results | — | Reference only | Not baseline (A1). |
| [L189][m1828] | region.action: Full Card | — | Reference only | Not baseline (A1). |
| [L205][m1829] | region: Search | — | Reference only | Not baseline (A1). |
| [L256][m1830] | region.facet: P6_REGION_NAME | — | Reference only | Not baseline (A1). |
| [L303][m1831] | region.facet: P6_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L350][m1832] | region.facet: P6_SEARCH | — | Reference only | Not baseline (A1). |
| [L372][m1833] | region.facet: P6_CITY | — | Reference only | Not baseline (A1). |
| [L419][m1834] | region.facet: P6_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L467][m1835] | region.filter: P6_REGION_NAME | — | Reference only | Not baseline (A1). |
| [L506][m1836] | region.filter: P6_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L545][m1837] | region.filter: P6_SEARCH | — | Reference only | Not baseline (A1). |
| [L567][m1838] | region.filter: P6_CITY | — | Reference only | Not baseline (A1). |
| [L606][m1839] | region.filter: P6_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L645][m1840] | region: Button Bar | — | Reference only | Not baseline (A1). |
| [L689][m1841] | item: P6_ORDER_BY | — | Reference only | Not baseline (A1). |
| [L755][m1842] | button: RESET | — | Reference only | Not baseline (A1). |
| [L270][m1843] | lov: (inline) P6_REGION_NAME | — | Reference only | Not baseline (A1). |
| [L317][m1844] | lov: (inline) P6_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L386][m1845] | lov: (inline) P6_CITY | — | Reference only | Not baseline (A1). |
| [L433][m1846] | lov: (inline) P6_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L727][m1847] | lov: (inline) P6_ORDER_BY | — | Reference only | Not baseline (A1). |

#### P7 — Task Details

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1848] | page: Task Details | [TaskController][m29], [TaskService][m122], [Task][m120], [TaskRepository][m668], [TaskDtos][m669], [TaskParameter][m119], [TaskParameterRepository][m670], [TaskComment][m671], [TaskCommentRepository][m672], [TaskHistory][m673], [TaskHistoryRepository][m674], [TaskPolicy][m121], [TaskOperation][m675], [TaskDetails][m124] | Reference only | Target is the f101 implementation (A1). |
| [L43][m1849] | region: Subject | — | Reference only | Not baseline (A1). |
| [L118][m1850] | region: Overview | — | Reference only | Not baseline (A1). |
| [L211][m1851] | region.column: CATEGORY | — | Reference only | Not baseline (A1). |
| [L243][m1852] | region.column: INITIATED | — | Reference only | Not baseline (A1). |
| [L278][m1853] | region.column: INITIATOR | — | Reference only | Not baseline (A1). |
| [L310][m1854] | region.column: OWNER | — | Reference only | Not baseline (A1). |
| [L342][m1855] | region.column: PRIORITY | — | Reference only | Not baseline (A1). |
| [L374][m1856] | region.column: DUE | — | Reference only | Not baseline (A1). |
| [L409][m1857] | region.column: OUTCOME | — | Reference only | Not baseline (A1). |
| [L441][m1858] | region: Details | — | Reference only | Not baseline (A1). |
| [L529][m1859] | region.column: PARAM_LABEL | — | Reference only | Not baseline (A1). |
| [L563][m1860] | region.column: PARAM_VALUE | — | Reference only | Not baseline (A1). |
| [L595][m1861] | region: Edit Task | — | Reference only | Not baseline (A1). |
| [L635][m1862] | region: Delegate | — | Reference only | Not baseline (A1). |
| [L687][m1863] | region: Priority | — | Reference only | Not baseline (A1). |
| [L739][m1864] | region: Due | — | Reference only | Not baseline (A1). |
| [L791][m1865] | region: Request Information | — | Reference only | Not baseline (A1). |
| [L843][m1866] | region: Submit Information | — | Reference only | Not baseline (A1). |
| [L895][m1867] | region: Invite Participant | — | Reference only | Not baseline (A1). |
| [L947][m1868] | region: Remove Participant | — | Reference only | Not baseline (A1). |
| [L999][m1869] | region: Cancel Task | — | Reference only | Not baseline (A1). |
| [L1056][m1870] | region: Edit Parameters | — | Reference only | Not baseline (A1). |
| [L1108][m1871] | region: Comments | — | Reference only | Not baseline (A1). |
| [L1212][m1872] | region.column: USER_ICON | — | Reference only | Not baseline (A1). |
| [L1244][m1873] | region.column: ICON_MODIFIER | — | Reference only | Not baseline (A1). |
| [L1276][m1874] | region.column: USER_NAME | — | Reference only | Not baseline (A1). |
| [L1311][m1875] | region.column: COMMENT_TEXT | — | Reference only | Not baseline (A1). |
| [L1347][m1876] | region.column: COMMENT_DATE | — | Reference only | Not baseline (A1). |
| [L1384][m1877] | region.column: COMMENT_MODIFIERS | — | Reference only | Not baseline (A1). |
| [L1416][m1878] | region.column: ACTIONS | — | Reference only | Not baseline (A1). |
| [L1448][m1879] | region.column: ATTRIBUTE_1 | — | Reference only | Not baseline (A1). |
| [L1480][m1880] | region.column: ATTRIBUTE_2 | — | Reference only | Not baseline (A1). |
| [L1512][m1881] | region.column: ATTRIBUTE_3 | — | Reference only | Not baseline (A1). |
| [L1544][m1882] | region.column: ATTRIBUTE_4 | — | Reference only | Not baseline (A1). |
| [L1576][m1883] | region.column: COLUMN_CSS_CLASS | — | Reference only | Not baseline (A1). |
| [L1608][m1884] | region: History | — | Reference only | Not baseline (A1). |
| [L1650][m1885] | region: History | — | Reference only | Not baseline (A1). |
| [L1748][m1886] | region.column: EVENT_TYPE | — | Reference only | Not baseline (A1). |
| [L1780][m1887] | region.column: EVENT_TIMESTAMP | — | Reference only | Not baseline (A1). |
| [L1817][m1888] | region.column: EVENT_CREATOR | — | Reference only | Not baseline (A1). |
| [L1849][m1889] | region.column: DISPLAY_MSG | — | Reference only | Not baseline (A1). |
| [L1881][m1890] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L1923][m1891] | item: P7_TASK_ID | — | Reference only | Not baseline (A1). |
| [L1953][m1892] | item: P7_SUCCESS_MESSAGE | — | Reference only | Not baseline (A1). |
| [L1983][m1893] | item: P7_NEW_OWNER | — | Reference only | Not baseline (A1). |
| [L2047][m1894] | item: P7_NEW_PRIORITY | — | Reference only | Not baseline (A1). |
| [L2107][m1895] | item: P7_NEW_DUE_DATE | — | Reference only | Not baseline (A1). |
| [L2173][m1896] | item: P7_REQUEST_TEXT | — | Reference only | Not baseline (A1). |
| [L2231][m1897] | item: P7_SUBMIT_TEXT | — | Reference only | Not baseline (A1). |
| [L2289][m1898] | item: P7_NEW_POTENTIAL_OWNER | — | Reference only | Not baseline (A1). |
| [L2346][m1899] | item: P7_POTENTIAL_OWNER | — | Reference only | Not baseline (A1). |
| [L2410][m1900] | item: P7_PARAMETER | — | Reference only | Not baseline (A1). |
| [L2476][m1901] | item: P7_NEW_VALUE | — | Reference only | Not baseline (A1). |
| [L2533][m1902] | item: P7_ALL_COMMENTS | — | Reference only | Not baseline (A1). |
| [L2592][m1903] | item: P7_COMMENT_TEXT | — | Reference only | Not baseline (A1). |
| [L2651][m1904] | item: P7_ALL_HISTORY | — | Reference only | Not baseline (A1). |
| [L2714][m1905] | button: RELEASE | — | Reference only | Not baseline (A1). |
| [L2755][m1906] | button: OPEN_DELEGATE_DIALOG | — | Reference only | Not baseline (A1). |
| [L2794][m1907] | button: OPEN_PRIORITY_DIALOG | — | Reference only | Not baseline (A1). |
| [L2833][m1908] | button: OPEN_DUE_DIALOG | — | Reference only | Not baseline (A1). |
| [L2872][m1909] | button: OPEN_REQUEST_INFORMATION_DIALOG | — | Reference only | Not baseline (A1). |
| [L2911][m1910] | button: OPEN_SUBMIT_INFORMATION_DIALOG | — | Reference only | Not baseline (A1). |
| [L2950][m1911] | button: OPEN_INVITE_PARTICIPANT_DIALOG | — | Reference only | Not baseline (A1). |
| [L2989][m1912] | button: OPEN_REMOVE_PARTICIPANT_DIALOG | — | Reference only | Not baseline (A1). |
| [L3028][m1913] | button: OPEN_CANCEL_TASK_DIALOG | — | Reference only | Not baseline (A1). |
| [L3067][m1914] | button: RENEW | — | Reference only | Not baseline (A1). |
| [L3108][m1915] | button: OPEN_EDIT_PARAMETERS_DIALOG | — | Reference only | Not baseline (A1). |
| [L3148][m1916] | button: DELEGATE | — | Reference only | Not baseline (A1). |
| [L3176][m1917] | button: SET_PRIORITY | — | Reference only | Not baseline (A1). |
| [L3204][m1918] | button: SET_DUE | — | Reference only | Not baseline (A1). |
| [L3232][m1919] | button: REQUEST_INFORMATION | — | Reference only | Not baseline (A1). |
| [L3260][m1920] | button: SUBMIT_INFORMATION | — | Reference only | Not baseline (A1). |
| [L3288][m1921] | button: INVITE_PARTICIPANT | — | Reference only | Not baseline (A1). |
| [L3316][m1922] | button: REMOVE_PARTICIPANT | — | Reference only | Not baseline (A1). |
| [L3344][m1923] | button: CANCEL_TASK | — | Reference only | Not baseline (A1). |
| [L3374][m1924] | button: UPDATE_PARAMETER | — | Reference only | Not baseline (A1). |
| [L3402][m1925] | button: ADD_COMMENT | — | Reference only | Not baseline (A1). |
| [L3429][m1926] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L3455][m1927] | button: CLAIM | — | Reference only | Not baseline (A1). |
| [L3491][m1928] | button: REJECT | — | Reference only | Not baseline (A1). |
| [L3531][m1929] | button: APPROVE | — | Reference only | Not baseline (A1). |
| [L4047][m1930] | validation: New Potential Owner | — | Reference only | Not baseline (A1). |
| [L4068][m1931] | validation: New Value | — | Reference only | Not baseline (A1). |
| [L4090][m1932] | process: Claim | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4113][m1933] | process: Approve | [TaskController][m29], [GlobalExceptionHandler][m762], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4139][m1934] | process: Reject | [TaskController][m29], [GlobalExceptionHandler][m762], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4165][m1935] | process: Release | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4191][m1936] | process: Delegate | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4218][m1937] | process: Change Priority | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4245][m1938] | process: Change Due Date | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733], [form-fields.ts][m548] | Reference only | Target is the f101 implementation (A1). |
| [L4272][m1939] | process: Request Information | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4299][m1940] | process: Submit Information | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4326][m1941] | process: Invite Participant | [TaskController][m29], [TaskDtos][m669], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4353][m1942] | process: Remove Participant | [TaskController][m29], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4380][m1943] | process: Cancel Task | [TaskController][m29], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4406][m1944] | process: Renew Task | — | Reference only | Not baseline (A1). |
| [L4433][m1945] | process: Update Parameter | [TaskController][m29], [TaskDtos][m669], [TaskService][m122], [TaskPolicy][m121], [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4461][m1946] | process: Set Success Message | [TaskDetails][m124], [task-actions.ts][m733] | Reference only | Target is the f101 implementation (A1). |
| [L4482][m1947] | process: Close Dialog | [TaskDetails][m124] | Reference only | Target is the f101 implementation (A1). |
| [L4508][m1948] | branch: Reload Dialog | — | Reference only | Not baseline (A1). |
| [L3571][m1949] | dynamic-action: Delegate | — | Reference only | Not baseline (A1). |
| [L3587][m1950] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3602][m1951] | dynamic-action: Change Priority | — | Reference only | Not baseline (A1). |
| [L3618][m1952] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3633][m1953] | dynamic-action: Change Due Date | — | Reference only | Not baseline (A1). |
| [L3649][m1954] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3664][m1955] | dynamic-action: Request Information | — | Reference only | Not baseline (A1). |
| [L3680][m1956] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3695][m1957] | dynamic-action: Submit Information | — | Reference only | Not baseline (A1). |
| [L3711][m1958] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3726][m1959] | dynamic-action: Invite Participant | — | Reference only | Not baseline (A1). |
| [L3742][m1960] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3757][m1961] | dynamic-action: Remove Participant | — | Reference only | Not baseline (A1). |
| [L3773][m1962] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3788][m1963] | dynamic-action: Open Cancel Task Dialog | — | Reference only | Not baseline (A1). |
| [L3804][m1964] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3819][m1965] | dynamic-action: Edit Parameters | — | Reference only | Not baseline (A1). |
| [L3835][m1966] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L3850][m1967] | dynamic-action: Refresh - Comments | — | Reference only | Not baseline (A1). |
| [L3867][m1968] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L3882][m1969] | dynamic-action: Refresh - History | — | Reference only | Not baseline (A1). |
| [L3899][m1970] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L3914][m1971] | dynamic-action: Add Comment | — | Reference only | Not baseline (A1). |
| [L3934][m1972] | dynamic-action.action: Execute Server-side Code | — | Reference only | Not baseline (A1). |
| [L3957][m1973] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L3972][m1974] | dynamic-action.action: Clear | — | Reference only | Not baseline (A1). |
| [L3988][m1975] | dynamic-action.action: Set Focus | — | Reference only | Not baseline (A1). |
| [L4004][m1976] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L4019][m1977] | dynamic-action: Cancel | — | Reference only | Not baseline (A1). |
| [L4035][m1978] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L2021][m1979] | lov: (inline) P7_NEW_OWNER | — | Reference only | Not baseline (A1). |
| [L2083][m1980] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | — | Reference only | Not baseline (A1). |
| [L2384][m1981] | lov: (inline) P7_POTENTIAL_OWNER | — | Reference only | Not baseline (A1). |
| [L2448][m1982] | lov: (inline) P7_PARAMETER | — | Reference only | Not baseline (A1). |

#### P8 — Job Titles

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m1983] | page: Job Titles | [JobController][m813], [Jobs][m814] | Reference only | Target is the f101 implementation (A1). |
| [L40][m1984] | region: Region Display Selector | — | Reference only | Not baseline (A1). |
| [L80][m1985] | region: Current Employees | — | Reference only | Not baseline (A1). |
| [L181][m1986] | region.saved-report: Primary Report | — | Reference only | Not baseline (A1). |
| [L188][m1987] | region.column: EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L235][m1988] | region.column: FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L290][m1989] | region.column: LAST_NAME | — | Reference only | Not baseline (A1). |
| [L345][m1990] | region.column: JOB_ID | — | Reference only | Not baseline (A1). |
| [L379][m1991] | region.column: SALARY | — | Reference only | Not baseline (A1). |
| [L429][m1992] | region.column: HIRE_DATE | — | Reference only | Not baseline (A1). |
| [L484][m1993] | region.column: EMAIL | — | Reference only | Not baseline (A1). |
| [L577][m1994] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L620][m1995] | region: Job Titles | [JobController][m813], [JobService][m818], [Job][m829], [JobRepository][m830], [JobDetailsView][m831], [JobDetailsViewRepository][m832], [JobDtos][m817], [JobHistory][m588], [Jobs][m814] | Reference only | Target is the f101 implementation (A1). |
| [L709][m1996] | region.saved-report: Primary Report | — | Reference only | Not baseline (A1). |
| [L716][m1997] | region.column: JOB_ID | — | Reference only | Not baseline (A1). |
| [L771][m1998] | region.column: JOB_TITLE | — | Reference only | Not baseline (A1). |
| [L826][m1999] | region.column: CURRENT_EMPLOYEES | — | Reference only | Not baseline (A1). |
| [L873][m2000] | region.column: PAST_EMPLOYEES | — | Reference only | Not baseline (A1). |
| [L920][m2001] | region.column: MIN_SALARY | — | Reference only | Not baseline (A1). |
| [L970][m2002] | region.column: AVG_SALARY | — | Reference only | Not baseline (A1). |
| [L1020][m2003] | region.column: MAX_SALARY | — | Reference only | Not baseline (A1). |
| [L1108][m2004] | region: Past Employees | — | Reference only | Not baseline (A1). |
| [L1210][m2005] | region.saved-report: Primary Report | — | Reference only | Not baseline (A1). |
| [L1217][m2006] | region.column: EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L1264][m2007] | region.column: FIRST_NAME | — | Reference only | Not baseline (A1). |
| [L1319][m2008] | region.column: LAST_NAME | — | Reference only | Not baseline (A1). |
| [L1374][m2009] | region.column: EMAIL | — | Reference only | Not baseline (A1). |
| [L1429][m2010] | region.column: JOB_ID | — | Reference only | Not baseline (A1). |
| [L1463][m2011] | region.column: START_DATE | — | Reference only | Not baseline (A1). |
| [L1518][m2012] | region.column: END_DATE | — | Reference only | Not baseline (A1). |

#### P11 — Locations

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2013] | page: Locations | [LocationController][m891], [LocationService][m892], [Location][m893], [LocationRepository][m894], [LocationDtos][m895], [Locations][m896] | Reference only | Target is the f101 implementation (A1). |
| [L40][m2014] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m2015] | region: Locations | — | Reference only | Not baseline (A1). |
| [L168][m2016] | region.layer: Locations | — | Reference only | Not baseline (A1). |
| [L214][m2017] | region: Search | — | Reference only | Not baseline (A1). |
| [L265][m2018] | region.facet: P11_CITY | — | Reference only | Not baseline (A1). |
| [L312][m2019] | region.facet: P11_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L359][m2020] | region.facet: P11_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L406][m2021] | region.facet: P11_DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |
| [L453][m2022] | region.facet: P11_SEARCH | — | Reference only | Not baseline (A1). |
| [L476][m2023] | region.filter: P11_CITY | — | Reference only | Not baseline (A1). |
| [L515][m2024] | region.filter: P11_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L554][m2025] | region.filter: P11_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L593][m2026] | region.filter: P11_DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |
| [L632][m2027] | region.filter: P11_SEARCH | — | Reference only | Not baseline (A1). |
| [L654][m2028] | region: Button Bar | — | Reference only | Not baseline (A1). |
| [L698][m2029] | button: RESET | — | Reference only | Not baseline (A1). |
| [L279][m2030] | lov: (inline) P11_CITY | — | Reference only | Not baseline (A1). |
| [L326][m2031] | lov: (inline) P11_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L373][m2032] | lov: (inline) P11_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L420][m2033] | lov: (inline) P11_DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |

#### P13 — Department Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2034] | page: Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentForm][m918] | Reference only | Target is the f101 implementation (A1). |
| [L43][m2035] | region: Department Form | — | Reference only | Not baseline (A1). |
| [L92][m2036] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L131][m2037] | item: P13_DEPARTMENT_ID | — | Reference only | Not baseline (A1). |
| [L183][m2038] | item: P13_DEPARTMENT_NAME | — | Reference only | Not baseline (A1). |
| [L243][m2039] | item: P13_MANAGER_ID | — | Reference only | Not baseline (A1). |
| [L307][m2040] | item: P13_LOCATION_ID | — | Reference only | Not baseline (A1). |
| [L372][m2041] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L398][m2042] | button: DELETE | — | Reference only | Not baseline (A1). |
| [L435][m2043] | button: SAVE | — | Reference only | Not baseline (A1). |
| [L468][m2044] | button: CREATE | — | Reference only | Not baseline (A1). |
| [L530][m2045] | process: Initialize form Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentService][m638], [Department][m639], [DepartmentForm][m918] | Reference only | Target is the f101 implementation (A1). |
| [L543][m2046] | process: Process form Department Form | [DepartmentController][m637], [DepartmentDtos][m641], [DepartmentService][m638], [RowVersion][m561], [ApexMessages][m562], [DepartmentForm][m918] | Reference only | Target is the f101 implementation (A1). |
| [L565][m2047] | process: Close Dialog | [DepartmentForm][m918], [RecordForm][m563] | Reference only | Target is the f101 implementation (A1). |
| [L502][m2048] | dynamic-action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L518][m2049] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L282][m2050] | lov: MANAGERS | — | Reference only | Not baseline (A1). |
| [L346][m2051] | lov: LOCATIONS | — | Reference only | Not baseline (A1). |

#### P14 — Location Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2052] | page: Location Form | [LocationController][m891], [LocationDtos][m895], [LocationForm][m940] | Reference only | Target is the f101 implementation (A1). |
| [L43][m2053] | region: Location Form | — | Reference only | Not baseline (A1). |
| [L92][m2054] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L131][m2055] | item: P14_LOCATION_ID | — | Reference only | Not baseline (A1). |
| [L183][m2056] | item: P14_STREET_ADDRESS | — | Reference only | Not baseline (A1). |
| [L243][m2057] | item: P14_POSTAL_CODE | — | Reference only | Not baseline (A1). |
| [L303][m2058] | item: P14_CITY | — | Reference only | Not baseline (A1). |
| [L363][m2059] | item: P14_STATE_PROVINCE | — | Reference only | Not baseline (A1). |
| [L423][m2060] | item: P14_COUNTRY_ID | — | Reference only | Not baseline (A1). |
| [L487][m2061] | item: P14_LATITUDE | — | Reference only | Not baseline (A1). |
| [L544][m2062] | item: P14_LONGITUDE | — | Reference only | Not baseline (A1). |
| [L602][m2063] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L628][m2064] | button: DELETE | — | Reference only | Not baseline (A1). |
| [L665][m2065] | button: SAVE | — | Reference only | Not baseline (A1). |
| [L698][m2066] | button: CREATE | — | Reference only | Not baseline (A1). |
| [L760][m2067] | process: Initialize form Location Form | [LocationController][m891], [LocationDtos][m895], [LocationService][m892], [Location][m893], [LocationForm][m940] | Reference only | Target is the f101 implementation (A1). |
| [L773][m2068] | process: Process form Location Form | [LocationController][m891], [LocationDtos][m895], [LocationService][m892], [RowVersion][m561], [ApexMessages][m562], [LocationForm][m940] | Reference only | Target is the f101 implementation (A1). |
| [L795][m2069] | process: Close Dialog | [LocationForm][m940], [RecordForm][m563] | Reference only | Target is the f101 implementation (A1). |
| [L732][m2070] | dynamic-action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L748][m2071] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L462][m2072] | lov: COUNTRIES | — | Reference only | Not baseline (A1). |

#### P15 — Requests

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2073] | page: Requests | [RequestController][m965], [RequestService][m966], [Request][m967], [RequestRepository][m968], [RequestDto][m969], [Requests][m970] | Reference only | Target is the f101 implementation (A1). |
| [L40][m2074] | region: Requests | — | Reference only | Not baseline (A1). |
| [L161][m2075] | region.saved-report: Primary Report | — | Reference only | Not baseline (A1). |
| [L168][m2076] | region.column: EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L209][m2077] | region.column: REQUEST_ID | — | Reference only | Not baseline (A1). |
| [L250][m2078] | region.column: START_DATE | — | Reference only | Not baseline (A1). |
| [L295][m2079] | region.column: END_DATE | — | Reference only | Not baseline (A1). |
| [L340][m2080] | region.column: REASON | — | Reference only | Not baseline (A1). |
| [L381][m2081] | region.column: STATUS | — | Reference only | Not baseline (A1). |
| [L465][m2082] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L509][m2083] | button: CREATE | — | Reference only | Not baseline (A1). |
| [L541][m2084] | dynamic-action: Edit Report - Dialog Closed | — | Reference only | Not baseline (A1). |
| [L557][m2085] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |

#### P16 — Request Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2086] | page: Request Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestStatus][m166], [LovService][m17], [RequestForm][m123] | Reference only | Target is the f101 implementation (A1). |
| [L43][m2087] | region: Request Form | — | Reference only | Not baseline (A1). |
| [L92][m2088] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L131][m2089] | item: P16_REQUEST_ID | — | Reference only | Not baseline (A1). |
| [L183][m2090] | item: P16_EMPLOYEE_ID | — | Reference only | Not baseline (A1). |
| [L247][m2091] | item: P16_START_DATE | — | Reference only | Not baseline (A1). |
| [L309][m2092] | item: P16_END_DATE | — | Reference only | Not baseline (A1). |
| [L371][m2093] | item: P16_REASON | — | Reference only | Not baseline (A1). |
| [L435][m2094] | item: P16_STATUS | — | Reference only | Not baseline (A1). |
| [L491][m2095] | item: P16_CREATED | — | Reference only | Not baseline (A1). |
| [L544][m2096] | item: P16_UPDATED | — | Reference only | Not baseline (A1). |
| [L598][m2097] | button: UPDATE-BEFORE-SUBMIT | — | Reference only | Not baseline (A1). |
| [L632][m2098] | button: INSERT-BEFORE-SUBMIT | — | Reference only | Not baseline (A1). |
| [L666][m2099] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L692][m2100] | button: DELETE | — | Reference only | Not baseline (A1). |
| [L729][m2101] | button: UPDATE | — | Reference only | Not baseline (A1). |
| [L763][m2102] | button: INSERT | — | Reference only | Not baseline (A1). |
| [L826][m2103] | process: Initialize Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [Request][m967], [RequestDto][m969], [RequestForm][m123] | Reference only | Target is the f101 implementation (A1). |
| [L839][m2104] | process: Process Form | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [TransitionTable][m117], [RowVersion][m561], [ApexMessages][m562], [RequestForm][m123] | Reference only | Target is the f101 implementation (A1). |
| [L861][m2105] | process: Close Dialog | [RequestForm][m123], [RecordForm][m563] | Reference only | Target is the f101 implementation (A1). |
| [L879][m2106] | process: Request Workflow | [RequestController][m965], [RequestInput][m988], [WorkflowService][m116], [RequestService][m966], [RequestWorkflowEngine][m118], [WorkflowRules][m170], [RequestForm][m123] | Reference only | Target is the f101 implementation (A1). |
| [L904][m2107] | process.parameter: Request Subject | — | Reference only | Not baseline (A1). |
| [L930][m2108] | process.parameter: Request ID | — | Reference only | Not baseline (A1). |
| [L798][m2109] | dynamic-action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L814][m2110] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L222][m2111] | lov: EMPLOYEES | — | Reference only | Not baseline (A1). |
| [L409][m2112] | lov: (inline) P16_REASON | — | Reference only | Not baseline (A1). |

#### P17 — Calendar

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2113] | page: Calendar | [CalendarController][m1021], [CalendarService][m1022], [CalendarEvent][m1023], [Request][m967], [Calendar][m1024] | Reference only | Target is the f101 implementation (A1). |
| [L40][m2114] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m2115] | region: Calendar | — | Reference only | Not baseline (A1). |

#### P18 — Workflows

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2116] | page: Workflows | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowInstance][m169], [WorkflowInstanceRepository][m1029], [WorkflowDtos][m1030], [Workflows][m33] | Reference only | Target is the f101 implementation (A1). |
| [L40][m2117] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m2118] | region: Initiated by Me - Smart Filters | — | Reference only | Not baseline (A1). |
| [L126][m2119] | region.facet: P18_SEARCH | — | Reference only | Not baseline (A1). |
| [L145][m2120] | region.facet: P18_TYPE | — | Reference only | Not baseline (A1). |
| [L190][m2121] | region.facet: P18_STATE | — | Reference only | Not baseline (A1). |
| [L235][m2122] | region.facet: P18_APPLICATION | — | Reference only | Not baseline (A1). |
| [L280][m2123] | region.facet: P18_INITIATOR | — | Reference only | Not baseline (A1). |
| [L325][m2124] | region.facet: P18_INITIATED | — | Reference only | Not baseline (A1). |
| [L369][m2125] | region.filter: P18_SEARCH | — | Reference only | Not baseline (A1). |
| [L388][m2126] | region.filter: P18_TYPE | — | Reference only | Not baseline (A1). |
| [L428][m2127] | region.filter: P18_STATE | — | Reference only | Not baseline (A1). |
| [L468][m2128] | region.filter: P18_APPLICATION | — | Reference only | Not baseline (A1). |
| [L508][m2129] | region.filter: P18_INITIATOR | — | Reference only | Not baseline (A1). |
| [L548][m2130] | region.filter: P18_INITIATED | — | Reference only | Not baseline (A1). |
| [L586][m2131] | region: My Workflows - Report | — | Reference only | Not baseline (A1). |
| [L696][m2132] | region.column: WORKFLOW_ID | — | Reference only | Not baseline (A1). |
| [L713][m2133] | region.column: WORKFLOW_DEF_NAME | — | Reference only | Not baseline (A1). |
| [L730][m2134] | region.column: WORKFLOW_DEF_APP_NAME | — | Reference only | Not baseline (A1). |
| [L747][m2135] | region.column: TITLE | — | Reference only | Not baseline (A1). |
| [L764][m2136] | region.column: INITIATOR | — | Reference only | Not baseline (A1). |
| [L781][m2137] | region.column: STATE_CODE | — | Reference only | Not baseline (A1). |
| [L798][m2138] | region.column: CREATED_ON | — | Reference only | Not baseline (A1). |
| [L818][m2139] | region.column: CREATED_AGO | — | Reference only | Not baseline (A1). |
| [L835][m2140] | region.column: CREATED_AGO_HOURS | — | Reference only | Not baseline (A1). |
| [L852][m2141] | region.column: LAST_UPDATED_ON | — | Reference only | Not baseline (A1). |
| [L872][m2142] | region.column: BADGE_TEXT | — | Reference only | Not baseline (A1). |
| [L889][m2143] | region.column: BADGE_STATE | — | Reference only | Not baseline (A1). |
| [L907][m2144] | region.action: Title Link | — | Reference only | Not baseline (A1). |
| [L925][m2145] | item: P18_WORKFLOW_ID | — | Reference only | Not baseline (A1). |
| [L955][m2146] | item: P18_SORT_BY | — | Reference only | Not baseline (A1). |
| [L1021][m2147] | dynamic-action: Refresh - Initiated by Me - Report | — | Reference only | Not baseline (A1). |
| [L1037][m2148] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1052][m2149] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L159][m2150] | lov: (inline) P18_TYPE | — | Reference only | Not baseline (A1). |
| [L205][m2151] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | — | Reference only | Not baseline (A1). |
| [L249][m2152] | lov: (inline) P18_APPLICATION | — | Reference only | Not baseline (A1). |
| [L294][m2153] | lov: (inline) P18_INITIATOR | — | Reference only | Not baseline (A1). |
| [L344][m2154] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L442][m2155] | lov: WORKFLOW_CONSOLE.LOV.WORKFLOW_STATE | — | Reference only | Not baseline (A1). |
| [L566][m2156] | lov: WORKFLOW_CONSOLE.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L994][m2157] | lov: (inline) P18_SORT_BY | — | Reference only | Not baseline (A1). |

#### P19 — Workflow Form

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2158] | page: Workflow Form | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowDtos][m1030], [WorkflowInstance][m169], [WorkflowActivity][m171], [WorkflowActivityRepository][m1073], [WorkflowAudit][m1074], [WorkflowAuditRepository][m1075], [RequestWorkflowEngine][m118], [WorkflowVariable][m1076], [WorkflowVariableRepository][m1077], [WorkflowService][m116], [RequestService][m966], [RequestController][m965], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L43][m2159] | region: Subject | — | Reference only | Not baseline (A1). |
| [L125][m2160] | region.column: TITLE | — | Reference only | Not baseline (A1). |
| [L139][m2161] | region.column: WORKFLOW_DEF_NAME | — | Reference only | Not baseline (A1). |
| [L153][m2162] | region.column: INITIATOR | — | Reference only | Not baseline (A1). |
| [L167][m2163] | region.column: CREATED_AGO | — | Reference only | Not baseline (A1). |
| [L181][m2164] | region.column: BADGE_TEXT | — | Reference only | Not baseline (A1). |
| [L195][m2165] | region.column: BADGE_STATE | — | Reference only | Not baseline (A1). |
| [L209][m2166] | region: Activities | — | Reference only | Not baseline (A1). |
| [L330][m2167] | region.column: ACTIVITY_ID | — | Reference only | Not baseline (A1). |
| [L347][m2168] | region.column: TYPE | — | Reference only | Not baseline (A1). |
| [L364][m2169] | region.column: NAME | — | Reference only | Not baseline (A1). |
| [L381][m2170] | region.column: STATE | — | Reference only | Not baseline (A1). |
| [L398][m2171] | region.column: ERROR_MESSAGE | — | Reference only | Not baseline (A1). |
| [L415][m2172] | region.column: DUE_ON | — | Reference only | Not baseline (A1). |
| [L435][m2173] | region.column: RETRY_COUNT | — | Reference only | Not baseline (A1). |
| [L452][m2174] | region.column: START_TIME | — | Reference only | Not baseline (A1). |
| [L472][m2175] | region.column: END_TIME | — | Reference only | Not baseline (A1). |
| [L492][m2176] | region.column: BADGE_TEXT | — | Reference only | Not baseline (A1). |
| [L509][m2177] | region.column: BADGE_STATE | — | Reference only | Not baseline (A1). |
| [L527][m2178] | region.action: Title Link | — | Reference only | Not baseline (A1). |
| [L540][m2179] | region: Activity Audit | — | Reference only | Not baseline (A1). |
| [L615][m2180] | region.column: CREATED_BY | — | Reference only | Not baseline (A1). |
| [L632][m2181] | region.column: CREATED_ON | — | Reference only | Not baseline (A1). |
| [L652][m2182] | region.column: ACTION | — | Reference only | Not baseline (A1). |
| [L669][m2183] | region.column: DISPLAY_MSG | — | Reference only | Not baseline (A1). |
| [L686][m2184] | region: Variables | — | Reference only | Not baseline (A1). |
| [L766][m2185] | region.column: STATIC_ID | — | Reference only | Not baseline (A1). |
| [L783][m2186] | region.column: LABEL | — | Reference only | Not baseline (A1). |
| [L800][m2187] | region.column: DISPLAY_VALUE | — | Reference only | Not baseline (A1). |
| [L818][m2188] | region.action: Edit | — | Reference only | Not baseline (A1). |
| [L847][m2189] | region: Edit Variable | — | Reference only | Not baseline (A1). |
| [L887][m2190] | region: Parameters | — | Reference only | Not baseline (A1). |
| [L965][m2191] | region.column: LABEL | — | Reference only | Not baseline (A1). |
| [L982][m2192] | region.column: DISPLAY_VALUE | — | Reference only | Not baseline (A1). |
| [L999][m2193] | region: History | — | Reference only | Not baseline (A1). |
| [L1074][m2194] | region.column: CREATED_BY | — | Reference only | Not baseline (A1). |
| [L1091][m2195] | region.column: CREATED_ON | — | Reference only | Not baseline (A1). |
| [L1111][m2196] | region.column: ACTION | — | Reference only | Not baseline (A1). |
| [L1128][m2197] | region.column: DISPLAY_MSG | — | Reference only | Not baseline (A1). |
| [L1145][m2198] | region: Workflow Diagram | — | Reference only | Not baseline (A1). |
| [L1187][m2199] | region: Buttons | — | Reference only | Not baseline (A1). |
| [L1229][m2200] | item: P19_WORKFLOW_ID | — | Reference only | Not baseline (A1). |
| [L1259][m2201] | item: P19_ACTIVITY_ID | — | Reference only | Not baseline (A1). |
| [L1289][m2202] | item: P19_VARIABLE_ID | — | Reference only | Not baseline (A1). |
| [L1319][m2203] | item: P19_VARIABLE_LABEL | — | Reference only | Not baseline (A1). |
| [L1368][m2204] | item: P19_CURRENT_VALUE | — | Reference only | Not baseline (A1). |
| [L1398][m2205] | item: P19_NEW_VALUE | — | Reference only | Not baseline (A1). |
| [L1457][m2206] | button: CANCEL_ACTIVITY_AUDIT | — | Reference only | Not baseline (A1). |
| [L1483][m2207] | button: CANCEL_EDIT_VARIABLE | — | Reference only | Not baseline (A1). |
| [L1509][m2208] | button: UPDATE_VARIABLE | — | Reference only | Not baseline (A1). |
| [L1537][m2209] | button: CANCEL | — | Reference only | Not baseline (A1). |
| [L1563][m2210] | button: SUSPEND | — | Reference only | Not baseline (A1). |
| [L1601][m2211] | button: RESUME | — | Reference only | Not baseline (A1). |
| [L1639][m2212] | button: TERMINATE | — | Reference only | Not baseline (A1). |
| [L1677][m2213] | button: RETRY | — | Reference only | Not baseline (A1). |
| [L2081][m2214] | process: Update Variable | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L2114][m2215] | process: Suspend | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L2140][m2216] | process: Resume | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L2166][m2217] | process: Terminate | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L2192][m2218] | process: Retry | [WorkflowController][m32], [WorkflowConsoleService][m1028], [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L2218][m2219] | process: Close Dialog | [WorkflowForm][m1078] | Reference only | Target is the f101 implementation (A1). |
| [L1716][m2220] | dynamic-action: Activity Audit | — | Reference only | Not baseline (A1). |
| [L1732][m2221] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L1747][m2222] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1770][m2223] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1785][m2224] | dynamic-action: Cancel Activity Audit | — | Reference only | Not baseline (A1). |
| [L1801][m2225] | dynamic-action.action: Close Region | — | Reference only | Not baseline (A1). |
| [L1816][m2226] | dynamic-action: Edit Variable | — | Reference only | Not baseline (A1). |
| [L1833][m2227] | dynamic-action.action: Open Region | — | Reference only | Not baseline (A1). |
| [L1848][m2228] | dynamic-action.action: Disable | — | Reference only | Not baseline (A1). |
| [L1863][m2229] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1886][m2230] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1909][m2231] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1933][m2232] | dynamic-action.action: Set Focus | — | Reference only | Not baseline (A1). |
| [L1949][m2233] | dynamic-action: Cancel Edit Variable | — | Reference only | Not baseline (A1). |
| [L1965][m2234] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1987][m2235] | dynamic-action.action: Close Region | — | Reference only | Not baseline (A1). |
| [L2002][m2236] | dynamic-action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L2018][m2237] | dynamic-action.action: Cancel Dialog | — | Reference only | Not baseline (A1). |
| [L2029][m2238] | dynamic-action: Disable/Enable Update Button | — | Reference only | Not baseline (A1). |
| [L2050][m2239] | dynamic-action.action: Enable | — | Reference only | Not baseline (A1). |
| [L2065][m2240] | dynamic-action.action: Disable | — | Reference only | Not baseline (A1). |

#### P21 — Tasks

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2241] | page: Tasks | [TaskController][m29], [TaskService][m122], [Task][m120], [TaskDtos][m669], [Tasks][m30] | Reference only | Target is the f101 implementation (A1). |
| [L40][m2242] | region: Breadcrumb | — | Reference only | Not baseline (A1). |
| [L83][m2243] | region: My Tasks - Smart Filters | — | Reference only | Not baseline (A1). |
| [L127][m2244] | region.facet: P21_SEARCH | — | Reference only | Not baseline (A1). |
| [L146][m2245] | region.facet: P21_DUE | — | Reference only | Not baseline (A1). |
| [L189][m2246] | region.facet: P21_TYPE | — | Reference only | Not baseline (A1). |
| [L234][m2247] | region.facet: P21_CATEGORY | — | Reference only | Not baseline (A1). |
| [L279][m2248] | region.facet: P21_PRIORITY | — | Reference only | Not baseline (A1). |
| [L324][m2249] | region.facet: P21_STATE | — | Reference only | Not baseline (A1). |
| [L369][m2250] | region.facet: P21_OUTCOME | — | Reference only | Not baseline (A1). |
| [L414][m2251] | region.facet: P21_APPLICATION | — | Reference only | Not baseline (A1). |
| [L459][m2252] | region.facet: P21_INITIATOR | — | Reference only | Not baseline (A1). |
| [L504][m2253] | region.facet: P21_INITIATED | — | Reference only | Not baseline (A1). |
| [L548][m2254] | region.filter: P21_SEARCH | — | Reference only | Not baseline (A1). |
| [L567][m2255] | region.filter: P21_DUE | — | Reference only | Not baseline (A1). |
| [L605][m2256] | region.filter: P21_TYPE | — | Reference only | Not baseline (A1). |
| [L645][m2257] | region.filter: P21_CATEGORY | — | Reference only | Not baseline (A1). |
| [L685][m2258] | region.filter: P21_PRIORITY | — | Reference only | Not baseline (A1). |
| [L725][m2259] | region.filter: P21_STATE | — | Reference only | Not baseline (A1). |
| [L765][m2260] | region.filter: P21_OUTCOME | — | Reference only | Not baseline (A1). |
| [L805][m2261] | region.filter: P21_APPLICATION | — | Reference only | Not baseline (A1). |
| [L845][m2262] | region.filter: P21_INITIATOR | — | Reference only | Not baseline (A1). |
| [L885][m2263] | region.filter: P21_INITIATED | — | Reference only | Not baseline (A1). |
| [L923][m2264] | region: My Tasks - Report | — | Reference only | Not baseline (A1). |
| [L1046][m2265] | region.action: Title | — | Reference only | Not baseline (A1). |
| [L1058][m2266] | region.action: Claim | — | Reference only | Not baseline (A1). |
| [L1086][m2267] | region.action: Approve | — | Reference only | Not baseline (A1). |
| [L1114][m2268] | region.action: Reject | — | Reference only | Not baseline (A1). |
| [L1143][m2269] | item: P21_TASK_ID | — | Reference only | Not baseline (A1). |
| [L1173][m2270] | item: P21_SORT_BY | — | Reference only | Not baseline (A1). |
| [L1238][m2271] | item: P21_SHOW_EXPIRED | — | Reference only | Not baseline (A1). |
| [L1293][m2272] | dynamic-action: Show Success Message | — | Reference only | Not baseline (A1). |
| [L1309][m2273] | dynamic-action.action: Execute JavaScript Code | — | Reference only | Not baseline (A1). |
| [L1326][m2274] | dynamic-action: Claim | — | Reference only | Not baseline (A1). |
| [L1343][m2275] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1366][m2276] | dynamic-action.action: Execute Server-side Code | — | Reference only | Not baseline (A1). |
| [L1388][m2277] | dynamic-action.action: Execute JavaScript Code | — | Reference only | Not baseline (A1). |
| [L1405][m2278] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1420][m2279] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1435][m2280] | dynamic-action: Approve | — | Reference only | Not baseline (A1). |
| [L1452][m2281] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1475][m2282] | dynamic-action.action: Execute Server-side Code | — | Reference only | Not baseline (A1). |
| [L1497][m2283] | dynamic-action.action: Execute JavaScript Code | — | Reference only | Not baseline (A1). |
| [L1514][m2284] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1529][m2285] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1544][m2286] | dynamic-action: Reject | — | Reference only | Not baseline (A1). |
| [L1561][m2287] | dynamic-action.action: Set Value | — | Reference only | Not baseline (A1). |
| [L1584][m2288] | dynamic-action.action: Execute Server-side Code | — | Reference only | Not baseline (A1). |
| [L1606][m2289] | dynamic-action.action: Execute JavaScript Code | — | Reference only | Not baseline (A1). |
| [L1623][m2290] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1638][m2291] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1653][m2292] | dynamic-action: Refresh - My Tasks - Report | — | Reference only | Not baseline (A1). |
| [L1669][m2293] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1684][m2294] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1699][m2295] | dynamic-action: Refresh - My Tasks - Report | — | Reference only | Not baseline (A1). |
| [L1716][m2296] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L1731][m2297] | dynamic-action.action: Refresh | — | Reference only | Not baseline (A1). |
| [L165][m2298] | lov: UNIFIED_TASK_LIST.LOV.DUE | — | Reference only | Not baseline (A1). |
| [L204][m2299] | lov: UNIFIED_TASK_LIST.LOV.TYPE | — | Reference only | Not baseline (A1). |
| [L248][m2300] | lov: (inline) P21_CATEGORY | — | Reference only | Not baseline (A1). |
| [L294][m2301] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | — | Reference only | Not baseline (A1). |
| [L339][m2302] | lov: UNIFIED_TASK_LIST.LOV.STATE | — | Reference only | Not baseline (A1). |
| [L383][m2303] | lov: (inline) P21_OUTCOME | — | Reference only | Not baseline (A1). |
| [L428][m2304] | lov: (inline) P21_APPLICATION | — | Reference only | Not baseline (A1). |
| [L473][m2305] | lov: (inline) P21_INITIATOR | — | Reference only | Not baseline (A1). |
| [L523][m2306] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L585][m2307] | lov: UNIFIED_TASK_LIST.LOV.DUE | — | Reference only | Not baseline (A1). |
| [L619][m2308] | lov: UNIFIED_TASK_LIST.LOV.TYPE | — | Reference only | Not baseline (A1). |
| [L699][m2309] | lov: UNIFIED_TASK_LIST.LOV.PRIORITY | — | Reference only | Not baseline (A1). |
| [L739][m2310] | lov: UNIFIED_TASK_LIST.LOV.STATE | — | Reference only | Not baseline (A1). |
| [L903][m2311] | lov: UNIFIED_TASK_LIST.LOV.INITIATED | — | Reference only | Not baseline (A1). |
| [L1212][m2312] | lov: (inline) P21_SORT_BY | — | Reference only | Not baseline (A1). |

#### P9999 — Login Page

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L3][m2313] | page: Login Page | [AuthController][m68], [LoginPage][m1259] | Reference only | Target is the f101 implementation (A1). |
| [L41][m2314] | region: HR APP | — | Reference only | Not baseline (A1). |
| [L83][m2315] | item: P9999_USERNAME | — | Reference only | Not baseline (A1). |
| [L144][m2316] | item: P9999_PASSWORD | — | Reference only | Not baseline (A1). |
| [L198][m2317] | item: P9999_REMEMBER | — | Reference only | Not baseline (A1). |
| [L252][m2318] | button: LOGIN | — | Reference only | Not baseline (A1). |
| [L281][m2319] | process: Login | [AuthController][m68], [AuthService][m1266], [LoginRequest][m1267], [LoginResponse][m1268], [UserInfo][m1269], [LoginPage][m1259] | Reference only | Target is the f101 implementation (A1). |
| [L303][m2320] | process.parameter: p_username | — | Reference only | Not baseline (A1). |
| [L320][m2321] | process.parameter: p_password | — | Reference only | Not baseline (A1). |
| [L337][m2322] | process.parameter: p_set_persistent_auth | — | Reference only | Not baseline (A1). |
| [L353][m2323] | process: Set Username Cookie | [LoginPage][m1259] | Reference only | Target is the f101 implementation (A1). |
| [L375][m2324] | process.parameter: p_username | — | Reference only | Not baseline (A1). |
| [L393][m2325] | process.parameter: p_consent | — | Reference only | Not baseline (A1). |
| [L410][m2326] | process: Get Username Cookie | [LoginPage][m1259] | Reference only | Target is the f101 implementation (A1). |
| [L429][m2327] | process: Clear Page(s) Cache | [LoginPage][m1259] | Reference only | Target is the f101 implementation (A1). |

### Oracle maintenance script

#### Purge job

| Source | Kind / component | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L1][m2330] | job: Purge tasks | [PurgeJob][m2328], [PurgeService][m2329] | Mapped | A11; A13; A11. Backend scheduler with no exported screen. |

### Additional manifest citations

| Source | Unit | Replacement | Status | Deviation or scope |
|---|---|---|---|---|
| [L1][m2331] | THEME.universal-theme-42 | [_variables.scss][m207] | Mapped | See the mapped target and source. |

[m1]: export/f101/readable/application/f101.yaml#L3
[m2]: export/f101/readable/application/f101.yaml#L117
[m3]: export/f101/readable/application/f101.yaml#L126
[m4]: export/f101/readable/application/f101.yaml#L135
[m5]: export/f101/readable/application/f101.yaml#L144
[m6]: export/f101/readable/application/f101.yaml#L159
[m7]: export/f101/readable/application/f101.yaml#L175
[m8]: export/f101/readable/application/f101.yaml#L184
[m9]: export/f101/readable/application/f101.yaml#L193
[m10]: export/f101/readable/application/f101.yaml#L205
[m11]: export/f101/readable/application/f101.yaml#L218
[m12]: export/f101/readable/application/f101.yaml#L227
[m13]: export/f101/readable/application/f101.yaml#L239
[m14]: export/f101/readable/application/f101.yaml#L252
[m15]: export/f101/readable/application/f101.yaml#L265
[m16]: backend/src/main/java/com/tcs/hr/controller/LookupController.java
[m17]: backend/src/main/java/com/tcs/hr/service/LovService.java
[m18]: backend/src/main/java/com/tcs/hr/dto/LovItem.java
[m19]: backend/src/main/java/com/tcs/hr/service/EmployeeLabels.java
[m20]: frontend/src/app/pages/data/apex-fields.ts
[m21]: export/f101/readable/application/shared_components/lovs.yaml#L2
[m22]: export/f101/readable/application/shared_components/lovs.yaml#L27
[m23]: backend/src/main/java/com/tcs/hr/domain/Country.java
[m24]: backend/src/main/java/com/tcs/hr/repository/CountryRepository.java
[m25]: export/f101/readable/application/shared_components/lovs.yaml#L55
[m26]: export/f101/readable/application/shared_components/lovs.yaml#L75
[m27]: export/f101/readable/application/shared_components/lovs.yaml#L100
[m28]: export/f101/readable/application/shared_components/lovs.yaml#L120
[m29]: backend/src/main/java/com/tcs/hr/controller/TaskController.java
[m30]: frontend/src/app/pages/tasks.ts
[m31]: export/f101/readable/application/shared_components/lovs.yaml#L140
[m32]: backend/src/main/java/com/tcs/hr/controller/WorkflowController.java
[m33]: frontend/src/app/pages/workflows.ts
[m34]: export/f101/readable/application/shared_components/lovs.yaml#L162
[m35]: export/f101/readable/application/shared_components/lovs.yaml#L184
[m36]: export/f101/readable/application/shared_components/lovs.yaml#L196
[m37]: export/f101/readable/application/shared_components/lovs.yaml#L203
[m38]: export/f101/readable/application/shared_components/lovs.yaml#L210
[m39]: export/f101/readable/application/shared_components/lovs.yaml#L217
[m40]: export/f101/readable/application/shared_components/lovs.yaml#L224
[m41]: export/f101/readable/application/shared_components/lovs.yaml#L231
[m42]: export/f101/readable/application/shared_components/lovs.yaml#L243
[m43]: export/f101/readable/application/shared_components/lovs.yaml#L250
[m44]: export/f101/readable/application/shared_components/lovs.yaml#L257
[m45]: export/f101/readable/application/shared_components/lovs.yaml#L264
[m46]: export/f101/readable/application/shared_components/lovs.yaml#L271
[m47]: export/f101/readable/application/shared_components/lovs.yaml#L278
[m48]: export/f101/readable/application/shared_components/lovs.yaml#L285
[m49]: export/f101/readable/application/shared_components/lovs.yaml#L307
[m50]: export/f101/readable/application/shared_components/lovs.yaml#L329
[m51]: export/f101/readable/application/shared_components/lovs.yaml#L341
[m52]: export/f101/readable/application/shared_components/lovs.yaml#L348
[m53]: export/f101/readable/application/shared_components/lovs.yaml#L355
[m54]: export/f101/readable/application/shared_components/lovs.yaml#L362
[m55]: export/f101/readable/application/shared_components/lovs.yaml#L369
[m56]: backend/src/main/java/com/tcs/hr/security/SecurityConfig.java
[m57]: backend/src/main/java/com/tcs/hr/service/NavigationService.java
[m58]: backend/src/main/java/com/tcs/hr/security/Role.java
[m59]: backend/src/main/java/com/tcs/hr/security/SeedPasswordOverride.java
[m60]: frontend/src/app/core/session-policy.ts
[m61]: frontend/src/app/core/services/session.service.ts
[m62]: export/f101/readable/application/shared_components/authorizations.yaml#L2
[m63]: export/f101/readable/application/shared_components/authorizations.yaml#L20
[m64]: backend/src/main/resources/db/migration/V2__runtime_and_transitions.sql
[m65]: export/f101/readable/application/shared_components/acl_roles.yaml#L2
[m66]: export/f101/readable/application/shared_components/acl_roles.yaml#L13
[m67]: export/f101/readable/application/shared_components/authentications.yaml#L2
[m68]: backend/src/main/java/com/tcs/hr/controller/AuthController.java
[m69]: backend/src/main/java/com/tcs/hr/domain/AppUser.java
[m70]: backend/src/main/java/com/tcs/hr/repository/AppUserRepository.java
[m71]: backend/src/main/java/com/tcs/hr/security/AppUserDetailsService.java
[m72]: export/f101/readable/application/shared_components/authentications.yaml#L20
[m73]: export/f101/readable/application/shared_components/authentications.yaml#L40
[m74]: backend/src/main/java/com/tcs/hr/controller/MeController.java
[m75]: backend/src/main/java/com/tcs/hr/dto/MeDtos.java
[m76]: frontend/src/app/app.ts
[m77]: frontend/src/app/app.routes.ts
[m78]: export/f101/readable/application/shared_components/lists.yaml#L2
[m79]: export/f101/readable/application/shared_components/lists.yaml#L14
[m80]: export/f101/readable/application/shared_components/lists.yaml#L42
[m81]: export/f101/readable/application/shared_components/lists.yaml#L69
[m82]: export/f101/readable/application/shared_components/lists.yaml#L97
[m83]: export/f101/readable/application/shared_components/lists.yaml#L125
[m84]: export/f101/readable/application/shared_components/lists.yaml#L153
[m85]: export/f101/readable/application/shared_components/lists.yaml#L181
[m86]: export/f101/readable/application/shared_components/lists.yaml#L206
[m87]: export/f101/readable/application/shared_components/lists.yaml#L234
[m88]: export/f101/readable/application/shared_components/lists.yaml#L262
[m89]: export/f101/readable/application/shared_components/lists.yaml#L289
[m90]: export/f101/readable/application/shared_components/lists.yaml#L320
[m91]: export/f101/readable/application/shared_components/lists.yaml#L351
[m92]: export/f101/readable/application/shared_components/lists.yaml#L363
[m93]: export/f101/readable/application/shared_components/lists.yaml#L387
[m94]: export/f101/readable/application/shared_components/lists.yaml#L411
[m95]: export/f101/readable/application/shared_components/lists.yaml#L435
[m96]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L2
[m97]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L8
[m98]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L25
[m99]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L39
[m100]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L53
[m101]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L70
[m102]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L84
[m103]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L101
[m104]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L118
[m105]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L132
[m106]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L146
[m107]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L163
[m108]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L177
[m109]: export/f101/readable/application/shared_components/breadcrumbs.yaml#L194
[m110]: export/f101/readable/application/shared_components/build_options.yaml#L2
[m111]: export/f101/readable/application/shared_components/app_static_files.yaml#L2
[m112]: export/f101/readable/application/shared_components/app_static_files.yaml#L11
[m113]: export/f101/readable/application/shared_components/app_static_files.yaml#L20
[m114]: export/f101/readable/application/shared_components/app_static_files.yaml#L29
[m115]: export/f101/readable/application/shared_components/app_static_files.yaml#L38
[m116]: backend/src/main/java/com/tcs/hr/workflow/WorkflowService.java
[m117]: backend/src/main/java/com/tcs/hr/workflow/TransitionTable.java
[m118]: backend/src/main/java/com/tcs/hr/workflow/RequestWorkflowEngine.java
[m119]: backend/src/main/java/com/tcs/hr/domain/TaskParameter.java
[m120]: backend/src/main/java/com/tcs/hr/domain/Task.java
[m121]: backend/src/main/java/com/tcs/hr/workflow/TaskPolicy.java
[m122]: backend/src/main/java/com/tcs/hr/service/TaskService.java
[m123]: frontend/src/app/pages/request-form.ts
[m124]: frontend/src/app/pages/task-details.ts
[m125]: export/f101/readable/application/shared_components/task_definitions.yaml#L2
[m126]: export/f101/readable/application/shared_components/task_definitions.yaml#L33
[m127]: export/f101/readable/application/shared_components/task_definitions.yaml#L49
[m128]: export/f101/readable/application/shared_components/task_definitions.yaml#L65
[m129]: export/f101/readable/application/shared_components/task_definitions.yaml#L81
[m130]: export/f101/readable/application/shared_components/task_definitions.yaml#L98
[m131]: export/f101/readable/application/shared_components/task_definitions.yaml#L107
[m132]: export/f101/readable/application/shared_components/task_definitions.yaml#L116
[m133]: export/f101/readable/application/shared_components/task_definitions.yaml#L125
[m134]: export/f101/readable/application/shared_components/task_definitions.yaml#L134
[m135]: export/f101/readable/application/shared_components/task_definitions.yaml#L143
[m136]: export/f101/readable/application/shared_components/workflows.yaml#L2
[m137]: export/f101/readable/application/shared_components/workflows.yaml#L12
[m138]: export/f101/readable/application/shared_components/workflows.yaml#L26
[m139]: export/f101/readable/application/shared_components/workflows.yaml#L41
[m140]: export/f101/readable/application/shared_components/workflows.yaml#L50
[m141]: export/f101/readable/application/shared_components/workflows.yaml#L66
[m142]: export/f101/readable/application/shared_components/workflows.yaml#L76
[m143]: export/f101/readable/application/shared_components/workflows.yaml#L100
[m144]: export/f101/readable/application/shared_components/workflows.yaml#L110
[m145]: export/f101/readable/application/shared_components/workflows.yaml#L141
[m146]: export/f101/readable/application/shared_components/workflows.yaml#L152
[m147]: export/f101/readable/application/shared_components/workflows.yaml#L163
[m148]: export/f101/readable/application/shared_components/workflows.yaml#L187
[m149]: export/f101/readable/application/shared_components/workflows.yaml#L197
[m150]: export/f101/readable/application/shared_components/workflows.yaml#L235
[m151]: export/f101/readable/application/shared_components/workflows.yaml#L246
[m152]: export/f101/readable/application/shared_components/workflows.yaml#L255
[m153]: export/f101/readable/application/shared_components/workflows.yaml#L264
[m154]: export/f101/readable/application/shared_components/workflows.yaml#L273
[m155]: export/f101/readable/application/shared_components/workflows.yaml#L282
[m156]: export/f101/readable/application/shared_components/workflows.yaml#L304
[m157]: export/f101/readable/application/shared_components/workflows.yaml#L316
[m158]: export/f101/readable/application/shared_components/workflows.yaml#L328
[m159]: export/f101/readable/application/shared_components/workflows.yaml#L352
[m160]: export/f101/readable/application/shared_components/workflows.yaml#L362
[m161]: export/f101/readable/application/shared_components/workflows.yaml#L386
[m162]: export/f101/readable/application/shared_components/workflows.yaml#L396
[m163]: export/f101/readable/application/shared_components/workflows.yaml#L415
[m164]: export/f101/readable/application/shared_components/workflows.yaml#L430
[m165]: export/f101/readable/application/shared_components/workflows.yaml#L440
[m166]: backend/src/main/java/com/tcs/hr/domain/RequestStatus.java
[m167]: backend/src/main/java/com/tcs/hr/domain/RequestStatusTransition.java
[m168]: backend/src/main/java/com/tcs/hr/repository/RequestStatusTransitionRepository.java
[m169]: backend/src/main/java/com/tcs/hr/domain/WorkflowInstance.java
[m170]: backend/src/main/java/com/tcs/hr/workflow/WorkflowRules.java
[m171]: backend/src/main/java/com/tcs/hr/domain/WorkflowActivity.java
[m172]: export/f101/readable/application/shared_components/workflows.yaml#L450
[m173]: export/f101/readable/application/shared_components/workflows.yaml#L459
[m174]: export/f101/readable/application/shared_components/workflows.yaml#L475
[m175]: export/f101/readable/application/shared_components/workflows.yaml#L485
[m176]: export/f101/readable/application/shared_components/workflows.yaml#L509
[m177]: export/f101/readable/application/shared_components/workflows.yaml#L519
[m178]: export/f101/readable/application/shared_components/workflows.yaml#L550
[m179]: export/f101/readable/application/shared_components/workflows.yaml#L561
[m180]: export/f101/readable/application/shared_components/workflows.yaml#L572
[m181]: export/f101/readable/application/shared_components/workflows.yaml#L596
[m182]: export/f101/readable/application/shared_components/workflows.yaml#L606
[m183]: export/f101/readable/application/shared_components/workflows.yaml#L644
[m184]: export/f101/readable/application/shared_components/workflows.yaml#L655
[m185]: export/f101/readable/application/shared_components/workflows.yaml#L664
[m186]: export/f101/readable/application/shared_components/workflows.yaml#L673
[m187]: export/f101/readable/application/shared_components/workflows.yaml#L682
[m188]: export/f101/readable/application/shared_components/workflows.yaml#L691
[m189]: export/f101/readable/application/shared_components/workflows.yaml#L713
[m190]: export/f101/readable/application/shared_components/workflows.yaml#L725
[m191]: export/f101/readable/application/shared_components/workflows.yaml#L737
[m192]: export/f101/readable/application/shared_components/workflows.yaml#L761
[m193]: export/f101/readable/application/shared_components/workflows.yaml#L771
[m194]: export/f101/readable/application/shared_components/workflows.yaml#L795
[m195]: export/f101/readable/application/shared_components/workflows.yaml#L805
[m196]: export/f101/readable/application/shared_components/workflows.yaml#L824
[m197]: export/f101/readable/application/shared_components/workflows.yaml#L839
[m198]: export/f101/readable/application/shared_components/workflows.yaml#L849
[m199]: export/f101/readable/application/shared_components/plugins.yaml#L2
[m200]: export/f101/readable/application/shared_components/plugins.yaml#L431
[m201]: export/f101/readable/application/shared_components/plugins.yaml#L785
[m202]: export/f101/readable/application/shared_components/plugins.yaml#L980
[m203]: export/f101/readable/application/shared_components/plugins.yaml#L1642
[m204]: export/f101/readable/application/shared_components/plugins.yaml#L3102
[m205]: export/f101/readable/application/shared_components/plugins.yaml#L4021
[m206]: frontend/src/styles.scss
[m207]: frontend/src/styles/_variables.scss
[m208]: export/f101/readable/application/shared_components/theme_42/breadcrumb_templates.yaml#L2
[m209]: export/f101/readable/application/shared_components/theme_42/button_templates.yaml#L2
[m210]: export/f101/readable/application/shared_components/theme_42/button_templates.yaml#L57
[m211]: export/f101/readable/application/shared_components/theme_42/button_templates.yaml#L75
[m212]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L2
[m213]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L66
[m214]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L373
[m215]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L800
[m216]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L931
[m217]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1138
[m218]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1236
[m219]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1533
[m220]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1634
[m221]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1847
[m222]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1969
[m223]: export/f101/readable/application/shared_components/theme_42/classic_report_templates.yaml#L2159
[m224]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L2
[m225]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L41
[m226]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L81
[m227]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L120
[m228]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L159
[m229]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L245
[m230]: export/f101/readable/application/shared_components/theme_42/field_templates.yaml#L331
[m231]: export/f101/readable/application/shared_components/theme_42/legacy_calendar_templates.yaml#L2
[m232]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L2
[m233]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L140
[m234]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L409
[m235]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L532
[m236]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L658
[m237]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L981
[m238]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L1252
[m239]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L1496
[m240]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L1622
[m241]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L1700
[m242]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L2145
[m243]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L2315
[m244]: export/f101/readable/application/shared_components/theme_42/list_templates.yaml#L2406
[m245]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L2
[m246]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L313
[m247]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L729
[m248]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L963
[m249]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L1233
[m250]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L1464
[m251]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L1856
[m252]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L2252
[m253]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L2666
[m254]: export/f101/readable/application/shared_components/theme_42/page_templates.yaml#L3040
[m255]: export/f101/readable/application/shared_components/theme_42/popup_lov_templates.yaml#L2
[m256]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2
[m257]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L259
[m258]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L276
[m259]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L293
[m260]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L402
[m261]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L494
[m262]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L964
[m263]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L1505
[m264]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L1708
[m265]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L1865
[m266]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2174
[m267]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2351
[m268]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2534
[m269]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2789
[m270]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2852
[m271]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L2963
[m272]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L3055
[m273]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L3187
[m274]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L3715
[m275]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L3837
[m276]: export/f101/readable/application/shared_components/theme_42/region_templates.yaml#L3954
[m277]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L3
[m278]: export/f101/readable/application/page_groups.yaml#L2
[m279]: export/f101/readable/application/supporting_objects/substitutions.yaml#L2
[m280]: export/f101/readable/application/supporting_objects/supporting_objects.yaml#L2
[m281]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L2
[m282]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L20
[m283]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L36
[m284]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L52
[m285]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L71
[m286]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L87
[m287]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L106
[m288]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L125
[m289]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L144
[m290]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L163
[m291]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L182
[m292]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L201
[m293]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L220
[m294]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L239
[m295]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L258
[m296]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L277
[m297]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L296
[m298]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L315
[m299]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L334
[m300]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L353
[m301]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L372
[m302]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L391
[m303]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L410
[m304]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L429
[m305]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L448
[m306]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L467
[m307]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L486
[m308]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L505
[m309]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L524
[m310]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L543
[m311]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L562
[m312]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L581
[m313]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L600
[m314]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L619
[m315]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L638
[m316]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L657
[m317]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L676
[m318]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L695
[m319]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L714
[m320]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L733
[m321]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L752
[m322]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L768
[m323]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L784
[m324]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L821
[m325]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L840
[m326]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L859
[m327]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L878
[m328]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L897
[m329]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L916
[m330]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L935
[m331]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L951
[m332]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L967
[m333]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L986
[m334]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1005
[m335]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1021
[m336]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1037
[m337]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1053
[m338]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1069
[m339]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1088
[m340]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1107
[m341]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1123
[m342]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1142
[m343]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1158
[m344]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1174
[m345]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1190
[m346]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1209
[m347]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1225
[m348]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1244
[m349]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1260
[m350]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1276
[m351]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1292
[m352]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1308
[m353]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1324
[m354]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1343
[m355]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1359
[m356]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1375
[m357]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1394
[m358]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1410
[m359]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1426
[m360]: export/f101/readable/application/shared_components/theme_42/global_template_options.yaml#L1445
[m361]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L2
[m362]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L16
[m363]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L27
[m364]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L39
[m365]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L51
[m366]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L66
[m367]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L81
[m368]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L95
[m369]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L109
[m370]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L124
[m371]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L139
[m372]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L154
[m373]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L169
[m374]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L184
[m375]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L199
[m376]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L213
[m377]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L228
[m378]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L243
[m379]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L258
[m380]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L272
[m381]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L286
[m382]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L301
[m383]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L316
[m384]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L331
[m385]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L346
[m386]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L357
[m387]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L368
[m388]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L379
[m389]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L390
[m390]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L401
[m391]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L415
[m392]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L430
[m393]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L445
[m394]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L460
[m395]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L472
[m396]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L484
[m397]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L496
[m398]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L508
[m399]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L520
[m400]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L531
[m401]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L546
[m402]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L557
[m403]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L571
[m404]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L586
[m405]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L601
[m406]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L616
[m407]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L631
[m408]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L646
[m409]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L658
[m410]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L670
[m411]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L682
[m412]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L694
[m413]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L706
[m414]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L718
[m415]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L730
[m416]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L742
[m417]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L754
[m418]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L766
[m419]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L781
[m420]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L795
[m421]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L809
[m422]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L821
[m423]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L836
[m424]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L851
[m425]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L863
[m426]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L874
[m427]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L886
[m428]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L897
[m429]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L912
[m430]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L924
[m431]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L935
[m432]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L950
[m433]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L962
[m434]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L977
[m435]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L989
[m436]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1001
[m437]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1013
[m438]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1027
[m439]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1042
[m440]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1057
[m441]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1072
[m442]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1087
[m443]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1102
[m444]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1117
[m445]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1132
[m446]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1147
[m447]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1162
[m448]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1177
[m449]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1192
[m450]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1207
[m451]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1222
[m452]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1237
[m453]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1249
[m454]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1264
[m455]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1276
[m456]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1291
[m457]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1306
[m458]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1321
[m459]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1336
[m460]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1351
[m461]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1366
[m462]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1381
[m463]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1393
[m464]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1408
[m465]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1423
[m466]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1438
[m467]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1453
[m468]: export/f101/readable/application/shared_components/theme_42/template_option_groups.yaml#L1468
[m469]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L63
[m470]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L83
[m471]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L98
[m472]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L113
[m473]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L128
[m474]: export/f101/readable/application/pages/p00000.yaml#L3
[m475]: backend/src/main/java/com/tcs/hr/controller/DashboardController.java
[m476]: backend/src/main/java/com/tcs/hr/service/DashboardService.java
[m477]: backend/src/main/java/com/tcs/hr/dto/DashboardDtos.java
[m478]: backend/src/main/java/com/tcs/hr/support/DbClock.java
[m479]: frontend/src/app/pages/home.ts
[m480]: export/f101/readable/application/pages/p00001.yaml#L3
[m481]: frontend/src/app/shared/series.ts
[m482]: export/f101/readable/application/pages/p00001.yaml#L41
[m483]: export/f101/readable/application/pages/p00001.yaml#L118
[m484]: export/f101/readable/application/pages/p00001.yaml#L158
[m485]: export/f101/readable/application/pages/p00001.yaml#L239
[m486]: export/f101/readable/application/pages/p00001.yaml#L317
[m487]: export/f101/readable/application/pages/p00001.yaml#L395
[m488]: export/f101/readable/application/pages/p00001.yaml#L473
[m489]: export/f101/readable/application/pages/p00001.yaml#L551
[m490]: export/f101/readable/application/pages/p00001.yaml#L630
[m491]: export/f101/readable/application/pages/p00001.yaml#L653
[m492]: export/f101/readable/application/pages/p00001.yaml#L678
[m493]: export/f101/readable/application/pages/p00001.yaml#L755
[m494]: export/f101/readable/application/pages/p00001.yaml#L797
[m495]: export/f101/readable/application/pages/p00001.yaml#L910
[m496]: export/f101/readable/application/pages/p00001.yaml#L987
[m497]: export/f101/readable/application/pages/p00001.yaml#L1025
[m498]: export/f101/readable/application/pages/p00001.yaml#L1047
[m499]: export/f101/readable/application/pages/p00001.yaml#L1073
[m500]: export/f101/readable/application/pages/p00001.yaml#L1152
[m501]: export/f101/readable/application/pages/p00001.yaml#L1194
[m502]: export/f101/readable/application/pages/p00001.yaml#L1217
[m503]: backend/src/main/java/com/tcs/hr/controller/EmployeeController.java
[m504]: backend/src/main/java/com/tcs/hr/service/EmployeeService.java
[m505]: backend/src/main/java/com/tcs/hr/domain/Employee.java
[m506]: backend/src/main/java/com/tcs/hr/repository/EmployeeRepository.java
[m507]: backend/src/main/java/com/tcs/hr/dto/EmployeeDto.java
[m508]: backend/src/main/java/com/tcs/hr/dto/EmployeeFilter.java
[m509]: frontend/src/app/pages/employees.ts
[m510]: export/f101/readable/application/pages/p00002.yaml#L3
[m511]: frontend/src/app/shared/report.ts
[m512]: frontend/src/app/core/services/api.service.ts
[m513]: export/f101/readable/application/pages/p00002.yaml#L41
[m514]: export/f101/readable/application/pages/p00002.yaml#L162
[m515]: export/f101/readable/application/pages/p00002.yaml#L169
[m516]: export/f101/readable/application/pages/p00002.yaml#L210
[m517]: export/f101/readable/application/pages/p00002.yaml#L251
[m518]: export/f101/readable/application/pages/p00002.yaml#L301
[m519]: export/f101/readable/application/pages/p00002.yaml#L352
[m520]: export/f101/readable/application/pages/p00002.yaml#L393
[m521]: export/f101/readable/application/pages/p00002.yaml#L434
[m522]: export/f101/readable/application/pages/p00002.yaml#L475
[m523]: export/f101/readable/application/pages/p00002.yaml#L516
[m524]: export/f101/readable/application/pages/p00002.yaml#L557
[m525]: export/f101/readable/application/pages/p00002.yaml#L602
[m526]: export/f101/readable/application/pages/p00002.yaml#L643
[m527]: export/f101/readable/application/pages/p00002.yaml#L687
[m528]: export/f101/readable/application/pages/p00002.yaml#L774
[m529]: export/f101/readable/application/pages/p00002.yaml#L818
[m530]: export/f101/readable/application/pages/p00002.yaml#L853
[m531]: export/f101/readable/application/pages/p00002.yaml#L869
[m532]: export/f101/readable/application/pages/p00002.yaml#L176
[m533]: export/f101/readable/application/pages/p00002.yaml#L217
[m534]: export/f101/readable/application/pages/p00002.yaml#L349
[m535]: export/f101/readable/application/pages/p00002.yaml#L609
[m536]: backend/src/main/java/com/tcs/hr/dto/EmployeeRequest.java
[m537]: frontend/src/app/pages/employee-form.ts
[m538]: export/f101/readable/application/pages/p00003.yaml#L3
[m539]: backend/src/main/resources/db/migration/V1__init_schema.sql
[m540]: export/f101/readable/application/pages/p00003.yaml#L44
[m541]: export/f101/readable/application/pages/p00003.yaml#L93
[m542]: export/f101/readable/application/pages/p00003.yaml#L132
[m543]: frontend/src/app/shared/rules.ts
[m544]: export/f101/readable/application/pages/p00003.yaml#L184
[m545]: export/f101/readable/application/pages/p00003.yaml#L244
[m546]: export/f101/readable/application/pages/p00003.yaml#L304
[m547]: export/f101/readable/application/pages/p00003.yaml#L364
[m548]: frontend/src/app/shared/form-fields.ts
[m549]: export/f101/readable/application/pages/p00003.yaml#L424
[m550]: export/f101/readable/application/pages/p00003.yaml#L486
[m551]: export/f101/readable/application/pages/p00003.yaml#L550
[m552]: export/f101/readable/application/pages/p00003.yaml#L608
[m553]: export/f101/readable/application/pages/p00003.yaml#L665
[m554]: export/f101/readable/application/pages/p00003.yaml#L729
[m555]: export/f101/readable/application/pages/p00003.yaml#L794
[m556]: export/f101/readable/application/pages/p00003.yaml#L820
[m557]: export/f101/readable/application/pages/p00003.yaml#L861
[m558]: export/f101/readable/application/pages/p00003.yaml#L897
[m559]: export/f101/readable/application/pages/p00003.yaml#L962
[m560]: backend/src/main/java/com/tcs/hr/dto/EmployeeValues.java
[m561]: backend/src/main/java/com/tcs/hr/support/RowVersion.java
[m562]: backend/src/main/java/com/tcs/hr/exception/ApexMessages.java
[m563]: frontend/src/app/shared/record-form.ts
[m564]: export/f101/readable/application/pages/p00003.yaml#L975
[m565]: export/f101/readable/application/pages/p00003.yaml#L997
[m566]: export/f101/readable/application/pages/p00003.yaml#L934
[m567]: export/f101/readable/application/pages/p00003.yaml#L950
[m568]: export/f101/readable/application/pages/p00003.yaml#L525
[m569]: export/f101/readable/application/pages/p00003.yaml#L704
[m570]: export/f101/readable/application/pages/p00003.yaml#L768
[m571]: export/f101/readable/application/pages/p00003.yaml#L859
[m572]: export/f101/readable/application/pages/p00003.yaml#L895
[m573]: export/f101/readable/application/pages/p00003.yaml#L931
[m574]: backend/src/main/java/com/tcs/hr/service/EmployeeDetailsService.java
[m575]: backend/src/main/java/com/tcs/hr/domain/EmpHierarchyView.java
[m576]: backend/src/main/java/com/tcs/hr/repository/EmpHierarchyViewRepository.java
[m577]: backend/src/main/java/com/tcs/hr/dto/EmployeeDetailsDtos.java
[m578]: frontend/src/app/pages/hierarchy.ts
[m579]: export/f101/readable/application/pages/p00004.yaml#L3
[m580]: export/f101/readable/application/pages/p00004.yaml#L41
[m581]: export/f101/readable/application/pages/p00004.yaml#L84
[m582]: export/f101/readable/application/pages/p00004.yaml#L165
[m583]: export/f101/readable/application/pages/p00004.yaml#L189
[m584]: export/f101/readable/application/pages/p00004.yaml#L214
[m585]: export/f101/readable/application/pages/p00004.yaml#L230
[m586]: export/f101/readable/application/pages/p00004.yaml#L245
[m587]: export/f101/readable/application/pages/p00004.yaml#L261
[m588]: backend/src/main/java/com/tcs/hr/domain/JobHistory.java
[m589]: backend/src/main/java/com/tcs/hr/repository/JobHistoryRepository.java
[m590]: backend/src/main/java/com/tcs/hr/service/OracleDates.java
[m591]: frontend/src/app/pages/employee-details.ts
[m592]: export/f101/readable/application/pages/p00005.yaml#L3
[m593]: export/f101/readable/application/pages/p00005.yaml#L41
[m594]: frontend/src/app/shared/simple-table.ts
[m595]: export/f101/readable/application/pages/p00005.yaml#L81
[m596]: export/f101/readable/application/pages/p00005.yaml#L169
[m597]: export/f101/readable/application/pages/p00005.yaml#L201
[m598]: export/f101/readable/application/pages/p00005.yaml#L233
[m599]: export/f101/readable/application/pages/p00005.yaml#L265
[m600]: export/f101/readable/application/pages/p00005.yaml#L297
[m601]: export/f101/readable/application/pages/p00005.yaml#L329
[m602]: export/f101/readable/application/pages/p00005.yaml#L364
[m603]: export/f101/readable/application/pages/p00005.yaml#L400
[m604]: export/f101/readable/application/pages/p00005.yaml#L435
[m605]: export/f101/readable/application/pages/p00005.yaml#L450
[m606]: export/f101/readable/application/pages/p00005.yaml#L486
[m607]: export/f101/readable/application/pages/p00005.yaml#L522
[m608]: export/f101/readable/application/pages/p00005.yaml#L567
[m609]: export/f101/readable/application/pages/p00005.yaml#L607
[m610]: export/f101/readable/application/pages/p00005.yaml#L710
[m611]: export/f101/readable/application/pages/p00005.yaml#L742
[m612]: export/f101/readable/application/pages/p00005.yaml#L774
[m613]: export/f101/readable/application/pages/p00005.yaml#L809
[m614]: export/f101/readable/application/pages/p00005.yaml#L844
[m615]: export/f101/readable/application/pages/p00005.yaml#L876
[m616]: export/f101/readable/application/pages/p00005.yaml#L976
[m617]: export/f101/readable/application/pages/p00005.yaml#L1008
[m618]: export/f101/readable/application/pages/p00005.yaml#L1040
[m619]: export/f101/readable/application/pages/p00005.yaml#L1076
[m620]: export/f101/readable/application/pages/p00005.yaml#L1108
[m621]: export/f101/readable/application/pages/p00005.yaml#L1140
[m622]: export/f101/readable/application/pages/p00005.yaml#L1172
[m623]: export/f101/readable/application/pages/p00005.yaml#L1204
[m624]: export/f101/readable/application/pages/p00005.yaml#L1236
[m625]: export/f101/readable/application/pages/p00005.yaml#L1268
[m626]: export/f101/readable/application/pages/p00005.yaml#L1367
[m627]: export/f101/readable/application/pages/p00005.yaml#L1397
[m628]: export/f101/readable/application/pages/p00005.yaml#L1427
[m629]: export/f101/readable/application/pages/p00005.yaml#L1458
[m630]: export/f101/readable/application/pages/p00005.yaml#L1520
[m631]: export/f101/readable/application/pages/p00005.yaml#L1490
[m632]: export/f101/readable/application/pages/p00005.yaml#L1503
[m633]: export/f101/readable/application/pages/p00005.yaml#L383
[m634]: export/f101/readable/application/pages/p00005.yaml#L469
[m635]: export/f101/readable/application/pages/p00005.yaml#L505
[m636]: export/f101/readable/application/pages/p00005.yaml#L1059
[m637]: backend/src/main/java/com/tcs/hr/controller/DepartmentController.java
[m638]: backend/src/main/java/com/tcs/hr/service/DepartmentService.java
[m639]: backend/src/main/java/com/tcs/hr/domain/Department.java
[m640]: backend/src/main/java/com/tcs/hr/repository/DepartmentRepository.java
[m641]: backend/src/main/java/com/tcs/hr/dto/DepartmentDtos.java
[m642]: backend/src/main/java/com/tcs/hr/domain/Region.java
[m643]: backend/src/main/java/com/tcs/hr/repository/RegionRepository.java
[m644]: frontend/src/app/pages/departments.ts
[m645]: export/f101/readable/application/pages/p00006.yaml#L3
[m646]: export/f101/readable/application/pages/p00006.yaml#L41
[m647]: export/f101/readable/application/pages/p00006.yaml#L84
[m648]: export/f101/readable/application/pages/p00006.yaml#L190
[m649]: export/f101/readable/application/pages/p00006.yaml#L206
[m650]: export/f101/readable/application/pages/p00006.yaml#L257
[m651]: export/f101/readable/application/pages/p00006.yaml#L304
[m652]: export/f101/readable/application/pages/p00006.yaml#L351
[m653]: export/f101/readable/application/pages/p00006.yaml#L373
[m654]: export/f101/readable/application/pages/p00006.yaml#L420
[m655]: export/f101/readable/application/pages/p00006.yaml#L468
[m656]: export/f101/readable/application/pages/p00006.yaml#L507
[m657]: export/f101/readable/application/pages/p00006.yaml#L546
[m658]: export/f101/readable/application/pages/p00006.yaml#L568
[m659]: export/f101/readable/application/pages/p00006.yaml#L607
[m660]: export/f101/readable/application/pages/p00006.yaml#L646
[m661]: export/f101/readable/application/pages/p00006.yaml#L690
[m662]: export/f101/readable/application/pages/p00006.yaml#L756
[m663]: export/f101/readable/application/pages/p00006.yaml#L271
[m664]: export/f101/readable/application/pages/p00006.yaml#L318
[m665]: export/f101/readable/application/pages/p00006.yaml#L387
[m666]: export/f101/readable/application/pages/p00006.yaml#L434
[m667]: export/f101/readable/application/pages/p00006.yaml#L728
[m668]: backend/src/main/java/com/tcs/hr/repository/TaskRepository.java
[m669]: backend/src/main/java/com/tcs/hr/dto/TaskDtos.java
[m670]: backend/src/main/java/com/tcs/hr/repository/TaskParameterRepository.java
[m671]: backend/src/main/java/com/tcs/hr/domain/TaskComment.java
[m672]: backend/src/main/java/com/tcs/hr/repository/TaskCommentRepository.java
[m673]: backend/src/main/java/com/tcs/hr/domain/TaskHistory.java
[m674]: backend/src/main/java/com/tcs/hr/repository/TaskHistoryRepository.java
[m675]: backend/src/main/java/com/tcs/hr/workflow/TaskOperation.java
[m676]: export/f101/readable/application/pages/p00007.yaml#L3
[m677]: export/f101/readable/application/pages/p00007.yaml#L43
[m678]: export/f101/readable/application/pages/p00007.yaml#L118
[m679]: export/f101/readable/application/pages/p00007.yaml#L211
[m680]: export/f101/readable/application/pages/p00007.yaml#L243
[m681]: export/f101/readable/application/pages/p00007.yaml#L278
[m682]: export/f101/readable/application/pages/p00007.yaml#L310
[m683]: export/f101/readable/application/pages/p00007.yaml#L342
[m684]: export/f101/readable/application/pages/p00007.yaml#L374
[m685]: export/f101/readable/application/pages/p00007.yaml#L409
[m686]: export/f101/readable/application/pages/p00007.yaml#L441
[m687]: export/f101/readable/application/pages/p00007.yaml#L529
[m688]: export/f101/readable/application/pages/p00007.yaml#L563
[m689]: export/f101/readable/application/pages/p00007.yaml#L595
[m690]: export/f101/readable/application/pages/p00007.yaml#L635
[m691]: export/f101/readable/application/pages/p00007.yaml#L687
[m692]: export/f101/readable/application/pages/p00007.yaml#L739
[m693]: export/f101/readable/application/pages/p00007.yaml#L791
[m694]: export/f101/readable/application/pages/p00007.yaml#L843
[m695]: export/f101/readable/application/pages/p00007.yaml#L895
[m696]: export/f101/readable/application/pages/p00007.yaml#L947
[m697]: export/f101/readable/application/pages/p00007.yaml#L999
[m698]: export/f101/readable/application/pages/p00007.yaml#L1056
[m699]: export/f101/readable/application/pages/p00007.yaml#L1108
[m700]: export/f101/readable/application/pages/p00007.yaml#L1212
[m701]: export/f101/readable/application/pages/p00007.yaml#L1244
[m702]: export/f101/readable/application/pages/p00007.yaml#L1276
[m703]: export/f101/readable/application/pages/p00007.yaml#L1311
[m704]: export/f101/readable/application/pages/p00007.yaml#L1347
[m705]: export/f101/readable/application/pages/p00007.yaml#L1384
[m706]: export/f101/readable/application/pages/p00007.yaml#L1416
[m707]: export/f101/readable/application/pages/p00007.yaml#L1448
[m708]: export/f101/readable/application/pages/p00007.yaml#L1480
[m709]: export/f101/readable/application/pages/p00007.yaml#L1512
[m710]: export/f101/readable/application/pages/p00007.yaml#L1544
[m711]: export/f101/readable/application/pages/p00007.yaml#L1576
[m712]: export/f101/readable/application/pages/p00007.yaml#L1608
[m713]: export/f101/readable/application/pages/p00007.yaml#L1650
[m714]: export/f101/readable/application/pages/p00007.yaml#L1748
[m715]: export/f101/readable/application/pages/p00007.yaml#L1780
[m716]: export/f101/readable/application/pages/p00007.yaml#L1817
[m717]: export/f101/readable/application/pages/p00007.yaml#L1849
[m718]: export/f101/readable/application/pages/p00007.yaml#L1881
[m719]: export/f101/readable/application/pages/p00007.yaml#L1923
[m720]: export/f101/readable/application/pages/p00007.yaml#L1953
[m721]: export/f101/readable/application/pages/p00007.yaml#L1983
[m722]: export/f101/readable/application/pages/p00007.yaml#L2047
[m723]: export/f101/readable/application/pages/p00007.yaml#L2107
[m724]: export/f101/readable/application/pages/p00007.yaml#L2173
[m725]: export/f101/readable/application/pages/p00007.yaml#L2231
[m726]: export/f101/readable/application/pages/p00007.yaml#L2289
[m727]: export/f101/readable/application/pages/p00007.yaml#L2346
[m728]: export/f101/readable/application/pages/p00007.yaml#L2410
[m729]: export/f101/readable/application/pages/p00007.yaml#L2476
[m730]: export/f101/readable/application/pages/p00007.yaml#L2533
[m731]: export/f101/readable/application/pages/p00007.yaml#L2592
[m732]: export/f101/readable/application/pages/p00007.yaml#L2651
[m733]: frontend/src/app/pages/data/task-actions.ts
[m734]: export/f101/readable/application/pages/p00007.yaml#L2714
[m735]: export/f101/readable/application/pages/p00007.yaml#L2755
[m736]: export/f101/readable/application/pages/p00007.yaml#L2794
[m737]: export/f101/readable/application/pages/p00007.yaml#L2833
[m738]: export/f101/readable/application/pages/p00007.yaml#L2872
[m739]: export/f101/readable/application/pages/p00007.yaml#L2911
[m740]: export/f101/readable/application/pages/p00007.yaml#L2950
[m741]: export/f101/readable/application/pages/p00007.yaml#L2989
[m742]: export/f101/readable/application/pages/p00007.yaml#L3028
[m743]: export/f101/readable/application/pages/p00007.yaml#L3067
[m744]: export/f101/readable/application/pages/p00007.yaml#L3108
[m745]: export/f101/readable/application/pages/p00007.yaml#L3148
[m746]: export/f101/readable/application/pages/p00007.yaml#L3176
[m747]: export/f101/readable/application/pages/p00007.yaml#L3204
[m748]: export/f101/readable/application/pages/p00007.yaml#L3232
[m749]: export/f101/readable/application/pages/p00007.yaml#L3260
[m750]: export/f101/readable/application/pages/p00007.yaml#L3288
[m751]: export/f101/readable/application/pages/p00007.yaml#L3316
[m752]: export/f101/readable/application/pages/p00007.yaml#L3344
[m753]: export/f101/readable/application/pages/p00007.yaml#L3374
[m754]: export/f101/readable/application/pages/p00007.yaml#L3402
[m755]: export/f101/readable/application/pages/p00007.yaml#L3429
[m756]: export/f101/readable/application/pages/p00007.yaml#L3455
[m757]: export/f101/readable/application/pages/p00007.yaml#L3491
[m758]: export/f101/readable/application/pages/p00007.yaml#L3531
[m759]: export/f101/readable/application/pages/p00007.yaml#L4047
[m760]: export/f101/readable/application/pages/p00007.yaml#L4068
[m761]: export/f101/readable/application/pages/p00007.yaml#L4090
[m762]: backend/src/main/java/com/tcs/hr/exception/GlobalExceptionHandler.java
[m763]: export/f101/readable/application/pages/p00007.yaml#L4113
[m764]: export/f101/readable/application/pages/p00007.yaml#L4139
[m765]: export/f101/readable/application/pages/p00007.yaml#L4165
[m766]: export/f101/readable/application/pages/p00007.yaml#L4191
[m767]: export/f101/readable/application/pages/p00007.yaml#L4218
[m768]: export/f101/readable/application/pages/p00007.yaml#L4245
[m769]: export/f101/readable/application/pages/p00007.yaml#L4272
[m770]: export/f101/readable/application/pages/p00007.yaml#L4299
[m771]: export/f101/readable/application/pages/p00007.yaml#L4326
[m772]: export/f101/readable/application/pages/p00007.yaml#L4353
[m773]: export/f101/readable/application/pages/p00007.yaml#L4380
[m774]: export/f101/readable/application/pages/p00007.yaml#L4406
[m775]: export/f101/readable/application/pages/p00007.yaml#L4433
[m776]: export/f101/readable/application/pages/p00007.yaml#L4461
[m777]: export/f101/readable/application/pages/p00007.yaml#L4482
[m778]: export/f101/readable/application/pages/p00007.yaml#L4508
[m779]: export/f101/readable/application/pages/p00007.yaml#L3571
[m780]: export/f101/readable/application/pages/p00007.yaml#L3587
[m781]: export/f101/readable/application/pages/p00007.yaml#L3602
[m782]: export/f101/readable/application/pages/p00007.yaml#L3618
[m783]: export/f101/readable/application/pages/p00007.yaml#L3633
[m784]: export/f101/readable/application/pages/p00007.yaml#L3649
[m785]: export/f101/readable/application/pages/p00007.yaml#L3664
[m786]: export/f101/readable/application/pages/p00007.yaml#L3680
[m787]: export/f101/readable/application/pages/p00007.yaml#L3695
[m788]: export/f101/readable/application/pages/p00007.yaml#L3711
[m789]: export/f101/readable/application/pages/p00007.yaml#L3726
[m790]: export/f101/readable/application/pages/p00007.yaml#L3742
[m791]: export/f101/readable/application/pages/p00007.yaml#L3757
[m792]: export/f101/readable/application/pages/p00007.yaml#L3773
[m793]: export/f101/readable/application/pages/p00007.yaml#L3788
[m794]: export/f101/readable/application/pages/p00007.yaml#L3804
[m795]: export/f101/readable/application/pages/p00007.yaml#L3819
[m796]: export/f101/readable/application/pages/p00007.yaml#L3835
[m797]: export/f101/readable/application/pages/p00007.yaml#L3850
[m798]: export/f101/readable/application/pages/p00007.yaml#L3867
[m799]: export/f101/readable/application/pages/p00007.yaml#L3882
[m800]: export/f101/readable/application/pages/p00007.yaml#L3899
[m801]: export/f101/readable/application/pages/p00007.yaml#L3914
[m802]: export/f101/readable/application/pages/p00007.yaml#L3934
[m803]: export/f101/readable/application/pages/p00007.yaml#L3957
[m804]: export/f101/readable/application/pages/p00007.yaml#L3972
[m805]: export/f101/readable/application/pages/p00007.yaml#L3988
[m806]: export/f101/readable/application/pages/p00007.yaml#L4004
[m807]: export/f101/readable/application/pages/p00007.yaml#L4019
[m808]: export/f101/readable/application/pages/p00007.yaml#L4035
[m809]: export/f101/readable/application/pages/p00007.yaml#L2021
[m810]: export/f101/readable/application/pages/p00007.yaml#L2083
[m811]: export/f101/readable/application/pages/p00007.yaml#L2384
[m812]: export/f101/readable/application/pages/p00007.yaml#L2448
[m813]: backend/src/main/java/com/tcs/hr/controller/JobController.java
[m814]: frontend/src/app/pages/jobs.ts
[m815]: export/f101/readable/application/pages/p00008.yaml#L3
[m816]: export/f101/readable/application/pages/p00008.yaml#L41
[m817]: backend/src/main/java/com/tcs/hr/dto/JobDtos.java
[m818]: backend/src/main/java/com/tcs/hr/service/JobService.java
[m819]: export/f101/readable/application/pages/p00008.yaml#L81
[m820]: export/f101/readable/application/pages/p00008.yaml#L182
[m821]: export/f101/readable/application/pages/p00008.yaml#L189
[m822]: export/f101/readable/application/pages/p00008.yaml#L236
[m823]: export/f101/readable/application/pages/p00008.yaml#L291
[m824]: export/f101/readable/application/pages/p00008.yaml#L346
[m825]: export/f101/readable/application/pages/p00008.yaml#L380
[m826]: export/f101/readable/application/pages/p00008.yaml#L430
[m827]: export/f101/readable/application/pages/p00008.yaml#L485
[m828]: export/f101/readable/application/pages/p00008.yaml#L578
[m829]: backend/src/main/java/com/tcs/hr/domain/Job.java
[m830]: backend/src/main/java/com/tcs/hr/repository/JobRepository.java
[m831]: backend/src/main/java/com/tcs/hr/domain/JobDetailsView.java
[m832]: backend/src/main/java/com/tcs/hr/repository/JobDetailsViewRepository.java
[m833]: export/f101/readable/application/pages/p00008.yaml#L621
[m834]: export/f101/readable/application/pages/p00008.yaml#L710
[m835]: export/f101/readable/application/pages/p00008.yaml#L717
[m836]: export/f101/readable/application/pages/p00008.yaml#L772
[m837]: export/f101/readable/application/pages/p00008.yaml#L827
[m838]: export/f101/readable/application/pages/p00008.yaml#L874
[m839]: export/f101/readable/application/pages/p00008.yaml#L921
[m840]: export/f101/readable/application/pages/p00008.yaml#L971
[m841]: export/f101/readable/application/pages/p00008.yaml#L1021
[m842]: export/f101/readable/application/pages/p00008.yaml#L1109
[m843]: export/f101/readable/application/pages/p00008.yaml#L1211
[m844]: export/f101/readable/application/pages/p00008.yaml#L1218
[m845]: export/f101/readable/application/pages/p00008.yaml#L1265
[m846]: export/f101/readable/application/pages/p00008.yaml#L1320
[m847]: export/f101/readable/application/pages/p00008.yaml#L1375
[m848]: export/f101/readable/application/pages/p00008.yaml#L1430
[m849]: export/f101/readable/application/pages/p00008.yaml#L1464
[m850]: export/f101/readable/application/pages/p00008.yaml#L1519
[m851]: backend/src/main/java/com/tcs/hr/controller/ChartsController.java
[m852]: frontend/src/app/pages/charts.ts
[m853]: export/f101/readable/application/pages/p00009.yaml#L3
[m854]: export/f101/readable/application/pages/p00009.yaml#L41
[m855]: export/f101/readable/application/pages/p00009.yaml#L84
[m856]: export/f101/readable/application/pages/p00009.yaml#L161
[m857]: export/f101/readable/application/pages/p00009.yaml#L195
[m858]: export/f101/readable/application/pages/p00009.yaml#L274
[m859]: export/f101/readable/application/pages/p00009.yaml#L312
[m860]: export/f101/readable/application/pages/p00009.yaml#L337
[m861]: export/f101/readable/application/pages/p00009.yaml#L359
[m862]: export/f101/readable/application/pages/p00009.yaml#L438
[m863]: export/f101/readable/application/pages/p00009.yaml#L479
[m864]: export/f101/readable/application/pages/p00009.yaml#L518
[m865]: export/f101/readable/application/pages/p00009.yaml#L539
[m866]: export/f101/readable/application/pages/p00009.yaml#L561
[m867]: export/f101/readable/application/pages/p00009.yaml#L638
[m868]: export/f101/readable/application/pages/p00009.yaml#L668
[m869]: export/f101/readable/application/pages/p00009.yaml#L693
[m870]: backend/src/main/java/com/tcs/hr/service/DrillDownService.java
[m871]: backend/src/main/java/com/tcs/hr/dto/DrillDownEmployee.java
[m872]: frontend/src/app/pages/drill-down.ts
[m873]: export/f101/readable/application/pages/p00010.yaml#L3
[m874]: export/f101/readable/application/pages/p00010.yaml#L44
[m875]: export/f101/readable/application/pages/p00010.yaml#L124
[m876]: export/f101/readable/application/pages/p00010.yaml#L131
[m877]: export/f101/readable/application/pages/p00010.yaml#L149
[m878]: export/f101/readable/application/pages/p00010.yaml#L190
[m879]: export/f101/readable/application/pages/p00010.yaml#L231
[m880]: export/f101/readable/application/pages/p00010.yaml#L272
[m881]: export/f101/readable/application/pages/p00010.yaml#L290
[m882]: export/f101/readable/application/pages/p00010.yaml#L335
[m883]: export/f101/readable/application/pages/p00010.yaml#L376
[m884]: export/f101/readable/application/pages/p00010.yaml#L394
[m885]: export/f101/readable/application/pages/p00010.yaml#L412
[m886]: export/f101/readable/application/pages/p00010.yaml#L430
[m887]: export/f101/readable/application/pages/p00010.yaml#L472
[m888]: export/f101/readable/application/pages/p00010.yaml#L502
[m889]: export/f101/readable/application/pages/p00010.yaml#L342
[m890]: export/f101/readable/application/pages/p00010.yaml#L437
[m891]: backend/src/main/java/com/tcs/hr/controller/LocationController.java
[m892]: backend/src/main/java/com/tcs/hr/service/LocationService.java
[m893]: backend/src/main/java/com/tcs/hr/domain/Location.java
[m894]: backend/src/main/java/com/tcs/hr/repository/LocationRepository.java
[m895]: backend/src/main/java/com/tcs/hr/dto/LocationDtos.java
[m896]: frontend/src/app/pages/locations.ts
[m897]: export/f101/readable/application/pages/p00011.yaml#L3
[m898]: export/f101/readable/application/pages/p00011.yaml#L41
[m899]: export/f101/readable/application/pages/p00011.yaml#L84
[m900]: export/f101/readable/application/pages/p00011.yaml#L169
[m901]: export/f101/readable/application/pages/p00011.yaml#L215
[m902]: export/f101/readable/application/pages/p00011.yaml#L266
[m903]: export/f101/readable/application/pages/p00011.yaml#L313
[m904]: export/f101/readable/application/pages/p00011.yaml#L360
[m905]: export/f101/readable/application/pages/p00011.yaml#L407
[m906]: export/f101/readable/application/pages/p00011.yaml#L454
[m907]: export/f101/readable/application/pages/p00011.yaml#L477
[m908]: export/f101/readable/application/pages/p00011.yaml#L516
[m909]: export/f101/readable/application/pages/p00011.yaml#L555
[m910]: export/f101/readable/application/pages/p00011.yaml#L594
[m911]: export/f101/readable/application/pages/p00011.yaml#L633
[m912]: export/f101/readable/application/pages/p00011.yaml#L655
[m913]: export/f101/readable/application/pages/p00011.yaml#L699
[m914]: export/f101/readable/application/pages/p00011.yaml#L280
[m915]: export/f101/readable/application/pages/p00011.yaml#L327
[m916]: export/f101/readable/application/pages/p00011.yaml#L374
[m917]: export/f101/readable/application/pages/p00011.yaml#L421
[m918]: frontend/src/app/pages/department-form.ts
[m919]: export/f101/readable/application/pages/p00013.yaml#L3
[m920]: export/f101/readable/application/pages/p00013.yaml#L44
[m921]: export/f101/readable/application/pages/p00013.yaml#L93
[m922]: export/f101/readable/application/pages/p00013.yaml#L132
[m923]: export/f101/readable/application/pages/p00013.yaml#L184
[m924]: export/f101/readable/application/pages/p00013.yaml#L244
[m925]: export/f101/readable/application/pages/p00013.yaml#L308
[m926]: export/f101/readable/application/pages/p00013.yaml#L373
[m927]: export/f101/readable/application/pages/p00013.yaml#L399
[m928]: export/f101/readable/application/pages/p00013.yaml#L440
[m929]: export/f101/readable/application/pages/p00013.yaml#L476
[m930]: export/f101/readable/application/pages/p00013.yaml#L541
[m931]: export/f101/readable/application/pages/p00013.yaml#L554
[m932]: export/f101/readable/application/pages/p00013.yaml#L576
[m933]: export/f101/readable/application/pages/p00013.yaml#L513
[m934]: export/f101/readable/application/pages/p00013.yaml#L529
[m935]: export/f101/readable/application/pages/p00013.yaml#L283
[m936]: export/f101/readable/application/pages/p00013.yaml#L347
[m937]: export/f101/readable/application/pages/p00013.yaml#L438
[m938]: export/f101/readable/application/pages/p00013.yaml#L474
[m939]: export/f101/readable/application/pages/p00013.yaml#L510
[m940]: frontend/src/app/pages/location-form.ts
[m941]: export/f101/readable/application/pages/p00014.yaml#L3
[m942]: export/f101/readable/application/pages/p00014.yaml#L44
[m943]: export/f101/readable/application/pages/p00014.yaml#L93
[m944]: export/f101/readable/application/pages/p00014.yaml#L132
[m945]: export/f101/readable/application/pages/p00014.yaml#L184
[m946]: export/f101/readable/application/pages/p00014.yaml#L244
[m947]: export/f101/readable/application/pages/p00014.yaml#L304
[m948]: export/f101/readable/application/pages/p00014.yaml#L364
[m949]: export/f101/readable/application/pages/p00014.yaml#L424
[m950]: export/f101/readable/application/pages/p00014.yaml#L488
[m951]: export/f101/readable/application/pages/p00014.yaml#L545
[m952]: export/f101/readable/application/pages/p00014.yaml#L603
[m953]: export/f101/readable/application/pages/p00014.yaml#L629
[m954]: export/f101/readable/application/pages/p00014.yaml#L670
[m955]: export/f101/readable/application/pages/p00014.yaml#L706
[m956]: export/f101/readable/application/pages/p00014.yaml#L771
[m957]: export/f101/readable/application/pages/p00014.yaml#L784
[m958]: export/f101/readable/application/pages/p00014.yaml#L806
[m959]: export/f101/readable/application/pages/p00014.yaml#L743
[m960]: export/f101/readable/application/pages/p00014.yaml#L759
[m961]: export/f101/readable/application/pages/p00014.yaml#L463
[m962]: export/f101/readable/application/pages/p00014.yaml#L668
[m963]: export/f101/readable/application/pages/p00014.yaml#L704
[m964]: export/f101/readable/application/pages/p00014.yaml#L740
[m965]: backend/src/main/java/com/tcs/hr/controller/RequestController.java
[m966]: backend/src/main/java/com/tcs/hr/service/RequestService.java
[m967]: backend/src/main/java/com/tcs/hr/domain/Request.java
[m968]: backend/src/main/java/com/tcs/hr/repository/RequestRepository.java
[m969]: backend/src/main/java/com/tcs/hr/dto/RequestDto.java
[m970]: frontend/src/app/pages/requests.ts
[m971]: export/f101/readable/application/pages/p00015.yaml#L3
[m972]: export/f101/readable/application/pages/p00015.yaml#L41
[m973]: export/f101/readable/application/pages/p00015.yaml#L154
[m974]: export/f101/readable/application/pages/p00015.yaml#L161
[m975]: export/f101/readable/application/pages/p00015.yaml#L202
[m976]: export/f101/readable/application/pages/p00015.yaml#L244
[m977]: export/f101/readable/application/pages/p00015.yaml#L289
[m978]: export/f101/readable/application/pages/p00015.yaml#L330
[m979]: export/f101/readable/application/pages/p00015.yaml#L375
[m980]: export/f101/readable/application/pages/p00015.yaml#L420
[m981]: export/f101/readable/application/pages/p00015.yaml#L461
[m982]: export/f101/readable/application/pages/p00015.yaml#L545
[m983]: export/f101/readable/application/pages/p00015.yaml#L589
[m984]: export/f101/readable/application/pages/p00015.yaml#L624
[m985]: export/f101/readable/application/pages/p00015.yaml#L640
[m986]: export/f101/readable/application/pages/p00015.yaml#L168
[m987]: export/f101/readable/application/pages/p00015.yaml#L621
[m988]: backend/src/main/java/com/tcs/hr/dto/RequestInput.java
[m989]: export/f101/readable/application/pages/p00016.yaml#L3
[m990]: export/f101/readable/application/pages/p00016.yaml#L44
[m991]: export/f101/readable/application/pages/p00016.yaml#L93
[m992]: export/f101/readable/application/pages/p00016.yaml#L132
[m993]: export/f101/readable/application/pages/p00016.yaml#L184
[m994]: export/f101/readable/application/pages/p00016.yaml#L248
[m995]: export/f101/readable/application/pages/p00016.yaml#L310
[m996]: export/f101/readable/application/pages/p00016.yaml#L372
[m997]: export/f101/readable/application/pages/p00016.yaml#L436
[m998]: export/f101/readable/application/pages/p00016.yaml#L492
[m999]: export/f101/readable/application/pages/p00016.yaml#L545
[m1000]: export/f101/readable/application/pages/p00016.yaml#L599
[m1001]: export/f101/readable/application/pages/p00016.yaml#L636
[m1002]: export/f101/readable/application/pages/p00016.yaml#L673
[m1003]: export/f101/readable/application/pages/p00016.yaml#L699
[m1004]: export/f101/readable/application/pages/p00016.yaml#L741
[m1005]: export/f101/readable/application/pages/p00016.yaml#L778
[m1006]: export/f101/readable/application/pages/p00016.yaml#L844
[m1007]: export/f101/readable/application/pages/p00016.yaml#L857
[m1008]: export/f101/readable/application/pages/p00016.yaml#L879
[m1009]: export/f101/readable/application/pages/p00016.yaml#L897
[m1010]: export/f101/readable/application/pages/p00016.yaml#L922
[m1011]: export/f101/readable/application/pages/p00016.yaml#L948
[m1012]: export/f101/readable/application/pages/p00016.yaml#L816
[m1013]: export/f101/readable/application/pages/p00016.yaml#L832
[m1014]: export/f101/readable/application/pages/p00016.yaml#L223
[m1015]: export/f101/readable/application/pages/p00016.yaml#L410
[m1016]: export/f101/readable/application/pages/p00016.yaml#L634
[m1017]: export/f101/readable/application/pages/p00016.yaml#L671
[m1018]: export/f101/readable/application/pages/p00016.yaml#L739
[m1019]: export/f101/readable/application/pages/p00016.yaml#L776
[m1020]: export/f101/readable/application/pages/p00016.yaml#L813
[m1021]: backend/src/main/java/com/tcs/hr/controller/CalendarController.java
[m1022]: backend/src/main/java/com/tcs/hr/service/CalendarService.java
[m1023]: backend/src/main/java/com/tcs/hr/dto/CalendarEvent.java
[m1024]: frontend/src/app/pages/calendar.ts
[m1025]: export/f101/readable/application/pages/p00017.yaml#L3
[m1026]: export/f101/readable/application/pages/p00017.yaml#L41
[m1027]: export/f101/readable/application/pages/p00017.yaml#L84
[m1028]: backend/src/main/java/com/tcs/hr/workflow/WorkflowConsoleService.java
[m1029]: backend/src/main/java/com/tcs/hr/repository/WorkflowInstanceRepository.java
[m1030]: backend/src/main/java/com/tcs/hr/dto/WorkflowDtos.java
[m1031]: export/f101/readable/application/pages/p00018.yaml#L3
[m1032]: export/f101/readable/application/pages/p00018.yaml#L40
[m1033]: export/f101/readable/application/pages/p00018.yaml#L83
[m1034]: export/f101/readable/application/pages/p00018.yaml#L126
[m1035]: export/f101/readable/application/pages/p00018.yaml#L145
[m1036]: export/f101/readable/application/pages/p00018.yaml#L190
[m1037]: export/f101/readable/application/pages/p00018.yaml#L235
[m1038]: export/f101/readable/application/pages/p00018.yaml#L280
[m1039]: export/f101/readable/application/pages/p00018.yaml#L325
[m1040]: export/f101/readable/application/pages/p00018.yaml#L369
[m1041]: export/f101/readable/application/pages/p00018.yaml#L388
[m1042]: export/f101/readable/application/pages/p00018.yaml#L428
[m1043]: export/f101/readable/application/pages/p00018.yaml#L468
[m1044]: export/f101/readable/application/pages/p00018.yaml#L508
[m1045]: export/f101/readable/application/pages/p00018.yaml#L548
[m1046]: export/f101/readable/application/pages/p00018.yaml#L586
[m1047]: export/f101/readable/application/pages/p00018.yaml#L696
[m1048]: export/f101/readable/application/pages/p00018.yaml#L713
[m1049]: export/f101/readable/application/pages/p00018.yaml#L730
[m1050]: export/f101/readable/application/pages/p00018.yaml#L747
[m1051]: export/f101/readable/application/pages/p00018.yaml#L764
[m1052]: export/f101/readable/application/pages/p00018.yaml#L781
[m1053]: export/f101/readable/application/pages/p00018.yaml#L798
[m1054]: export/f101/readable/application/pages/p00018.yaml#L818
[m1055]: export/f101/readable/application/pages/p00018.yaml#L835
[m1056]: export/f101/readable/application/pages/p00018.yaml#L852
[m1057]: export/f101/readable/application/pages/p00018.yaml#L872
[m1058]: export/f101/readable/application/pages/p00018.yaml#L889
[m1059]: export/f101/readable/application/pages/p00018.yaml#L907
[m1060]: export/f101/readable/application/pages/p00018.yaml#L925
[m1061]: export/f101/readable/application/pages/p00018.yaml#L955
[m1062]: export/f101/readable/application/pages/p00018.yaml#L1021
[m1063]: export/f101/readable/application/pages/p00018.yaml#L1037
[m1064]: export/f101/readable/application/pages/p00018.yaml#L1052
[m1065]: export/f101/readable/application/pages/p00018.yaml#L159
[m1066]: export/f101/readable/application/pages/p00018.yaml#L205
[m1067]: export/f101/readable/application/pages/p00018.yaml#L249
[m1068]: export/f101/readable/application/pages/p00018.yaml#L294
[m1069]: export/f101/readable/application/pages/p00018.yaml#L344
[m1070]: export/f101/readable/application/pages/p00018.yaml#L442
[m1071]: export/f101/readable/application/pages/p00018.yaml#L566
[m1072]: export/f101/readable/application/pages/p00018.yaml#L994
[m1073]: backend/src/main/java/com/tcs/hr/repository/WorkflowActivityRepository.java
[m1074]: backend/src/main/java/com/tcs/hr/domain/WorkflowAudit.java
[m1075]: backend/src/main/java/com/tcs/hr/repository/WorkflowAuditRepository.java
[m1076]: backend/src/main/java/com/tcs/hr/domain/WorkflowVariable.java
[m1077]: backend/src/main/java/com/tcs/hr/repository/WorkflowVariableRepository.java
[m1078]: frontend/src/app/pages/workflow-form.ts
[m1079]: export/f101/readable/application/pages/p00019.yaml#L3
[m1080]: export/f101/readable/application/pages/p00019.yaml#L43
[m1081]: export/f101/readable/application/pages/p00019.yaml#L125
[m1082]: export/f101/readable/application/pages/p00019.yaml#L139
[m1083]: export/f101/readable/application/pages/p00019.yaml#L153
[m1084]: export/f101/readable/application/pages/p00019.yaml#L167
[m1085]: export/f101/readable/application/pages/p00019.yaml#L181
[m1086]: export/f101/readable/application/pages/p00019.yaml#L195
[m1087]: export/f101/readable/application/pages/p00019.yaml#L209
[m1088]: export/f101/readable/application/pages/p00019.yaml#L330
[m1089]: export/f101/readable/application/pages/p00019.yaml#L347
[m1090]: export/f101/readable/application/pages/p00019.yaml#L364
[m1091]: export/f101/readable/application/pages/p00019.yaml#L381
[m1092]: export/f101/readable/application/pages/p00019.yaml#L398
[m1093]: export/f101/readable/application/pages/p00019.yaml#L415
[m1094]: export/f101/readable/application/pages/p00019.yaml#L435
[m1095]: export/f101/readable/application/pages/p00019.yaml#L452
[m1096]: export/f101/readable/application/pages/p00019.yaml#L472
[m1097]: export/f101/readable/application/pages/p00019.yaml#L492
[m1098]: export/f101/readable/application/pages/p00019.yaml#L509
[m1099]: export/f101/readable/application/pages/p00019.yaml#L527
[m1100]: export/f101/readable/application/pages/p00019.yaml#L540
[m1101]: export/f101/readable/application/pages/p00019.yaml#L615
[m1102]: export/f101/readable/application/pages/p00019.yaml#L632
[m1103]: export/f101/readable/application/pages/p00019.yaml#L652
[m1104]: export/f101/readable/application/pages/p00019.yaml#L669
[m1105]: export/f101/readable/application/pages/p00019.yaml#L686
[m1106]: export/f101/readable/application/pages/p00019.yaml#L766
[m1107]: export/f101/readable/application/pages/p00019.yaml#L783
[m1108]: export/f101/readable/application/pages/p00019.yaml#L800
[m1109]: export/f101/readable/application/pages/p00019.yaml#L818
[m1110]: export/f101/readable/application/pages/p00019.yaml#L847
[m1111]: export/f101/readable/application/pages/p00019.yaml#L887
[m1112]: export/f101/readable/application/pages/p00019.yaml#L965
[m1113]: export/f101/readable/application/pages/p00019.yaml#L982
[m1114]: export/f101/readable/application/pages/p00019.yaml#L999
[m1115]: export/f101/readable/application/pages/p00019.yaml#L1074
[m1116]: export/f101/readable/application/pages/p00019.yaml#L1091
[m1117]: export/f101/readable/application/pages/p00019.yaml#L1111
[m1118]: export/f101/readable/application/pages/p00019.yaml#L1128
[m1119]: export/f101/readable/application/pages/p00019.yaml#L1145
[m1120]: export/f101/readable/application/pages/p00019.yaml#L1187
[m1121]: export/f101/readable/application/pages/p00019.yaml#L1229
[m1122]: export/f101/readable/application/pages/p00019.yaml#L1259
[m1123]: export/f101/readable/application/pages/p00019.yaml#L1289
[m1124]: export/f101/readable/application/pages/p00019.yaml#L1319
[m1125]: export/f101/readable/application/pages/p00019.yaml#L1368
[m1126]: export/f101/readable/application/pages/p00019.yaml#L1398
[m1127]: export/f101/readable/application/pages/p00019.yaml#L1457
[m1128]: export/f101/readable/application/pages/p00019.yaml#L1483
[m1129]: export/f101/readable/application/pages/p00019.yaml#L1509
[m1130]: export/f101/readable/application/pages/p00019.yaml#L1537
[m1131]: export/f101/readable/application/pages/p00019.yaml#L1563
[m1132]: export/f101/readable/application/pages/p00019.yaml#L1601
[m1133]: export/f101/readable/application/pages/p00019.yaml#L1639
[m1134]: export/f101/readable/application/pages/p00019.yaml#L1677
[m1135]: export/f101/readable/application/pages/p00019.yaml#L2081
[m1136]: export/f101/readable/application/pages/p00019.yaml#L2114
[m1137]: export/f101/readable/application/pages/p00019.yaml#L2140
[m1138]: export/f101/readable/application/pages/p00019.yaml#L2166
[m1139]: export/f101/readable/application/pages/p00019.yaml#L2192
[m1140]: export/f101/readable/application/pages/p00019.yaml#L2218
[m1141]: export/f101/readable/application/pages/p00019.yaml#L1716
[m1142]: export/f101/readable/application/pages/p00019.yaml#L1732
[m1143]: export/f101/readable/application/pages/p00019.yaml#L1747
[m1144]: export/f101/readable/application/pages/p00019.yaml#L1770
[m1145]: export/f101/readable/application/pages/p00019.yaml#L1785
[m1146]: export/f101/readable/application/pages/p00019.yaml#L1801
[m1147]: export/f101/readable/application/pages/p00019.yaml#L1816
[m1148]: export/f101/readable/application/pages/p00019.yaml#L1833
[m1149]: export/f101/readable/application/pages/p00019.yaml#L1848
[m1150]: export/f101/readable/application/pages/p00019.yaml#L1863
[m1151]: export/f101/readable/application/pages/p00019.yaml#L1886
[m1152]: export/f101/readable/application/pages/p00019.yaml#L1909
[m1153]: export/f101/readable/application/pages/p00019.yaml#L1933
[m1154]: export/f101/readable/application/pages/p00019.yaml#L1949
[m1155]: export/f101/readable/application/pages/p00019.yaml#L1965
[m1156]: export/f101/readable/application/pages/p00019.yaml#L1987
[m1157]: export/f101/readable/application/pages/p00019.yaml#L2002
[m1158]: export/f101/readable/application/pages/p00019.yaml#L2018
[m1159]: export/f101/readable/application/pages/p00019.yaml#L2029
[m1160]: export/f101/readable/application/pages/p00019.yaml#L2050
[m1161]: export/f101/readable/application/pages/p00019.yaml#L2065
[m1162]: export/f101/readable/application/pages/p00021.yaml#L3
[m1163]: export/f101/readable/application/pages/p00021.yaml#L40
[m1164]: export/f101/readable/application/pages/p00021.yaml#L83
[m1165]: export/f101/readable/application/pages/p00021.yaml#L127
[m1166]: export/f101/readable/application/pages/p00021.yaml#L146
[m1167]: export/f101/readable/application/pages/p00021.yaml#L189
[m1168]: export/f101/readable/application/pages/p00021.yaml#L234
[m1169]: export/f101/readable/application/pages/p00021.yaml#L279
[m1170]: export/f101/readable/application/pages/p00021.yaml#L324
[m1171]: export/f101/readable/application/pages/p00021.yaml#L369
[m1172]: export/f101/readable/application/pages/p00021.yaml#L414
[m1173]: export/f101/readable/application/pages/p00021.yaml#L459
[m1174]: export/f101/readable/application/pages/p00021.yaml#L504
[m1175]: export/f101/readable/application/pages/p00021.yaml#L548
[m1176]: export/f101/readable/application/pages/p00021.yaml#L567
[m1177]: export/f101/readable/application/pages/p00021.yaml#L605
[m1178]: export/f101/readable/application/pages/p00021.yaml#L645
[m1179]: export/f101/readable/application/pages/p00021.yaml#L685
[m1180]: export/f101/readable/application/pages/p00021.yaml#L725
[m1181]: export/f101/readable/application/pages/p00021.yaml#L765
[m1182]: export/f101/readable/application/pages/p00021.yaml#L805
[m1183]: export/f101/readable/application/pages/p00021.yaml#L845
[m1184]: export/f101/readable/application/pages/p00021.yaml#L885
[m1185]: export/f101/readable/application/pages/p00021.yaml#L923
[m1186]: export/f101/readable/application/pages/p00021.yaml#L1046
[m1187]: export/f101/readable/application/pages/p00021.yaml#L1058
[m1188]: export/f101/readable/application/pages/p00021.yaml#L1086
[m1189]: export/f101/readable/application/pages/p00021.yaml#L1114
[m1190]: export/f101/readable/application/pages/p00021.yaml#L1143
[m1191]: export/f101/readable/application/pages/p00021.yaml#L1173
[m1192]: export/f101/readable/application/pages/p00021.yaml#L1238
[m1193]: export/f101/readable/application/pages/p00021.yaml#L1293
[m1194]: export/f101/readable/application/pages/p00021.yaml#L1309
[m1195]: export/f101/readable/application/pages/p00021.yaml#L1326
[m1196]: export/f101/readable/application/pages/p00021.yaml#L1343
[m1197]: export/f101/readable/application/pages/p00021.yaml#L1366
[m1198]: export/f101/readable/application/pages/p00021.yaml#L1388
[m1199]: export/f101/readable/application/pages/p00021.yaml#L1405
[m1200]: export/f101/readable/application/pages/p00021.yaml#L1420
[m1201]: export/f101/readable/application/pages/p00021.yaml#L1435
[m1202]: export/f101/readable/application/pages/p00021.yaml#L1452
[m1203]: export/f101/readable/application/pages/p00021.yaml#L1475
[m1204]: export/f101/readable/application/pages/p00021.yaml#L1497
[m1205]: export/f101/readable/application/pages/p00021.yaml#L1514
[m1206]: export/f101/readable/application/pages/p00021.yaml#L1529
[m1207]: export/f101/readable/application/pages/p00021.yaml#L1544
[m1208]: export/f101/readable/application/pages/p00021.yaml#L1561
[m1209]: export/f101/readable/application/pages/p00021.yaml#L1584
[m1210]: export/f101/readable/application/pages/p00021.yaml#L1606
[m1211]: export/f101/readable/application/pages/p00021.yaml#L1623
[m1212]: export/f101/readable/application/pages/p00021.yaml#L1638
[m1213]: export/f101/readable/application/pages/p00021.yaml#L1653
[m1214]: export/f101/readable/application/pages/p00021.yaml#L1669
[m1215]: export/f101/readable/application/pages/p00021.yaml#L1684
[m1216]: export/f101/readable/application/pages/p00021.yaml#L1699
[m1217]: export/f101/readable/application/pages/p00021.yaml#L1716
[m1218]: export/f101/readable/application/pages/p00021.yaml#L1731
[m1219]: export/f101/readable/application/pages/p00021.yaml#L165
[m1220]: export/f101/readable/application/pages/p00021.yaml#L204
[m1221]: export/f101/readable/application/pages/p00021.yaml#L248
[m1222]: export/f101/readable/application/pages/p00021.yaml#L294
[m1223]: export/f101/readable/application/pages/p00021.yaml#L339
[m1224]: export/f101/readable/application/pages/p00021.yaml#L383
[m1225]: export/f101/readable/application/pages/p00021.yaml#L428
[m1226]: export/f101/readable/application/pages/p00021.yaml#L473
[m1227]: export/f101/readable/application/pages/p00021.yaml#L523
[m1228]: export/f101/readable/application/pages/p00021.yaml#L585
[m1229]: export/f101/readable/application/pages/p00021.yaml#L619
[m1230]: export/f101/readable/application/pages/p00021.yaml#L699
[m1231]: export/f101/readable/application/pages/p00021.yaml#L739
[m1232]: export/f101/readable/application/pages/p00021.yaml#L903
[m1233]: export/f101/readable/application/pages/p00021.yaml#L1212
[m1234]: backend/src/main/java/com/tcs/hr/dto/EmployeeGridRow.java
[m1235]: frontend/src/app/pages/quick-edit.ts
[m1236]: export/f101/readable/application/pages/p00022.yaml#L3
[m1237]: export/f101/readable/application/pages/p00022.yaml#L41
[m1238]: export/f101/readable/application/pages/p00022.yaml#L84
[m1239]: export/f101/readable/application/pages/p00022.yaml#L184
[m1240]: export/f101/readable/application/pages/p00022.yaml#L191
[m1241]: export/f101/readable/application/pages/p00022.yaml#L200
[m1242]: export/f101/readable/application/pages/p00022.yaml#L214
[m1243]: export/f101/readable/application/pages/p00022.yaml#L261
[m1244]: export/f101/readable/application/pages/p00022.yaml#L316
[m1245]: export/f101/readable/application/pages/p00022.yaml#L371
[m1246]: export/f101/readable/application/pages/p00022.yaml#L426
[m1247]: export/f101/readable/application/pages/p00022.yaml#L481
[m1248]: export/f101/readable/application/pages/p00022.yaml#L536
[m1249]: export/f101/readable/application/pages/p00022.yaml#L592
[m1250]: export/f101/readable/application/pages/p00022.yaml#L642
[m1251]: export/f101/readable/application/pages/p00022.yaml#L689
[m1252]: export/f101/readable/application/pages/p00022.yaml#L744
[m1253]: backend/src/main/java/com/tcs/hr/dto/EmployeeBatchRequest.java
[m1254]: backend/src/main/java/com/tcs/hr/dto/EmployeeBatchResponse.java
[m1255]: export/f101/readable/application/pages/p00022.yaml#L839
[m1256]: export/f101/readable/application/pages/p00022.yaml#L559
[m1257]: export/f101/readable/application/pages/p00022.yaml#L712
[m1258]: export/f101/readable/application/pages/p00022.yaml#L767
[m1259]: frontend/src/app/pages/login.ts
[m1260]: export/f101/readable/application/pages/p09999.yaml#L3
[m1261]: export/f101/readable/application/pages/p09999.yaml#L41
[m1262]: export/f101/readable/application/pages/p09999.yaml#L83
[m1263]: export/f101/readable/application/pages/p09999.yaml#L144
[m1264]: export/f101/readable/application/pages/p09999.yaml#L198
[m1265]: export/f101/readable/application/pages/p09999.yaml#L252
[m1266]: backend/src/main/java/com/tcs/hr/service/AuthService.java
[m1267]: backend/src/main/java/com/tcs/hr/dto/LoginRequest.java
[m1268]: backend/src/main/java/com/tcs/hr/dto/LoginResponse.java
[m1269]: backend/src/main/java/com/tcs/hr/dto/UserInfo.java
[m1270]: export/f101/readable/application/pages/p09999.yaml#L281
[m1271]: export/f101/readable/application/pages/p09999.yaml#L303
[m1272]: export/f101/readable/application/pages/p09999.yaml#L320
[m1273]: export/f101/readable/application/pages/p09999.yaml#L337
[m1274]: export/f101/readable/application/pages/p09999.yaml#L353
[m1275]: export/f101/readable/application/pages/p09999.yaml#L375
[m1276]: export/f101/readable/application/pages/p09999.yaml#L393
[m1277]: export/f101/readable/application/pages/p09999.yaml#L410
[m1278]: export/f101/readable/application/pages/p09999.yaml#L429
[m1279]: export/f102/readable/application/f102.yaml#L3
[m1280]: export/f102/readable/application/f102.yaml#L117
[m1281]: export/f102/readable/application/f102.yaml#L126
[m1282]: export/f102/readable/application/f102.yaml#L135
[m1283]: export/f102/readable/application/f102.yaml#L144
[m1284]: export/f102/readable/application/f102.yaml#L159
[m1285]: export/f102/readable/application/f102.yaml#L175
[m1286]: export/f102/readable/application/f102.yaml#L184
[m1287]: export/f102/readable/application/f102.yaml#L193
[m1288]: export/f102/readable/application/f102.yaml#L205
[m1289]: export/f102/readable/application/f102.yaml#L218
[m1290]: export/f102/readable/application/f102.yaml#L227
[m1291]: export/f102/readable/application/f102.yaml#L239
[m1292]: export/f102/readable/application/f102.yaml#L252
[m1293]: export/f102/readable/application/f102.yaml#L265
[m1294]: export/f102/readable/application/shared_components/lovs.yaml#L2
[m1295]: export/f102/readable/application/shared_components/lovs.yaml#L27
[m1296]: export/f102/readable/application/shared_components/lovs.yaml#L55
[m1297]: export/f102/readable/application/shared_components/lovs.yaml#L75
[m1298]: export/f102/readable/application/shared_components/lovs.yaml#L100
[m1299]: export/f102/readable/application/shared_components/lovs.yaml#L120
[m1300]: export/f102/readable/application/shared_components/lovs.yaml#L140
[m1301]: export/f102/readable/application/shared_components/lovs.yaml#L162
[m1302]: export/f102/readable/application/shared_components/lovs.yaml#L184
[m1303]: export/f102/readable/application/shared_components/lovs.yaml#L196
[m1304]: export/f102/readable/application/shared_components/lovs.yaml#L203
[m1305]: export/f102/readable/application/shared_components/lovs.yaml#L210
[m1306]: export/f102/readable/application/shared_components/lovs.yaml#L217
[m1307]: export/f102/readable/application/shared_components/lovs.yaml#L224
[m1308]: export/f102/readable/application/shared_components/lovs.yaml#L231
[m1309]: export/f102/readable/application/shared_components/lovs.yaml#L243
[m1310]: export/f102/readable/application/shared_components/lovs.yaml#L250
[m1311]: export/f102/readable/application/shared_components/lovs.yaml#L257
[m1312]: export/f102/readable/application/shared_components/lovs.yaml#L264
[m1313]: export/f102/readable/application/shared_components/lovs.yaml#L271
[m1314]: export/f102/readable/application/shared_components/lovs.yaml#L278
[m1315]: export/f102/readable/application/shared_components/lovs.yaml#L285
[m1316]: export/f102/readable/application/shared_components/lovs.yaml#L307
[m1317]: export/f102/readable/application/shared_components/lovs.yaml#L329
[m1318]: export/f102/readable/application/shared_components/lovs.yaml#L341
[m1319]: export/f102/readable/application/shared_components/lovs.yaml#L348
[m1320]: export/f102/readable/application/shared_components/lovs.yaml#L355
[m1321]: export/f102/readable/application/shared_components/lovs.yaml#L362
[m1322]: export/f102/readable/application/shared_components/lovs.yaml#L369
[m1323]: export/f102/readable/application/shared_components/authorizations.yaml#L2
[m1324]: export/f102/readable/application/shared_components/authorizations.yaml#L20
[m1325]: export/f102/readable/application/shared_components/acl_roles.yaml#L2
[m1326]: export/f102/readable/application/shared_components/acl_roles.yaml#L13
[m1327]: export/f102/readable/application/shared_components/authentications.yaml#L2
[m1328]: export/f102/readable/application/shared_components/authentications.yaml#L22
[m1329]: export/f102/readable/application/shared_components/lists.yaml#L2
[m1330]: export/f102/readable/application/shared_components/lists.yaml#L14
[m1331]: export/f102/readable/application/shared_components/lists.yaml#L41
[m1332]: export/f102/readable/application/shared_components/lists.yaml#L69
[m1333]: export/f102/readable/application/shared_components/lists.yaml#L97
[m1334]: export/f102/readable/application/shared_components/lists.yaml#L125
[m1335]: export/f102/readable/application/shared_components/lists.yaml#L150
[m1336]: export/f102/readable/application/shared_components/lists.yaml#L178
[m1337]: export/f102/readable/application/shared_components/lists.yaml#L206
[m1338]: export/f102/readable/application/shared_components/lists.yaml#L233
[m1339]: export/f102/readable/application/shared_components/lists.yaml#L264
[m1340]: export/f102/readable/application/shared_components/lists.yaml#L295
[m1341]: export/f102/readable/application/shared_components/lists.yaml#L307
[m1342]: export/f102/readable/application/shared_components/lists.yaml#L331
[m1343]: export/f102/readable/application/shared_components/lists.yaml#L355
[m1344]: export/f102/readable/application/shared_components/lists.yaml#L379
[m1345]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L2
[m1346]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L8
[m1347]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L22
[m1348]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L36
[m1349]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L53
[m1350]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L67
[m1351]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L84
[m1352]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L98
[m1353]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L112
[m1354]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L129
[m1355]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L143
[m1356]: export/f102/readable/application/shared_components/breadcrumbs.yaml#L160
[m1357]: export/f102/readable/application/shared_components/build_options.yaml#L2
[m1358]: export/f102/readable/application/shared_components/app_static_files.yaml#L2
[m1359]: export/f102/readable/application/shared_components/app_static_files.yaml#L11
[m1360]: export/f102/readable/application/shared_components/app_static_files.yaml#L20
[m1361]: export/f102/readable/application/shared_components/app_static_files.yaml#L29
[m1362]: export/f102/readable/application/shared_components/app_static_files.yaml#L38
[m1363]: export/f102/readable/application/shared_components/task_definitions.yaml#L2
[m1364]: export/f102/readable/application/shared_components/task_definitions.yaml#L33
[m1365]: export/f102/readable/application/shared_components/task_definitions.yaml#L49
[m1366]: export/f102/readable/application/shared_components/task_definitions.yaml#L65
[m1367]: export/f102/readable/application/shared_components/task_definitions.yaml#L81
[m1368]: export/f102/readable/application/shared_components/task_definitions.yaml#L98
[m1369]: export/f102/readable/application/shared_components/task_definitions.yaml#L107
[m1370]: export/f102/readable/application/shared_components/task_definitions.yaml#L116
[m1371]: export/f102/readable/application/shared_components/task_definitions.yaml#L125
[m1372]: export/f102/readable/application/shared_components/workflows.yaml#L2
[m1373]: export/f102/readable/application/shared_components/workflows.yaml#L12
[m1374]: export/f102/readable/application/shared_components/workflows.yaml#L26
[m1375]: export/f102/readable/application/shared_components/workflows.yaml#L41
[m1376]: export/f102/readable/application/shared_components/workflows.yaml#L50
[m1377]: export/f102/readable/application/shared_components/workflows.yaml#L66
[m1378]: export/f102/readable/application/shared_components/workflows.yaml#L76
[m1379]: export/f102/readable/application/shared_components/workflows.yaml#L100
[m1380]: export/f102/readable/application/shared_components/workflows.yaml#L110
[m1381]: export/f102/readable/application/shared_components/workflows.yaml#L141
[m1382]: export/f102/readable/application/shared_components/workflows.yaml#L152
[m1383]: export/f102/readable/application/shared_components/workflows.yaml#L163
[m1384]: export/f102/readable/application/shared_components/workflows.yaml#L187
[m1385]: export/f102/readable/application/shared_components/workflows.yaml#L197
[m1386]: export/f102/readable/application/shared_components/workflows.yaml#L235
[m1387]: export/f102/readable/application/shared_components/workflows.yaml#L246
[m1388]: export/f102/readable/application/shared_components/workflows.yaml#L255
[m1389]: export/f102/readable/application/shared_components/workflows.yaml#L264
[m1390]: export/f102/readable/application/shared_components/workflows.yaml#L273
[m1391]: export/f102/readable/application/shared_components/workflows.yaml#L282
[m1392]: export/f102/readable/application/shared_components/workflows.yaml#L304
[m1393]: export/f102/readable/application/shared_components/workflows.yaml#L316
[m1394]: export/f102/readable/application/shared_components/workflows.yaml#L328
[m1395]: export/f102/readable/application/shared_components/workflows.yaml#L352
[m1396]: export/f102/readable/application/shared_components/workflows.yaml#L362
[m1397]: export/f102/readable/application/shared_components/workflows.yaml#L386
[m1398]: export/f102/readable/application/shared_components/workflows.yaml#L396
[m1399]: export/f102/readable/application/shared_components/workflows.yaml#L415
[m1400]: export/f102/readable/application/shared_components/workflows.yaml#L430
[m1401]: export/f102/readable/application/shared_components/workflows.yaml#L440
[m1402]: export/f102/readable/application/shared_components/workflows.yaml#L450
[m1403]: export/f102/readable/application/shared_components/workflows.yaml#L459
[m1404]: export/f102/readable/application/shared_components/workflows.yaml#L475
[m1405]: export/f102/readable/application/shared_components/workflows.yaml#L485
[m1406]: export/f102/readable/application/shared_components/workflows.yaml#L509
[m1407]: export/f102/readable/application/shared_components/workflows.yaml#L519
[m1408]: export/f102/readable/application/shared_components/workflows.yaml#L549
[m1409]: export/f102/readable/application/shared_components/workflows.yaml#L560
[m1410]: export/f102/readable/application/shared_components/workflows.yaml#L571
[m1411]: export/f102/readable/application/shared_components/workflows.yaml#L595
[m1412]: export/f102/readable/application/shared_components/workflows.yaml#L605
[m1413]: export/f102/readable/application/shared_components/workflows.yaml#L643
[m1414]: export/f102/readable/application/shared_components/workflows.yaml#L654
[m1415]: export/f102/readable/application/shared_components/workflows.yaml#L663
[m1416]: export/f102/readable/application/shared_components/workflows.yaml#L672
[m1417]: export/f102/readable/application/shared_components/workflows.yaml#L681
[m1418]: export/f102/readable/application/shared_components/workflows.yaml#L690
[m1419]: export/f102/readable/application/shared_components/workflows.yaml#L712
[m1420]: export/f102/readable/application/shared_components/workflows.yaml#L724
[m1421]: export/f102/readable/application/shared_components/workflows.yaml#L736
[m1422]: export/f102/readable/application/shared_components/workflows.yaml#L760
[m1423]: export/f102/readable/application/shared_components/workflows.yaml#L770
[m1424]: export/f102/readable/application/shared_components/workflows.yaml#L794
[m1425]: export/f102/readable/application/shared_components/workflows.yaml#L804
[m1426]: export/f102/readable/application/shared_components/workflows.yaml#L823
[m1427]: export/f102/readable/application/shared_components/workflows.yaml#L838
[m1428]: export/f102/readable/application/shared_components/workflows.yaml#L848
[m1429]: export/f102/readable/application/shared_components/plugins.yaml#L2
[m1430]: export/f102/readable/application/shared_components/plugins.yaml#L431
[m1431]: export/f102/readable/application/shared_components/plugins.yaml#L785
[m1432]: export/f102/readable/application/shared_components/plugins.yaml#L980
[m1433]: export/f102/readable/application/shared_components/plugins.yaml#L1642
[m1434]: export/f102/readable/application/shared_components/plugins.yaml#L3102
[m1435]: export/f102/readable/application/shared_components/plugins.yaml#L4021
[m1436]: export/f102/readable/application/shared_components/theme_42/breadcrumb_templates.yaml#L2
[m1437]: export/f102/readable/application/shared_components/theme_42/button_templates.yaml#L2
[m1438]: export/f102/readable/application/shared_components/theme_42/button_templates.yaml#L57
[m1439]: export/f102/readable/application/shared_components/theme_42/button_templates.yaml#L75
[m1440]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L2
[m1441]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L66
[m1442]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L373
[m1443]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L800
[m1444]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L931
[m1445]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1138
[m1446]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1236
[m1447]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1533
[m1448]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1634
[m1449]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1847
[m1450]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L1969
[m1451]: export/f102/readable/application/shared_components/theme_42/classic_report_templates.yaml#L2159
[m1452]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L2
[m1453]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L41
[m1454]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L81
[m1455]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L120
[m1456]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L159
[m1457]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L245
[m1458]: export/f102/readable/application/shared_components/theme_42/field_templates.yaml#L331
[m1459]: export/f102/readable/application/shared_components/theme_42/legacy_calendar_templates.yaml#L2
[m1460]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L2
[m1461]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L140
[m1462]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L409
[m1463]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L532
[m1464]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L658
[m1465]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L981
[m1466]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L1252
[m1467]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L1496
[m1468]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L1622
[m1469]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L1700
[m1470]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L2145
[m1471]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L2315
[m1472]: export/f102/readable/application/shared_components/theme_42/list_templates.yaml#L2406
[m1473]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L2
[m1474]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L313
[m1475]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L729
[m1476]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L963
[m1477]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L1233
[m1478]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L1464
[m1479]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L1856
[m1480]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L2252
[m1481]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L2666
[m1482]: export/f102/readable/application/shared_components/theme_42/page_templates.yaml#L3040
[m1483]: export/f102/readable/application/shared_components/theme_42/popup_lov_templates.yaml#L2
[m1484]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2
[m1485]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L259
[m1486]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L276
[m1487]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L293
[m1488]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L402
[m1489]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L494
[m1490]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L964
[m1491]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L1505
[m1492]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L1708
[m1493]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L1865
[m1494]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2174
[m1495]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2351
[m1496]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2534
[m1497]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2789
[m1498]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2852
[m1499]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L2963
[m1500]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L3055
[m1501]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L3187
[m1502]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L3715
[m1503]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L3837
[m1504]: export/f102/readable/application/shared_components/theme_42/region_templates.yaml#L3954
[m1505]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L3
[m1506]: export/f102/readable/application/page_groups.yaml#L2
[m1507]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L2
[m1508]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L20
[m1509]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L36
[m1510]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L52
[m1511]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L71
[m1512]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L87
[m1513]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L106
[m1514]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L125
[m1515]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L144
[m1516]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L163
[m1517]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L182
[m1518]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L201
[m1519]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L220
[m1520]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L239
[m1521]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L258
[m1522]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L277
[m1523]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L296
[m1524]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L315
[m1525]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L334
[m1526]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L353
[m1527]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L372
[m1528]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L391
[m1529]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L410
[m1530]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L429
[m1531]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L448
[m1532]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L467
[m1533]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L486
[m1534]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L505
[m1535]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L524
[m1536]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L543
[m1537]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L562
[m1538]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L581
[m1539]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L600
[m1540]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L619
[m1541]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L638
[m1542]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L657
[m1543]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L676
[m1544]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L695
[m1545]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L714
[m1546]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L733
[m1547]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L752
[m1548]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L768
[m1549]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L784
[m1550]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L821
[m1551]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L840
[m1552]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L859
[m1553]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L878
[m1554]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L897
[m1555]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L916
[m1556]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L935
[m1557]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L951
[m1558]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L967
[m1559]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L986
[m1560]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1005
[m1561]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1021
[m1562]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1037
[m1563]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1053
[m1564]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1069
[m1565]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1088
[m1566]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1107
[m1567]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1123
[m1568]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1142
[m1569]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1158
[m1570]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1174
[m1571]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1190
[m1572]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1209
[m1573]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1225
[m1574]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1244
[m1575]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1260
[m1576]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1276
[m1577]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1292
[m1578]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1308
[m1579]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1324
[m1580]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1343
[m1581]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1359
[m1582]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1375
[m1583]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1394
[m1584]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1410
[m1585]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1426
[m1586]: export/f102/readable/application/shared_components/theme_42/global_template_options.yaml#L1445
[m1587]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L2
[m1588]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L16
[m1589]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L27
[m1590]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L39
[m1591]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L51
[m1592]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L66
[m1593]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L81
[m1594]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L95
[m1595]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L109
[m1596]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L124
[m1597]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L139
[m1598]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L154
[m1599]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L169
[m1600]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L184
[m1601]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L199
[m1602]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L213
[m1603]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L228
[m1604]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L243
[m1605]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L258
[m1606]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L272
[m1607]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L286
[m1608]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L301
[m1609]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L316
[m1610]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L331
[m1611]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L346
[m1612]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L357
[m1613]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L368
[m1614]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L379
[m1615]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L390
[m1616]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L401
[m1617]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L415
[m1618]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L430
[m1619]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L445
[m1620]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L460
[m1621]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L472
[m1622]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L484
[m1623]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L496
[m1624]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L508
[m1625]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L520
[m1626]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L531
[m1627]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L546
[m1628]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L557
[m1629]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L571
[m1630]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L586
[m1631]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L601
[m1632]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L616
[m1633]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L631
[m1634]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L646
[m1635]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L658
[m1636]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L670
[m1637]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L682
[m1638]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L694
[m1639]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L706
[m1640]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L718
[m1641]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L730
[m1642]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L742
[m1643]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L754
[m1644]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L766
[m1645]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L781
[m1646]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L795
[m1647]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L809
[m1648]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L821
[m1649]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L836
[m1650]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L851
[m1651]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L863
[m1652]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L874
[m1653]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L886
[m1654]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L897
[m1655]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L912
[m1656]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L924
[m1657]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L935
[m1658]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L950
[m1659]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L962
[m1660]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L977
[m1661]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L989
[m1662]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1001
[m1663]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1013
[m1664]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1027
[m1665]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1042
[m1666]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1057
[m1667]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1072
[m1668]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1087
[m1669]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1102
[m1670]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1117
[m1671]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1132
[m1672]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1147
[m1673]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1162
[m1674]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1177
[m1675]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1192
[m1676]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1207
[m1677]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1222
[m1678]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1237
[m1679]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1249
[m1680]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1264
[m1681]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1276
[m1682]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1291
[m1683]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1306
[m1684]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1321
[m1685]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1336
[m1686]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1351
[m1687]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1366
[m1688]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1381
[m1689]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1393
[m1690]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1408
[m1691]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1423
[m1692]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1438
[m1693]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1453
[m1694]: export/f102/readable/application/shared_components/theme_42/template_option_groups.yaml#L1468
[m1695]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L63
[m1696]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L83
[m1697]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L98
[m1698]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L113
[m1699]: export/f102/readable/application/shared_components/theme_42/universal_theme.yaml#L128
[m1700]: export/f102/readable/application/pages/p00000.yaml#L3
[m1701]: export/f102/readable/application/pages/p00001.yaml#L3
[m1702]: export/f102/readable/application/pages/p00001.yaml#L40
[m1703]: export/f102/readable/application/pages/p00001.yaml#L117
[m1704]: export/f102/readable/application/pages/p00001.yaml#L147
[m1705]: export/f102/readable/application/pages/p00001.yaml#L228
[m1706]: export/f102/readable/application/pages/p00001.yaml#L306
[m1707]: export/f102/readable/application/pages/p00001.yaml#L384
[m1708]: export/f102/readable/application/pages/p00001.yaml#L462
[m1709]: export/f102/readable/application/pages/p00001.yaml#L540
[m1710]: export/f102/readable/application/pages/p00001.yaml#L619
[m1711]: export/f102/readable/application/pages/p00001.yaml#L642
[m1712]: export/f102/readable/application/pages/p00001.yaml#L667
[m1713]: export/f102/readable/application/pages/p00001.yaml#L744
[m1714]: export/f102/readable/application/pages/p00001.yaml#L776
[m1715]: export/f102/readable/application/pages/p00001.yaml#L889
[m1716]: export/f102/readable/application/pages/p00001.yaml#L966
[m1717]: export/f102/readable/application/pages/p00001.yaml#L1004
[m1718]: export/f102/readable/application/pages/p00001.yaml#L1026
[m1719]: export/f102/readable/application/pages/p00001.yaml#L1052
[m1720]: export/f102/readable/application/pages/p00001.yaml#L1131
[m1721]: export/f102/readable/application/pages/p00001.yaml#L1173
[m1722]: export/f102/readable/application/pages/p00001.yaml#L1196
[m1723]: export/f102/readable/application/pages/p00002.yaml#L3
[m1724]: export/f102/readable/application/pages/p00002.yaml#L40
[m1725]: export/f102/readable/application/pages/p00002.yaml#L161
[m1726]: export/f102/readable/application/pages/p00002.yaml#L168
[m1727]: export/f102/readable/application/pages/p00002.yaml#L209
[m1728]: export/f102/readable/application/pages/p00002.yaml#L250
[m1729]: export/f102/readable/application/pages/p00002.yaml#L300
[m1730]: export/f102/readable/application/pages/p00002.yaml#L350
[m1731]: export/f102/readable/application/pages/p00002.yaml#L391
[m1732]: export/f102/readable/application/pages/p00002.yaml#L432
[m1733]: export/f102/readable/application/pages/p00002.yaml#L473
[m1734]: export/f102/readable/application/pages/p00002.yaml#L514
[m1735]: export/f102/readable/application/pages/p00002.yaml#L555
[m1736]: export/f102/readable/application/pages/p00002.yaml#L600
[m1737]: export/f102/readable/application/pages/p00002.yaml#L641
[m1738]: export/f102/readable/application/pages/p00002.yaml#L685
[m1739]: export/f102/readable/application/pages/p00002.yaml#L772
[m1740]: export/f102/readable/application/pages/p00002.yaml#L816
[m1741]: export/f102/readable/application/pages/p00002.yaml#L848
[m1742]: export/f102/readable/application/pages/p00002.yaml#L864
[m1743]: export/f102/readable/application/pages/p00002.yaml#L175
[m1744]: export/f102/readable/application/pages/p00002.yaml#L216
[m1745]: export/f102/readable/application/pages/p00002.yaml#L607
[m1746]: export/f102/readable/application/pages/p00003.yaml#L3
[m1747]: export/f102/readable/application/pages/p00003.yaml#L44
[m1748]: export/f102/readable/application/pages/p00003.yaml#L93
[m1749]: export/f102/readable/application/pages/p00003.yaml#L132
[m1750]: export/f102/readable/application/pages/p00003.yaml#L184
[m1751]: export/f102/readable/application/pages/p00003.yaml#L244
[m1752]: export/f102/readable/application/pages/p00003.yaml#L304
[m1753]: export/f102/readable/application/pages/p00003.yaml#L364
[m1754]: export/f102/readable/application/pages/p00003.yaml#L424
[m1755]: export/f102/readable/application/pages/p00003.yaml#L486
[m1756]: export/f102/readable/application/pages/p00003.yaml#L550
[m1757]: export/f102/readable/application/pages/p00003.yaml#L608
[m1758]: export/f102/readable/application/pages/p00003.yaml#L665
[m1759]: export/f102/readable/application/pages/p00003.yaml#L729
[m1760]: export/f102/readable/application/pages/p00003.yaml#L794
[m1761]: export/f102/readable/application/pages/p00003.yaml#L820
[m1762]: export/f102/readable/application/pages/p00003.yaml#L857
[m1763]: export/f102/readable/application/pages/p00003.yaml#L890
[m1764]: export/f102/readable/application/pages/p00003.yaml#L952
[m1765]: export/f102/readable/application/pages/p00003.yaml#L965
[m1766]: export/f102/readable/application/pages/p00003.yaml#L987
[m1767]: export/f102/readable/application/pages/p00003.yaml#L924
[m1768]: export/f102/readable/application/pages/p00003.yaml#L940
[m1769]: export/f102/readable/application/pages/p00003.yaml#L525
[m1770]: export/f102/readable/application/pages/p00003.yaml#L704
[m1771]: export/f102/readable/application/pages/p00003.yaml#L768
[m1772]: export/f102/readable/application/pages/p00004.yaml#L3
[m1773]: export/f102/readable/application/pages/p00004.yaml#L40
[m1774]: export/f102/readable/application/pages/p00004.yaml#L83
[m1775]: export/f102/readable/application/pages/p00004.yaml#L164
[m1776]: export/f102/readable/application/pages/p00004.yaml#L188
[m1777]: export/f102/readable/application/pages/p00004.yaml#L213
[m1778]: export/f102/readable/application/pages/p00004.yaml#L229
[m1779]: export/f102/readable/application/pages/p00004.yaml#L244
[m1780]: export/f102/readable/application/pages/p00004.yaml#L260
[m1781]: export/f102/readable/application/pages/p00005.yaml#L3
[m1782]: export/f102/readable/application/pages/p00005.yaml#L40
[m1783]: export/f102/readable/application/pages/p00005.yaml#L80
[m1784]: export/f102/readable/application/pages/p00005.yaml#L168
[m1785]: export/f102/readable/application/pages/p00005.yaml#L200
[m1786]: export/f102/readable/application/pages/p00005.yaml#L232
[m1787]: export/f102/readable/application/pages/p00005.yaml#L264
[m1788]: export/f102/readable/application/pages/p00005.yaml#L296
[m1789]: export/f102/readable/application/pages/p00005.yaml#L328
[m1790]: export/f102/readable/application/pages/p00005.yaml#L363
[m1791]: export/f102/readable/application/pages/p00005.yaml#L399
[m1792]: export/f102/readable/application/pages/p00005.yaml#L434
[m1793]: export/f102/readable/application/pages/p00005.yaml#L449
[m1794]: export/f102/readable/application/pages/p00005.yaml#L485
[m1795]: export/f102/readable/application/pages/p00005.yaml#L521
[m1796]: export/f102/readable/application/pages/p00005.yaml#L566
[m1797]: export/f102/readable/application/pages/p00005.yaml#L606
[m1798]: export/f102/readable/application/pages/p00005.yaml#L709
[m1799]: export/f102/readable/application/pages/p00005.yaml#L741
[m1800]: export/f102/readable/application/pages/p00005.yaml#L773
[m1801]: export/f102/readable/application/pages/p00005.yaml#L808
[m1802]: export/f102/readable/application/pages/p00005.yaml#L843
[m1803]: export/f102/readable/application/pages/p00005.yaml#L875
[m1804]: export/f102/readable/application/pages/p00005.yaml#L975
[m1805]: export/f102/readable/application/pages/p00005.yaml#L1007
[m1806]: export/f102/readable/application/pages/p00005.yaml#L1039
[m1807]: export/f102/readable/application/pages/p00005.yaml#L1075
[m1808]: export/f102/readable/application/pages/p00005.yaml#L1107
[m1809]: export/f102/readable/application/pages/p00005.yaml#L1139
[m1810]: export/f102/readable/application/pages/p00005.yaml#L1171
[m1811]: export/f102/readable/application/pages/p00005.yaml#L1203
[m1812]: export/f102/readable/application/pages/p00005.yaml#L1235
[m1813]: export/f102/readable/application/pages/p00005.yaml#L1267
[m1814]: export/f102/readable/application/pages/p00005.yaml#L1366
[m1815]: export/f102/readable/application/pages/p00005.yaml#L1396
[m1816]: export/f102/readable/application/pages/p00005.yaml#L1426
[m1817]: export/f102/readable/application/pages/p00005.yaml#L1457
[m1818]: export/f102/readable/application/pages/p00005.yaml#L1519
[m1819]: export/f102/readable/application/pages/p00005.yaml#L1489
[m1820]: export/f102/readable/application/pages/p00005.yaml#L1502
[m1821]: export/f102/readable/application/pages/p00005.yaml#L382
[m1822]: export/f102/readable/application/pages/p00005.yaml#L468
[m1823]: export/f102/readable/application/pages/p00005.yaml#L504
[m1824]: export/f102/readable/application/pages/p00005.yaml#L1058
[m1825]: export/f102/readable/application/pages/p00006.yaml#L3
[m1826]: export/f102/readable/application/pages/p00006.yaml#L40
[m1827]: export/f102/readable/application/pages/p00006.yaml#L83
[m1828]: export/f102/readable/application/pages/p00006.yaml#L189
[m1829]: export/f102/readable/application/pages/p00006.yaml#L205
[m1830]: export/f102/readable/application/pages/p00006.yaml#L256
[m1831]: export/f102/readable/application/pages/p00006.yaml#L303
[m1832]: export/f102/readable/application/pages/p00006.yaml#L350
[m1833]: export/f102/readable/application/pages/p00006.yaml#L372
[m1834]: export/f102/readable/application/pages/p00006.yaml#L419
[m1835]: export/f102/readable/application/pages/p00006.yaml#L467
[m1836]: export/f102/readable/application/pages/p00006.yaml#L506
[m1837]: export/f102/readable/application/pages/p00006.yaml#L545
[m1838]: export/f102/readable/application/pages/p00006.yaml#L567
[m1839]: export/f102/readable/application/pages/p00006.yaml#L606
[m1840]: export/f102/readable/application/pages/p00006.yaml#L645
[m1841]: export/f102/readable/application/pages/p00006.yaml#L689
[m1842]: export/f102/readable/application/pages/p00006.yaml#L755
[m1843]: export/f102/readable/application/pages/p00006.yaml#L270
[m1844]: export/f102/readable/application/pages/p00006.yaml#L317
[m1845]: export/f102/readable/application/pages/p00006.yaml#L386
[m1846]: export/f102/readable/application/pages/p00006.yaml#L433
[m1847]: export/f102/readable/application/pages/p00006.yaml#L727
[m1848]: export/f102/readable/application/pages/p00007.yaml#L3
[m1849]: export/f102/readable/application/pages/p00007.yaml#L43
[m1850]: export/f102/readable/application/pages/p00007.yaml#L118
[m1851]: export/f102/readable/application/pages/p00007.yaml#L211
[m1852]: export/f102/readable/application/pages/p00007.yaml#L243
[m1853]: export/f102/readable/application/pages/p00007.yaml#L278
[m1854]: export/f102/readable/application/pages/p00007.yaml#L310
[m1855]: export/f102/readable/application/pages/p00007.yaml#L342
[m1856]: export/f102/readable/application/pages/p00007.yaml#L374
[m1857]: export/f102/readable/application/pages/p00007.yaml#L409
[m1858]: export/f102/readable/application/pages/p00007.yaml#L441
[m1859]: export/f102/readable/application/pages/p00007.yaml#L529
[m1860]: export/f102/readable/application/pages/p00007.yaml#L563
[m1861]: export/f102/readable/application/pages/p00007.yaml#L595
[m1862]: export/f102/readable/application/pages/p00007.yaml#L635
[m1863]: export/f102/readable/application/pages/p00007.yaml#L687
[m1864]: export/f102/readable/application/pages/p00007.yaml#L739
[m1865]: export/f102/readable/application/pages/p00007.yaml#L791
[m1866]: export/f102/readable/application/pages/p00007.yaml#L843
[m1867]: export/f102/readable/application/pages/p00007.yaml#L895
[m1868]: export/f102/readable/application/pages/p00007.yaml#L947
[m1869]: export/f102/readable/application/pages/p00007.yaml#L999
[m1870]: export/f102/readable/application/pages/p00007.yaml#L1056
[m1871]: export/f102/readable/application/pages/p00007.yaml#L1108
[m1872]: export/f102/readable/application/pages/p00007.yaml#L1212
[m1873]: export/f102/readable/application/pages/p00007.yaml#L1244
[m1874]: export/f102/readable/application/pages/p00007.yaml#L1276
[m1875]: export/f102/readable/application/pages/p00007.yaml#L1311
[m1876]: export/f102/readable/application/pages/p00007.yaml#L1347
[m1877]: export/f102/readable/application/pages/p00007.yaml#L1384
[m1878]: export/f102/readable/application/pages/p00007.yaml#L1416
[m1879]: export/f102/readable/application/pages/p00007.yaml#L1448
[m1880]: export/f102/readable/application/pages/p00007.yaml#L1480
[m1881]: export/f102/readable/application/pages/p00007.yaml#L1512
[m1882]: export/f102/readable/application/pages/p00007.yaml#L1544
[m1883]: export/f102/readable/application/pages/p00007.yaml#L1576
[m1884]: export/f102/readable/application/pages/p00007.yaml#L1608
[m1885]: export/f102/readable/application/pages/p00007.yaml#L1650
[m1886]: export/f102/readable/application/pages/p00007.yaml#L1748
[m1887]: export/f102/readable/application/pages/p00007.yaml#L1780
[m1888]: export/f102/readable/application/pages/p00007.yaml#L1817
[m1889]: export/f102/readable/application/pages/p00007.yaml#L1849
[m1890]: export/f102/readable/application/pages/p00007.yaml#L1881
[m1891]: export/f102/readable/application/pages/p00007.yaml#L1923
[m1892]: export/f102/readable/application/pages/p00007.yaml#L1953
[m1893]: export/f102/readable/application/pages/p00007.yaml#L1983
[m1894]: export/f102/readable/application/pages/p00007.yaml#L2047
[m1895]: export/f102/readable/application/pages/p00007.yaml#L2107
[m1896]: export/f102/readable/application/pages/p00007.yaml#L2173
[m1897]: export/f102/readable/application/pages/p00007.yaml#L2231
[m1898]: export/f102/readable/application/pages/p00007.yaml#L2289
[m1899]: export/f102/readable/application/pages/p00007.yaml#L2346
[m1900]: export/f102/readable/application/pages/p00007.yaml#L2410
[m1901]: export/f102/readable/application/pages/p00007.yaml#L2476
[m1902]: export/f102/readable/application/pages/p00007.yaml#L2533
[m1903]: export/f102/readable/application/pages/p00007.yaml#L2592
[m1904]: export/f102/readable/application/pages/p00007.yaml#L2651
[m1905]: export/f102/readable/application/pages/p00007.yaml#L2714
[m1906]: export/f102/readable/application/pages/p00007.yaml#L2755
[m1907]: export/f102/readable/application/pages/p00007.yaml#L2794
[m1908]: export/f102/readable/application/pages/p00007.yaml#L2833
[m1909]: export/f102/readable/application/pages/p00007.yaml#L2872
[m1910]: export/f102/readable/application/pages/p00007.yaml#L2911
[m1911]: export/f102/readable/application/pages/p00007.yaml#L2950
[m1912]: export/f102/readable/application/pages/p00007.yaml#L2989
[m1913]: export/f102/readable/application/pages/p00007.yaml#L3028
[m1914]: export/f102/readable/application/pages/p00007.yaml#L3067
[m1915]: export/f102/readable/application/pages/p00007.yaml#L3108
[m1916]: export/f102/readable/application/pages/p00007.yaml#L3148
[m1917]: export/f102/readable/application/pages/p00007.yaml#L3176
[m1918]: export/f102/readable/application/pages/p00007.yaml#L3204
[m1919]: export/f102/readable/application/pages/p00007.yaml#L3232
[m1920]: export/f102/readable/application/pages/p00007.yaml#L3260
[m1921]: export/f102/readable/application/pages/p00007.yaml#L3288
[m1922]: export/f102/readable/application/pages/p00007.yaml#L3316
[m1923]: export/f102/readable/application/pages/p00007.yaml#L3344
[m1924]: export/f102/readable/application/pages/p00007.yaml#L3374
[m1925]: export/f102/readable/application/pages/p00007.yaml#L3402
[m1926]: export/f102/readable/application/pages/p00007.yaml#L3429
[m1927]: export/f102/readable/application/pages/p00007.yaml#L3455
[m1928]: export/f102/readable/application/pages/p00007.yaml#L3491
[m1929]: export/f102/readable/application/pages/p00007.yaml#L3531
[m1930]: export/f102/readable/application/pages/p00007.yaml#L4047
[m1931]: export/f102/readable/application/pages/p00007.yaml#L4068
[m1932]: export/f102/readable/application/pages/p00007.yaml#L4090
[m1933]: export/f102/readable/application/pages/p00007.yaml#L4113
[m1934]: export/f102/readable/application/pages/p00007.yaml#L4139
[m1935]: export/f102/readable/application/pages/p00007.yaml#L4165
[m1936]: export/f102/readable/application/pages/p00007.yaml#L4191
[m1937]: export/f102/readable/application/pages/p00007.yaml#L4218
[m1938]: export/f102/readable/application/pages/p00007.yaml#L4245
[m1939]: export/f102/readable/application/pages/p00007.yaml#L4272
[m1940]: export/f102/readable/application/pages/p00007.yaml#L4299
[m1941]: export/f102/readable/application/pages/p00007.yaml#L4326
[m1942]: export/f102/readable/application/pages/p00007.yaml#L4353
[m1943]: export/f102/readable/application/pages/p00007.yaml#L4380
[m1944]: export/f102/readable/application/pages/p00007.yaml#L4406
[m1945]: export/f102/readable/application/pages/p00007.yaml#L4433
[m1946]: export/f102/readable/application/pages/p00007.yaml#L4461
[m1947]: export/f102/readable/application/pages/p00007.yaml#L4482
[m1948]: export/f102/readable/application/pages/p00007.yaml#L4508
[m1949]: export/f102/readable/application/pages/p00007.yaml#L3571
[m1950]: export/f102/readable/application/pages/p00007.yaml#L3587
[m1951]: export/f102/readable/application/pages/p00007.yaml#L3602
[m1952]: export/f102/readable/application/pages/p00007.yaml#L3618
[m1953]: export/f102/readable/application/pages/p00007.yaml#L3633
[m1954]: export/f102/readable/application/pages/p00007.yaml#L3649
[m1955]: export/f102/readable/application/pages/p00007.yaml#L3664
[m1956]: export/f102/readable/application/pages/p00007.yaml#L3680
[m1957]: export/f102/readable/application/pages/p00007.yaml#L3695
[m1958]: export/f102/readable/application/pages/p00007.yaml#L3711
[m1959]: export/f102/readable/application/pages/p00007.yaml#L3726
[m1960]: export/f102/readable/application/pages/p00007.yaml#L3742
[m1961]: export/f102/readable/application/pages/p00007.yaml#L3757
[m1962]: export/f102/readable/application/pages/p00007.yaml#L3773
[m1963]: export/f102/readable/application/pages/p00007.yaml#L3788
[m1964]: export/f102/readable/application/pages/p00007.yaml#L3804
[m1965]: export/f102/readable/application/pages/p00007.yaml#L3819
[m1966]: export/f102/readable/application/pages/p00007.yaml#L3835
[m1967]: export/f102/readable/application/pages/p00007.yaml#L3850
[m1968]: export/f102/readable/application/pages/p00007.yaml#L3867
[m1969]: export/f102/readable/application/pages/p00007.yaml#L3882
[m1970]: export/f102/readable/application/pages/p00007.yaml#L3899
[m1971]: export/f102/readable/application/pages/p00007.yaml#L3914
[m1972]: export/f102/readable/application/pages/p00007.yaml#L3934
[m1973]: export/f102/readable/application/pages/p00007.yaml#L3957
[m1974]: export/f102/readable/application/pages/p00007.yaml#L3972
[m1975]: export/f102/readable/application/pages/p00007.yaml#L3988
[m1976]: export/f102/readable/application/pages/p00007.yaml#L4004
[m1977]: export/f102/readable/application/pages/p00007.yaml#L4019
[m1978]: export/f102/readable/application/pages/p00007.yaml#L4035
[m1979]: export/f102/readable/application/pages/p00007.yaml#L2021
[m1980]: export/f102/readable/application/pages/p00007.yaml#L2083
[m1981]: export/f102/readable/application/pages/p00007.yaml#L2384
[m1982]: export/f102/readable/application/pages/p00007.yaml#L2448
[m1983]: export/f102/readable/application/pages/p00008.yaml#L3
[m1984]: export/f102/readable/application/pages/p00008.yaml#L40
[m1985]: export/f102/readable/application/pages/p00008.yaml#L80
[m1986]: export/f102/readable/application/pages/p00008.yaml#L181
[m1987]: export/f102/readable/application/pages/p00008.yaml#L188
[m1988]: export/f102/readable/application/pages/p00008.yaml#L235
[m1989]: export/f102/readable/application/pages/p00008.yaml#L290
[m1990]: export/f102/readable/application/pages/p00008.yaml#L345
[m1991]: export/f102/readable/application/pages/p00008.yaml#L379
[m1992]: export/f102/readable/application/pages/p00008.yaml#L429
[m1993]: export/f102/readable/application/pages/p00008.yaml#L484
[m1994]: export/f102/readable/application/pages/p00008.yaml#L577
[m1995]: export/f102/readable/application/pages/p00008.yaml#L620
[m1996]: export/f102/readable/application/pages/p00008.yaml#L709
[m1997]: export/f102/readable/application/pages/p00008.yaml#L716
[m1998]: export/f102/readable/application/pages/p00008.yaml#L771
[m1999]: export/f102/readable/application/pages/p00008.yaml#L826
[m2000]: export/f102/readable/application/pages/p00008.yaml#L873
[m2001]: export/f102/readable/application/pages/p00008.yaml#L920
[m2002]: export/f102/readable/application/pages/p00008.yaml#L970
[m2003]: export/f102/readable/application/pages/p00008.yaml#L1020
[m2004]: export/f102/readable/application/pages/p00008.yaml#L1108
[m2005]: export/f102/readable/application/pages/p00008.yaml#L1210
[m2006]: export/f102/readable/application/pages/p00008.yaml#L1217
[m2007]: export/f102/readable/application/pages/p00008.yaml#L1264
[m2008]: export/f102/readable/application/pages/p00008.yaml#L1319
[m2009]: export/f102/readable/application/pages/p00008.yaml#L1374
[m2010]: export/f102/readable/application/pages/p00008.yaml#L1429
[m2011]: export/f102/readable/application/pages/p00008.yaml#L1463
[m2012]: export/f102/readable/application/pages/p00008.yaml#L1518
[m2013]: export/f102/readable/application/pages/p00011.yaml#L3
[m2014]: export/f102/readable/application/pages/p00011.yaml#L40
[m2015]: export/f102/readable/application/pages/p00011.yaml#L83
[m2016]: export/f102/readable/application/pages/p00011.yaml#L168
[m2017]: export/f102/readable/application/pages/p00011.yaml#L214
[m2018]: export/f102/readable/application/pages/p00011.yaml#L265
[m2019]: export/f102/readable/application/pages/p00011.yaml#L312
[m2020]: export/f102/readable/application/pages/p00011.yaml#L359
[m2021]: export/f102/readable/application/pages/p00011.yaml#L406
[m2022]: export/f102/readable/application/pages/p00011.yaml#L453
[m2023]: export/f102/readable/application/pages/p00011.yaml#L476
[m2024]: export/f102/readable/application/pages/p00011.yaml#L515
[m2025]: export/f102/readable/application/pages/p00011.yaml#L554
[m2026]: export/f102/readable/application/pages/p00011.yaml#L593
[m2027]: export/f102/readable/application/pages/p00011.yaml#L632
[m2028]: export/f102/readable/application/pages/p00011.yaml#L654
[m2029]: export/f102/readable/application/pages/p00011.yaml#L698
[m2030]: export/f102/readable/application/pages/p00011.yaml#L279
[m2031]: export/f102/readable/application/pages/p00011.yaml#L326
[m2032]: export/f102/readable/application/pages/p00011.yaml#L373
[m2033]: export/f102/readable/application/pages/p00011.yaml#L420
[m2034]: export/f102/readable/application/pages/p00013.yaml#L3
[m2035]: export/f102/readable/application/pages/p00013.yaml#L43
[m2036]: export/f102/readable/application/pages/p00013.yaml#L92
[m2037]: export/f102/readable/application/pages/p00013.yaml#L131
[m2038]: export/f102/readable/application/pages/p00013.yaml#L183
[m2039]: export/f102/readable/application/pages/p00013.yaml#L243
[m2040]: export/f102/readable/application/pages/p00013.yaml#L307
[m2041]: export/f102/readable/application/pages/p00013.yaml#L372
[m2042]: export/f102/readable/application/pages/p00013.yaml#L398
[m2043]: export/f102/readable/application/pages/p00013.yaml#L435
[m2044]: export/f102/readable/application/pages/p00013.yaml#L468
[m2045]: export/f102/readable/application/pages/p00013.yaml#L530
[m2046]: export/f102/readable/application/pages/p00013.yaml#L543
[m2047]: export/f102/readable/application/pages/p00013.yaml#L565
[m2048]: export/f102/readable/application/pages/p00013.yaml#L502
[m2049]: export/f102/readable/application/pages/p00013.yaml#L518
[m2050]: export/f102/readable/application/pages/p00013.yaml#L282
[m2051]: export/f102/readable/application/pages/p00013.yaml#L346
[m2052]: export/f102/readable/application/pages/p00014.yaml#L3
[m2053]: export/f102/readable/application/pages/p00014.yaml#L43
[m2054]: export/f102/readable/application/pages/p00014.yaml#L92
[m2055]: export/f102/readable/application/pages/p00014.yaml#L131
[m2056]: export/f102/readable/application/pages/p00014.yaml#L183
[m2057]: export/f102/readable/application/pages/p00014.yaml#L243
[m2058]: export/f102/readable/application/pages/p00014.yaml#L303
[m2059]: export/f102/readable/application/pages/p00014.yaml#L363
[m2060]: export/f102/readable/application/pages/p00014.yaml#L423
[m2061]: export/f102/readable/application/pages/p00014.yaml#L487
[m2062]: export/f102/readable/application/pages/p00014.yaml#L544
[m2063]: export/f102/readable/application/pages/p00014.yaml#L602
[m2064]: export/f102/readable/application/pages/p00014.yaml#L628
[m2065]: export/f102/readable/application/pages/p00014.yaml#L665
[m2066]: export/f102/readable/application/pages/p00014.yaml#L698
[m2067]: export/f102/readable/application/pages/p00014.yaml#L760
[m2068]: export/f102/readable/application/pages/p00014.yaml#L773
[m2069]: export/f102/readable/application/pages/p00014.yaml#L795
[m2070]: export/f102/readable/application/pages/p00014.yaml#L732
[m2071]: export/f102/readable/application/pages/p00014.yaml#L748
[m2072]: export/f102/readable/application/pages/p00014.yaml#L462
[m2073]: export/f102/readable/application/pages/p00015.yaml#L3
[m2074]: export/f102/readable/application/pages/p00015.yaml#L40
[m2075]: export/f102/readable/application/pages/p00015.yaml#L161
[m2076]: export/f102/readable/application/pages/p00015.yaml#L168
[m2077]: export/f102/readable/application/pages/p00015.yaml#L209
[m2078]: export/f102/readable/application/pages/p00015.yaml#L250
[m2079]: export/f102/readable/application/pages/p00015.yaml#L295
[m2080]: export/f102/readable/application/pages/p00015.yaml#L340
[m2081]: export/f102/readable/application/pages/p00015.yaml#L381
[m2082]: export/f102/readable/application/pages/p00015.yaml#L465
[m2083]: export/f102/readable/application/pages/p00015.yaml#L509
[m2084]: export/f102/readable/application/pages/p00015.yaml#L541
[m2085]: export/f102/readable/application/pages/p00015.yaml#L557
[m2086]: export/f102/readable/application/pages/p00016.yaml#L3
[m2087]: export/f102/readable/application/pages/p00016.yaml#L43
[m2088]: export/f102/readable/application/pages/p00016.yaml#L92
[m2089]: export/f102/readable/application/pages/p00016.yaml#L131
[m2090]: export/f102/readable/application/pages/p00016.yaml#L183
[m2091]: export/f102/readable/application/pages/p00016.yaml#L247
[m2092]: export/f102/readable/application/pages/p00016.yaml#L309
[m2093]: export/f102/readable/application/pages/p00016.yaml#L371
[m2094]: export/f102/readable/application/pages/p00016.yaml#L435
[m2095]: export/f102/readable/application/pages/p00016.yaml#L491
[m2096]: export/f102/readable/application/pages/p00016.yaml#L544
[m2097]: export/f102/readable/application/pages/p00016.yaml#L598
[m2098]: export/f102/readable/application/pages/p00016.yaml#L632
[m2099]: export/f102/readable/application/pages/p00016.yaml#L666
[m2100]: export/f102/readable/application/pages/p00016.yaml#L692
[m2101]: export/f102/readable/application/pages/p00016.yaml#L729
[m2102]: export/f102/readable/application/pages/p00016.yaml#L763
[m2103]: export/f102/readable/application/pages/p00016.yaml#L826
[m2104]: export/f102/readable/application/pages/p00016.yaml#L839
[m2105]: export/f102/readable/application/pages/p00016.yaml#L861
[m2106]: export/f102/readable/application/pages/p00016.yaml#L879
[m2107]: export/f102/readable/application/pages/p00016.yaml#L904
[m2108]: export/f102/readable/application/pages/p00016.yaml#L930
[m2109]: export/f102/readable/application/pages/p00016.yaml#L798
[m2110]: export/f102/readable/application/pages/p00016.yaml#L814
[m2111]: export/f102/readable/application/pages/p00016.yaml#L222
[m2112]: export/f102/readable/application/pages/p00016.yaml#L409
[m2113]: export/f102/readable/application/pages/p00017.yaml#L3
[m2114]: export/f102/readable/application/pages/p00017.yaml#L40
[m2115]: export/f102/readable/application/pages/p00017.yaml#L83
[m2116]: export/f102/readable/application/pages/p00018.yaml#L3
[m2117]: export/f102/readable/application/pages/p00018.yaml#L40
[m2118]: export/f102/readable/application/pages/p00018.yaml#L83
[m2119]: export/f102/readable/application/pages/p00018.yaml#L126
[m2120]: export/f102/readable/application/pages/p00018.yaml#L145
[m2121]: export/f102/readable/application/pages/p00018.yaml#L190
[m2122]: export/f102/readable/application/pages/p00018.yaml#L235
[m2123]: export/f102/readable/application/pages/p00018.yaml#L280
[m2124]: export/f102/readable/application/pages/p00018.yaml#L325
[m2125]: export/f102/readable/application/pages/p00018.yaml#L369
[m2126]: export/f102/readable/application/pages/p00018.yaml#L388
[m2127]: export/f102/readable/application/pages/p00018.yaml#L428
[m2128]: export/f102/readable/application/pages/p00018.yaml#L468
[m2129]: export/f102/readable/application/pages/p00018.yaml#L508
[m2130]: export/f102/readable/application/pages/p00018.yaml#L548
[m2131]: export/f102/readable/application/pages/p00018.yaml#L586
[m2132]: export/f102/readable/application/pages/p00018.yaml#L696
[m2133]: export/f102/readable/application/pages/p00018.yaml#L713
[m2134]: export/f102/readable/application/pages/p00018.yaml#L730
[m2135]: export/f102/readable/application/pages/p00018.yaml#L747
[m2136]: export/f102/readable/application/pages/p00018.yaml#L764
[m2137]: export/f102/readable/application/pages/p00018.yaml#L781
[m2138]: export/f102/readable/application/pages/p00018.yaml#L798
[m2139]: export/f102/readable/application/pages/p00018.yaml#L818
[m2140]: export/f102/readable/application/pages/p00018.yaml#L835
[m2141]: export/f102/readable/application/pages/p00018.yaml#L852
[m2142]: export/f102/readable/application/pages/p00018.yaml#L872
[m2143]: export/f102/readable/application/pages/p00018.yaml#L889
[m2144]: export/f102/readable/application/pages/p00018.yaml#L907
[m2145]: export/f102/readable/application/pages/p00018.yaml#L925
[m2146]: export/f102/readable/application/pages/p00018.yaml#L955
[m2147]: export/f102/readable/application/pages/p00018.yaml#L1021
[m2148]: export/f102/readable/application/pages/p00018.yaml#L1037
[m2149]: export/f102/readable/application/pages/p00018.yaml#L1052
[m2150]: export/f102/readable/application/pages/p00018.yaml#L159
[m2151]: export/f102/readable/application/pages/p00018.yaml#L205
[m2152]: export/f102/readable/application/pages/p00018.yaml#L249
[m2153]: export/f102/readable/application/pages/p00018.yaml#L294
[m2154]: export/f102/readable/application/pages/p00018.yaml#L344
[m2155]: export/f102/readable/application/pages/p00018.yaml#L442
[m2156]: export/f102/readable/application/pages/p00018.yaml#L566
[m2157]: export/f102/readable/application/pages/p00018.yaml#L994
[m2158]: export/f102/readable/application/pages/p00019.yaml#L3
[m2159]: export/f102/readable/application/pages/p00019.yaml#L43
[m2160]: export/f102/readable/application/pages/p00019.yaml#L125
[m2161]: export/f102/readable/application/pages/p00019.yaml#L139
[m2162]: export/f102/readable/application/pages/p00019.yaml#L153
[m2163]: export/f102/readable/application/pages/p00019.yaml#L167
[m2164]: export/f102/readable/application/pages/p00019.yaml#L181
[m2165]: export/f102/readable/application/pages/p00019.yaml#L195
[m2166]: export/f102/readable/application/pages/p00019.yaml#L209
[m2167]: export/f102/readable/application/pages/p00019.yaml#L330
[m2168]: export/f102/readable/application/pages/p00019.yaml#L347
[m2169]: export/f102/readable/application/pages/p00019.yaml#L364
[m2170]: export/f102/readable/application/pages/p00019.yaml#L381
[m2171]: export/f102/readable/application/pages/p00019.yaml#L398
[m2172]: export/f102/readable/application/pages/p00019.yaml#L415
[m2173]: export/f102/readable/application/pages/p00019.yaml#L435
[m2174]: export/f102/readable/application/pages/p00019.yaml#L452
[m2175]: export/f102/readable/application/pages/p00019.yaml#L472
[m2176]: export/f102/readable/application/pages/p00019.yaml#L492
[m2177]: export/f102/readable/application/pages/p00019.yaml#L509
[m2178]: export/f102/readable/application/pages/p00019.yaml#L527
[m2179]: export/f102/readable/application/pages/p00019.yaml#L540
[m2180]: export/f102/readable/application/pages/p00019.yaml#L615
[m2181]: export/f102/readable/application/pages/p00019.yaml#L632
[m2182]: export/f102/readable/application/pages/p00019.yaml#L652
[m2183]: export/f102/readable/application/pages/p00019.yaml#L669
[m2184]: export/f102/readable/application/pages/p00019.yaml#L686
[m2185]: export/f102/readable/application/pages/p00019.yaml#L766
[m2186]: export/f102/readable/application/pages/p00019.yaml#L783
[m2187]: export/f102/readable/application/pages/p00019.yaml#L800
[m2188]: export/f102/readable/application/pages/p00019.yaml#L818
[m2189]: export/f102/readable/application/pages/p00019.yaml#L847
[m2190]: export/f102/readable/application/pages/p00019.yaml#L887
[m2191]: export/f102/readable/application/pages/p00019.yaml#L965
[m2192]: export/f102/readable/application/pages/p00019.yaml#L982
[m2193]: export/f102/readable/application/pages/p00019.yaml#L999
[m2194]: export/f102/readable/application/pages/p00019.yaml#L1074
[m2195]: export/f102/readable/application/pages/p00019.yaml#L1091
[m2196]: export/f102/readable/application/pages/p00019.yaml#L1111
[m2197]: export/f102/readable/application/pages/p00019.yaml#L1128
[m2198]: export/f102/readable/application/pages/p00019.yaml#L1145
[m2199]: export/f102/readable/application/pages/p00019.yaml#L1187
[m2200]: export/f102/readable/application/pages/p00019.yaml#L1229
[m2201]: export/f102/readable/application/pages/p00019.yaml#L1259
[m2202]: export/f102/readable/application/pages/p00019.yaml#L1289
[m2203]: export/f102/readable/application/pages/p00019.yaml#L1319
[m2204]: export/f102/readable/application/pages/p00019.yaml#L1368
[m2205]: export/f102/readable/application/pages/p00019.yaml#L1398
[m2206]: export/f102/readable/application/pages/p00019.yaml#L1457
[m2207]: export/f102/readable/application/pages/p00019.yaml#L1483
[m2208]: export/f102/readable/application/pages/p00019.yaml#L1509
[m2209]: export/f102/readable/application/pages/p00019.yaml#L1537
[m2210]: export/f102/readable/application/pages/p00019.yaml#L1563
[m2211]: export/f102/readable/application/pages/p00019.yaml#L1601
[m2212]: export/f102/readable/application/pages/p00019.yaml#L1639
[m2213]: export/f102/readable/application/pages/p00019.yaml#L1677
[m2214]: export/f102/readable/application/pages/p00019.yaml#L2081
[m2215]: export/f102/readable/application/pages/p00019.yaml#L2114
[m2216]: export/f102/readable/application/pages/p00019.yaml#L2140
[m2217]: export/f102/readable/application/pages/p00019.yaml#L2166
[m2218]: export/f102/readable/application/pages/p00019.yaml#L2192
[m2219]: export/f102/readable/application/pages/p00019.yaml#L2218
[m2220]: export/f102/readable/application/pages/p00019.yaml#L1716
[m2221]: export/f102/readable/application/pages/p00019.yaml#L1732
[m2222]: export/f102/readable/application/pages/p00019.yaml#L1747
[m2223]: export/f102/readable/application/pages/p00019.yaml#L1770
[m2224]: export/f102/readable/application/pages/p00019.yaml#L1785
[m2225]: export/f102/readable/application/pages/p00019.yaml#L1801
[m2226]: export/f102/readable/application/pages/p00019.yaml#L1816
[m2227]: export/f102/readable/application/pages/p00019.yaml#L1833
[m2228]: export/f102/readable/application/pages/p00019.yaml#L1848
[m2229]: export/f102/readable/application/pages/p00019.yaml#L1863
[m2230]: export/f102/readable/application/pages/p00019.yaml#L1886
[m2231]: export/f102/readable/application/pages/p00019.yaml#L1909
[m2232]: export/f102/readable/application/pages/p00019.yaml#L1933
[m2233]: export/f102/readable/application/pages/p00019.yaml#L1949
[m2234]: export/f102/readable/application/pages/p00019.yaml#L1965
[m2235]: export/f102/readable/application/pages/p00019.yaml#L1987
[m2236]: export/f102/readable/application/pages/p00019.yaml#L2002
[m2237]: export/f102/readable/application/pages/p00019.yaml#L2018
[m2238]: export/f102/readable/application/pages/p00019.yaml#L2029
[m2239]: export/f102/readable/application/pages/p00019.yaml#L2050
[m2240]: export/f102/readable/application/pages/p00019.yaml#L2065
[m2241]: export/f102/readable/application/pages/p00021.yaml#L3
[m2242]: export/f102/readable/application/pages/p00021.yaml#L40
[m2243]: export/f102/readable/application/pages/p00021.yaml#L83
[m2244]: export/f102/readable/application/pages/p00021.yaml#L127
[m2245]: export/f102/readable/application/pages/p00021.yaml#L146
[m2246]: export/f102/readable/application/pages/p00021.yaml#L189
[m2247]: export/f102/readable/application/pages/p00021.yaml#L234
[m2248]: export/f102/readable/application/pages/p00021.yaml#L279
[m2249]: export/f102/readable/application/pages/p00021.yaml#L324
[m2250]: export/f102/readable/application/pages/p00021.yaml#L369
[m2251]: export/f102/readable/application/pages/p00021.yaml#L414
[m2252]: export/f102/readable/application/pages/p00021.yaml#L459
[m2253]: export/f102/readable/application/pages/p00021.yaml#L504
[m2254]: export/f102/readable/application/pages/p00021.yaml#L548
[m2255]: export/f102/readable/application/pages/p00021.yaml#L567
[m2256]: export/f102/readable/application/pages/p00021.yaml#L605
[m2257]: export/f102/readable/application/pages/p00021.yaml#L645
[m2258]: export/f102/readable/application/pages/p00021.yaml#L685
[m2259]: export/f102/readable/application/pages/p00021.yaml#L725
[m2260]: export/f102/readable/application/pages/p00021.yaml#L765
[m2261]: export/f102/readable/application/pages/p00021.yaml#L805
[m2262]: export/f102/readable/application/pages/p00021.yaml#L845
[m2263]: export/f102/readable/application/pages/p00021.yaml#L885
[m2264]: export/f102/readable/application/pages/p00021.yaml#L923
[m2265]: export/f102/readable/application/pages/p00021.yaml#L1046
[m2266]: export/f102/readable/application/pages/p00021.yaml#L1058
[m2267]: export/f102/readable/application/pages/p00021.yaml#L1086
[m2268]: export/f102/readable/application/pages/p00021.yaml#L1114
[m2269]: export/f102/readable/application/pages/p00021.yaml#L1143
[m2270]: export/f102/readable/application/pages/p00021.yaml#L1173
[m2271]: export/f102/readable/application/pages/p00021.yaml#L1238
[m2272]: export/f102/readable/application/pages/p00021.yaml#L1293
[m2273]: export/f102/readable/application/pages/p00021.yaml#L1309
[m2274]: export/f102/readable/application/pages/p00021.yaml#L1326
[m2275]: export/f102/readable/application/pages/p00021.yaml#L1343
[m2276]: export/f102/readable/application/pages/p00021.yaml#L1366
[m2277]: export/f102/readable/application/pages/p00021.yaml#L1388
[m2278]: export/f102/readable/application/pages/p00021.yaml#L1405
[m2279]: export/f102/readable/application/pages/p00021.yaml#L1420
[m2280]: export/f102/readable/application/pages/p00021.yaml#L1435
[m2281]: export/f102/readable/application/pages/p00021.yaml#L1452
[m2282]: export/f102/readable/application/pages/p00021.yaml#L1475
[m2283]: export/f102/readable/application/pages/p00021.yaml#L1497
[m2284]: export/f102/readable/application/pages/p00021.yaml#L1514
[m2285]: export/f102/readable/application/pages/p00021.yaml#L1529
[m2286]: export/f102/readable/application/pages/p00021.yaml#L1544
[m2287]: export/f102/readable/application/pages/p00021.yaml#L1561
[m2288]: export/f102/readable/application/pages/p00021.yaml#L1584
[m2289]: export/f102/readable/application/pages/p00021.yaml#L1606
[m2290]: export/f102/readable/application/pages/p00021.yaml#L1623
[m2291]: export/f102/readable/application/pages/p00021.yaml#L1638
[m2292]: export/f102/readable/application/pages/p00021.yaml#L1653
[m2293]: export/f102/readable/application/pages/p00021.yaml#L1669
[m2294]: export/f102/readable/application/pages/p00021.yaml#L1684
[m2295]: export/f102/readable/application/pages/p00021.yaml#L1699
[m2296]: export/f102/readable/application/pages/p00021.yaml#L1716
[m2297]: export/f102/readable/application/pages/p00021.yaml#L1731
[m2298]: export/f102/readable/application/pages/p00021.yaml#L165
[m2299]: export/f102/readable/application/pages/p00021.yaml#L204
[m2300]: export/f102/readable/application/pages/p00021.yaml#L248
[m2301]: export/f102/readable/application/pages/p00021.yaml#L294
[m2302]: export/f102/readable/application/pages/p00021.yaml#L339
[m2303]: export/f102/readable/application/pages/p00021.yaml#L383
[m2304]: export/f102/readable/application/pages/p00021.yaml#L428
[m2305]: export/f102/readable/application/pages/p00021.yaml#L473
[m2306]: export/f102/readable/application/pages/p00021.yaml#L523
[m2307]: export/f102/readable/application/pages/p00021.yaml#L585
[m2308]: export/f102/readable/application/pages/p00021.yaml#L619
[m2309]: export/f102/readable/application/pages/p00021.yaml#L699
[m2310]: export/f102/readable/application/pages/p00021.yaml#L739
[m2311]: export/f102/readable/application/pages/p00021.yaml#L903
[m2312]: export/f102/readable/application/pages/p00021.yaml#L1212
[m2313]: export/f102/readable/application/pages/p09999.yaml#L3
[m2314]: export/f102/readable/application/pages/p09999.yaml#L41
[m2315]: export/f102/readable/application/pages/p09999.yaml#L83
[m2316]: export/f102/readable/application/pages/p09999.yaml#L144
[m2317]: export/f102/readable/application/pages/p09999.yaml#L198
[m2318]: export/f102/readable/application/pages/p09999.yaml#L252
[m2319]: export/f102/readable/application/pages/p09999.yaml#L281
[m2320]: export/f102/readable/application/pages/p09999.yaml#L303
[m2321]: export/f102/readable/application/pages/p09999.yaml#L320
[m2322]: export/f102/readable/application/pages/p09999.yaml#L337
[m2323]: export/f102/readable/application/pages/p09999.yaml#L353
[m2324]: export/f102/readable/application/pages/p09999.yaml#L375
[m2325]: export/f102/readable/application/pages/p09999.yaml#L393
[m2326]: export/f102/readable/application/pages/p09999.yaml#L410
[m2327]: export/f102/readable/application/pages/p09999.yaml#L429
[m2328]: backend/src/main/java/com/tcs/hr/job/PurgeJob.java
[m2329]: backend/src/main/java/com/tcs/hr/job/PurgeService.java
[m2330]: sql/purge_tasks.sql#L1
[m2331]: export/f101/readable/application/shared_components/theme_42/universal_theme.yaml#L1

<!-- End generated component mapping -->

## Data migration

Do not load local demo data into a cutover environment. Start with a fresh,
approved PostgreSQL database and apply Flyway from V1 before loading; do not
baseline an existing database without schema verification. Compare staging
against [the schema](ddl/schema.sql), [schema decisions](docs/schema-decisions.md)
and [runtime migrations](backend/src/main/resources/db/migration/). The export
is metadata and does not supply production counts. Counts and row eligibility
must be filled from the approved source snapshot, not inferred from demo rows.

### What to move and in what order

| Order | Source → target | Rows and load notes | Count evidence |
|---|---|---|---|
| 1 | REGIONS → `regions` | All in-scope lookup rows; preserve keys. | Source ___ / staged ___ / target ___ |
| 2 | COUNTRIES → `countries` | All in-scope lookup rows after region keys. | Source ___ / staged ___ / target ___ |
| 3 | LOCATIONS → `locations` | All in-scope locations after countries. | Source ___ / staged ___ / target ___ |
| 4 | JOBS → `jobs` | All in-scope job codes; preserve codes and exact salary values. | Source ___ / staged ___ / target ___ |
| 5 | DEPARTMENTS → `departments` | Load location-linked rows with manager IDs temporarily null; retain those source values in staging. | Source ___ / staged ___ / target ___ |
| 6 | EMPLOYEES → `employees` | Load after departments and jobs; insert manager-first or stage employee manager IDs and initially load them null. Restore employee and department managers once employee keys exist; verify both relationships. | Source ___ / staged ___ / target ___ |
| 7 | JOB_HISTORY → `job_history` | All in-scope history after employees, jobs and departments. | Source ___ / staged ___ / target ___ |
| 8 | REQUESTS → `requests` | Load eligible rows after employees, preserving source IDs and approved statuses. Reject unknown status/time mappings for disposition rather than silently defaulting or firing new submissions. | Source ___ / staged ___ / target ___ |
| After base load | `EMP_HIERARCHY_VIEW`, `JOB_DETAILS_VIEW` | Do not copy view rows; PostgreSQL recomputes them. Compare against Oracle when available; calculations are PROPOSED (A5/A18). | Compare keyed results and aggregates |
| Separate | APEX users and ACL assignments → `app_users` | Provision approved named accounts and role/approver mapping (A2/A10); no APEX password hashes or dev accounts. | Approved roster ___ / provisioned ___ |
| Separate | No direct source → `request_transitions` | Flyway V2 supplies the target rules; verify v1.3 and sign-off, no Oracle row import. | Compare configured transitions against active YAML |
| Separate | APEX engine → `workflow_instances`, `workflow_activities`, `workflow_variables`, `workflow_audit`, `tasks`, `task_parameters`, `task_comments`, `task_history`, `task_potential_owner_overrides`, `request_transition_history` | These are target runtime records, not a direct Oracle engine dump. No supported converter is present. Agree to drain in-flight cases, keep them in a read-only Oracle archive, or design and rehearse an explicit conversion before switching; a copied REQUESTS status does not create live tasks or history. | Record source cases/archive, accepted exclusions and target counts explicitly |

Obtain a transaction-consistent, access-controlled source snapshot with the
Oracle DBA (record the SCN or snapshot identifier, NLS settings and export
time). Extract only the approved column list, retaining source keys and a
rejected-row ledger. Stage in protected storage; no dumps or HR/salary detail
in Git or PR logs. Verify nulls, uniqueness, numeric ranges and orphaned keys
before the transactional load; leave PostgreSQL constraints enabled.

### Types, identity, time and text

- Map Oracle `NUMBER` to the target integer/bigint keys or exact `numeric`
  amounts as defined in the DDL. Check ranges, decimal precision and scale;
  never use binary floating point or the Quick Edit display mask for salaries.
- Map `VARCHAR2` to the declared `varchar(n)`, and CLOB/unbounded content
  to `text` where a target field exists. Export UTF-8, use a UTF-8 PostgreSQL
  database and client, and verify multibyte names, accents and case. Resolve
  Oracle empty-string-as-null and byte vs character length semantics explicitly;
  do not trim or replace user values silently.
- Oracle `DATE` can include a time: preserve business dates (`hire_date`,
  history dates, leave start/end) as dates after checking for meaningful time
  fractions. For request audit fields, preserve wall-time seconds in
  `timestamp(0) without time zone` under a DBA-approved source time-zone and
  DST policy; do not relabel naive values as UTC. For target runtime instants,
  capture the original zone/offset and convert unambiguously if a separate
  import is approved. Use ISO-8601 interchange rather than NLS display masks.
- Preserve explicit source IDs in the four GENERATED ALWAYS columns using
  `INSERT … OVERRIDING SYSTEM VALUE` in the loader for `locations.location_id`,
  `departments.department_id`, `employees.employee_id`, and
  `requests.request_id`. After load and before opening writes, reseed each
  owned identity sequence under exclusive migration access. For a non-empty
  table use its loaded maximum with `is_called=true`; for an empty table
  leave a fresh sequence at its defined start (or explicitly restart there).
  Example for non-empty employees, repeated with the other pairs:

  ```sql
  SELECT setval(pg_get_serial_sequence('public.employees', 'employee_id'),
                max(employee_id), true)
  FROM public.employees
  HAVING count(*) > 0;
  ```

  Verify future inserts allocate beyond imported maxima in rehearsal.
  Sequence mutations are not rolled back with transaction failure; recheck
  after any retry. No sequence reseed is needed for unchanged natural keys.

### Reconcile and handle purge

- Record source snapshot counts, staged counts, rejects/exclusions and final
  target counts for every table above, including counts by request status
  and null/duplicate/foreign-key checks. Explain each difference before sign-off.
- Compute SHA-256 from the same canonical, ordered extract of agreed retained
  columns on both databases: order by approved key (use full canonical row
  order retaining duplicates for keyless history), UTF-8, a distinct null
  representation, same field escaping, ISO dates, agreed timestamps and
  exact numeric normalization. Compare per-table and per-key-range hashes;
  investigate mismatches by key, never by comparing engine-native dump bytes.
  Omit only documented target-generated fields. Retain signed evidence securely.
- [`purge_tasks.sql`](sql/purge_tasks.sql) removes f101 development workflow
  instances and **deletes all REQUESTS**, then commits. No schedule is exported
  (A11). Ask the DBA to verify and suspend any legacy invocation before
  the final snapshot/load, and keep `PURGE_ENABLED=false` on the target.
  Archive or exclude development records only under a separately approved
  retention plan; do not execute the purge as a pre-migration cleanup. If an
  owner explicitly authorizes a destructive purge, agree the timing and count
  baseline first and back up; do not enable the target equivalent by default.

## Cutover checklist

### Pre-cutover and entry gates

- [ ] **Owner: [release lead]** — Approve scope (A1), freeze window, communications,
  an explicit go/no-go checkpoint, downtime/RPO/RTO and rollback deadline: ___.
- [ ] **Owner: [DBA]** — Capture the last rehearsal ID, duration, per-table counts,
  hashes and identity checks, unresolved exceptions, restore rehearsal and result: ___.
- [ ] **Owner: [HR / IAM / security]** — Approve production APEX account-to-target
  mapping, role and named approver assignments (A2/A10), provisioning and
  revocation procedure, public reads and P22 salary access (A7/A19). No dev seed.
- [ ] **Owner: [workflow owner]** — Approve active version, initiator policy,
  and each outstanding request's disposition, including access to historical
  engine evidence; no unresolved live approval may be silently orphaned.
- [ ] **Owner: [business owners and QA]** — Review every context/unmapped/blocked
  cutover-relevant construct, tier 3 flows, proposed views and other known gaps.
  Record accepted deviations and approvals.
- [ ] **Owner: [operations]** — Verify deployable artifact versions, environment
  configuration/secret store, API routing, access controls, monitoring,
  rollback switch and operational owners.

### Freeze, final load and switch

- [ ] **Owner: [release lead / DBA]** — Freeze APEX writes and concurrent jobs
  (including any purge), drain or record in-flight activity. Take the final
  verified Oracle backup and target restore point; record snapshot ID,
  timestamp, backup location and restore access.
- [ ] **Owner: [DBA]** — Extract the frozen snapshot; load the reviewed migration,
  fix links, reseed identities and reconcile counts/hashes and process disposition.
  Do not proceed with unknown differences or unapproved exclusions.
- [ ] **Owner: [QA / IAM]** — Before routing traffic, use approved smoke fixtures
  and record results for each role:
  - **EMPLOYEE:** sign in; create/edit a fixture request, verify list filter,
    sort and page, submit a manual-review request and confirm the task
    and workflow console cannot be acted on without the requisite access.
  - **MANAGER:** sign in as an approved task participant, find the test task,
    claim and approve or reject, verify request status and history; confirm
    a nonparticipant cannot access another task.
  - **ADMIN:** sign in, inspect workflow instance, variables and activity
    audit; exercise an owner-approved console action on a fixture, not live data.
  - **Anonymous:** verify the approved public/read policy and that writes
    and protected resources are denied, particularly Quick Edit salary writes.
- [ ] **Owner: [release lead]** — Collect DBA, IAM/security, HR/workflow,
  QA and operations sign-offs, with timestamps and evidence links: ___.
  Only then switch traffic, enable target writes and leave Oracle read-only.

### Rollback and monitoring

- [ ] **Owner: [release lead / DBA]** — Abort before switch on reconciliation,
  smoke, authorization or workflow failure. After switch, stop target writes
  first; capture the target delta and queue before redirecting. DBA and HR
  must approve reconciliation or controlled replay of any target writes to
  avoid silent loss or duplicate approvals. Restore/reroute to the last
  approved consistent Oracle state; verify backups, role smoke and old job
  settings before resuming. Do not allow simultaneous writes.
- [ ] **Owner: [operations]** — After switch, monitor health, latency, 4xx/5xx
  and login/403 rates, PostgreSQL locks/constraints, workflow exceptions,
  stale/unowned tasks, and purge configuration/logs. Compare row deltas and
  workflow outcomes with approved expectations. Confirm alert thresholds,
  escalation contacts and monitoring window: ___.
- [ ] **Owner: [HR / release lead]** — Sign off on reconciliation, backlog,
  access and monitoring at end of window; record the decision on legacy
  archive/retention. No Oracle decommissioning is authorized by this phase.

## Known gaps and assumptions

Canonical details and export line citations are in [DISCOVERY.md §11](DISCOVERY.md#11-assumptions-and-open-questions).
The following decisions remain with the indicated owners.

| IDs | Open decision / deviation | Owner |
|---|---|---|
| A1, A7 | f101 (22 pages, 16 public) vs f102 (19 pages, login required outside login); confirm baseline and permit/deny anonymous HR/salary reads. | [Product / security] |
| A2, A10, A19 | Approve Admin/User ACL and named approver mapping to target roles, production account provisioning, and P22 authenticated writes including salary. | [HR / IAM] |
| A3, A4 | Approve reconstructed HR and REQUESTS types, keys, constraints and audit ownership; no Oracle table DDL was supplied. | [DBA / HR] |
| A5, A18 | Owner allowed reconstruction; Job Details count/min/average/max salary and Employee Hierarchy projections/traversal are **PROPOSED** pending review. | [DBA / HR] |
| A6 | Confirm unused f101 JWT sentry `validate_token` need not be migrated. Spring Security JWT is not that Oracle function. | [Security] |
| A8, A9 | Confirm active f101 1.3 duration rule vs f102 1.1 and the engine's task outcome values. Development versions are not the baseline. | [Workflow owner] |
| A11 | Approve purge retention, scope and any scheduling; port is disabled by default. | [DBA / data owner] |
| A12, A13 | Review engine actions/participant scope and runtime tables replacing APEX APIs/dictionary views. Renew Task remains blocked; no equivalent API or expired/errored task flow. | [Workflow owner] |
| A14 | Confirm chart year window and source/handling of seed dates. | [HR analytics] |
| A15, A16 | Confirm no new request date/overlap restrictions and agree on deletion and related workflow retention. | [HR / workflow owner] |
| A17 | Task definition says initiator cannot complete; Manual Approval activity says they can. Port assumes No; confirm effective Oracle behavior. | [Workflow owner] |
| A20 (Phase 1) | P3 requires first name, salary and department; P22 doesn't. Keep PostgreSQL columns nullable and enforce P3 requiredness in P3 only, pending approval. | [HR / DBA] |
| A20 (Phase 2), A28 | A20 **resolved**: pass through the error raised by the guard/DB like APEX `#SQLERRM_TEXT#`. Exact guard/transition diagnostics remain proposed under A28. | [Workflow owner] |
| A21, A27, A30, A38, A40 | Confirm deployed APEX required/lost-update/login/delete/format messages and translations; decide Remember username flag and local-storage behavior. | [UX / security] |
| A22, A23, A24, A25, A26, A29, A31 | Approve target-only task, workflow, transport and authentication/authorization diagnostics or provide deployed equivalents. | [API / workflow owner] |
| A32, A33 | Decide token renewal (memory-only JWT currently requires re-login) and API request-level action capabilities (currently linked, participant-scoped task actions). | [API / security] |
| A34, A37 | Decide API metadata for relative filter presets/task types and removable-participant LOV. | [API / workflow owner] |
| A35, A36, A39, A41 | Approve alternate chart/map/calendar/activity rendering, staged Quick Edit, Redwood Light SCSS tokens, and request transition history labels. | [UX / HR] |

Oracle engine-generated task records, APEX automatic form/grid DML and
session/cache handling, Universal Theme templates, Oracle map service, and
Oracle `CONNECT BY` do not move as-is. The target uses runtime tables and a
workflow state machine, transactional services and reactive forms, Angular
routing and JWT, SCSS, a coordinate plot, and recursive PostgreSQL traversal,
respectively. These substitutions are not proof of full Oracle runtime parity.
