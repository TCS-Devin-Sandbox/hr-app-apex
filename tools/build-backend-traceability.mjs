import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const manifestPath = 'docs/migration-manifest.json';
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const paths = Object.fromEntries(['main', 'test'].flatMap(scope => {
  const root = `backend/src/${scope}/java`;
  return readdirSync(root, { recursive: true }).filter(p => p.endsWith('.java'))
    .map(p => [p.split('/').at(-1).slice(0, -5), `${root}/${p}`]);
}));
const pages = {
  1: ['DashboardController', 'DashboardIT'],
  2: ['EmployeeController', 'EmployeeIT'],
  3: ['EmployeeController EmployeeRequest', 'EmployeeIT EmployeeRequestTest'],
  4: ['EmployeeController', 'EmployeeDetailsIT', 'A18'],
  5: ['EmployeeController', 'EmployeeDetailsIT'],
  6: ['DepartmentController', 'DepartmentIT'],
  7: ['TaskController', 'TaskIT TaskPolicyTest', 'A2 A10 A12 A13 A17 A20'],
  8: ['JobController', 'JobIT', 'A5'],
  9: ['ChartsController', 'DashboardIT'],
  10: ['DashboardController', 'DrillDownIT'],
  11: ['LocationController', 'LocationIT'],
  13: ['DepartmentController DepartmentDtos', 'DepartmentIT', 'A21'],
  14: ['LocationController LocationDtos', 'LocationIT', 'A21'],
  15: ['RequestController', 'RequestIT'],
  16: ['RequestController RequestInput WorkflowService', 'RequestIT', 'A4 A8 A20 A21'],
  17: ['CalendarController', 'CalendarIT'],
  18: ['WorkflowController', 'WorkflowIT', 'A2 A13'],
  19: ['WorkflowController', 'WorkflowIT', 'A2 A12 A13'],
  21: ['TaskController', 'TaskIT', 'A2 A13'],
  22: ['EmployeeController EmployeeGridRow', 'EmployeeBatchIT EmployeeIT', 'A19 A20 A21'],
  9999: ['AuthController', 'AuthIT', 'A2'],
};
const taskOperations = /^P7\.(request-information|submit-information|invite-participant|remove-participant|remove-participaint|update-parameter)$/;
const uiOnly = /close-dialog|set-success-message|username-cookie|clear-page-s-cache|^THEME/;
const workflow = ['WorkflowService TransitionTable', 'RequestIT TaskIT WorkflowRulesTest TransitionTableTest', 'A1 A8 A17 A20'];
const lov = ['LookupController', 'LookupIT', 'A13'];
const deviation = {
  'P4.page': 'Hierarchy rebuilt from base rows (A18).',
  'P8.page': 'Uses the proposed reconstructed view (A5).',
  'P8.job-titles-grid': 'Uses the proposed reconstructed view (A5).',
  'JOB.purge-tasks': 'Transactional scheduled job, disabled by default; no scheduling metadata in source (A11/A13).',
  'AUTHN.oracle-apex-accounts': 'BCrypt account storage and stateless Spring Security JWT replace APEX Accounts.',
  'AUTHN.jwt': 'Spring JWT issuer replaces the unused APEX sentry.',
};
function classify(u) {
  const page = u.id.match(/^P(\d+)\./)?.[1];
  if (uiOnly.test(u.id) || page === '0') return [null, 'Frontend presentation / APEX session UI only.'];
  if (u.id === 'P7.renew-task') return [null, 'Pending: no Expired/Errored task lifecycle or renewal deadline in the active definition (A12).'];
  if (taskOperations.test(u.id)) return [['TaskController TaskService TaskPolicy', 'TaskIT', 'A2 A10 A12 A20'],
    'Exported operation with application-side guards and persistence; no APEX runtime (A12).'];
  if (u.id.startsWith('WF.') && /version-(1-4|1-2|1-1)$/.test(u.id)) {
    return [null, 'Not ported: f101 active 1.3 is the baseline (A1/A8).'];
  }
  if (page) return [pages[page], deviation[u.id]];
  if (u.id.startsWith('WF.') || u.id.startsWith('TASK.')) return [workflow, 'Spring state machine and target runtime storage replace APEX engine (A8/A13).'];
  if (u.id.startsWith('JOB.')) return [['PurgeJob PurgeService', 'PurgeIT', 'A11 A13'], deviation[u.id]];
  if (u.id.startsWith('AUTHZ.')) return [['SecurityConfig', 'SecurityWiringIT', 'A2'], 'Roles mapped to cumulative target roles (A2).'];
  if (u.id === 'AUTHN.no-authentication') return [['SecurityConfig', 'SecurityWiringIT', 'A7'], 'Public routes limited to the f101 public reads (A7/A19).'];
  if (u.id.startsWith('AUTHN.')) return [['AuthController SecurityConfig', 'AuthIT SecurityWiringIT', 'A2 A6'], deviation[u.id]];
  if (u.id.startsWith('LOV.')) {
    if (/workflow-console|unified-task-list/.test(u.id)) {
      const task = u.id.includes('unified-task-list');
      return [[task ? 'TaskController' : 'WorkflowController', task ? 'TaskIT' : 'WorkflowIT', 'A13'],
        'Server exposes report filters rather than Oracle engine LOV queries (A13).'];
    }
    return [lov];
  }
  if (u.id.startsWith('LIST.')) return [['MeController', 'MeIT'], 'Role-filtered navigation descriptor; rendering is frontend only.'];
  throw Error(`Unclassified unit: ${u.id}`);
}

const unitsBySource = new Map();
const rows = [];
const esc = text => String(text ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
for (const u of manifest.units) {
  const [targets, note] = classify(u);
  const mark = targets ? (note ? '⚠️' : '✅') : (u.id === 'P7.renew-task' || u.id.startsWith('WF.') ? '❌' : '➖');
  const detail = note ?? 'Backend behavior available; rendering stays in the frontend.';
  if (targets) {
    const [java, tests, ids = ''] = targets;
    const resolve = names => names.split(' ').map(name => paths[name] ?? (() => { throw Error(name); })());
    u.status = 'generated';
    u.javaTargets = resolve(java);
    u.tests = resolve(tests);
    u.openQuestions = [...new Set([...u.openQuestions, ...ids.split(' ').filter(Boolean)])];
  }
  for (const s of u.sources ?? [u.source]) unitsBySource.set(`${s.file}:${s.line}`, { id: u.id, mark, detail });
  rows.push(`| ${u.id} | ${u.source.file}:${u.source.line} | ${mark} | ${esc(detail)} |`);
}
const inventory = [];
for (const app of ['f101', 'f102']) {
  const { rows: constructs } = JSON.parse(readFileSync(`docs/analysis/raw/${app}.json`, 'utf8'));
  for (const c of constructs) {
    const source = `${c.file}:${c.line}`;
    const exact = unitsBySource.get(source);
    const context = c.page ? `P${c.page}.page` : '—';
    const presentation = /^(theme|region\.(axis|series|saved-report)|static-file|dynamic-action|button|breadcrumb|list\.entry|plugin)/.test(c.kind);
    const baseline = app === 'f102';
    const status = exact?.mark ?? (presentation ? '➖' : '—');
    const detail = exact?.detail ?? (presentation ? 'Presentation only.' :
      baseline ? 'Comparison source; no independent f102 port (A1).' : 'See parent unit; no independent backend target verified.');
    inventory.push(`| ${source} | ${esc(c.kind)} | ${esc(c.name)} | ${exact?.id ?? context} | ${status} | ${esc(detail)} |`);
  }
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
writeFileSync('docs/TRACEABILITY.md', [
  '# Backend traceability', '',
  '✅ Backend implemented; ➖ frontend only; ⚠️ implemented with a deviation; ❌ not ported; — not independently verified.',
  'The f101 baseline and outstanding decisions are documented in DISCOVERY.md. A page target is not proof of coverage for every child construct.', '',
  '| Manifest unit | Source | Status | Behavior / deviation |',
  '|---|---|---|---|', ...rows, '',
  '## Export inventory', '',
  '| Source | Construct | Name | Manifest context | Status | Behavior / deviation |',
  '|---|---|---|---|---|---|', ...inventory, '',
].join('\n'));
