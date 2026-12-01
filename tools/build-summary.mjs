#!/usr/bin/env node
// Builds docs/SUMMARY.html from the manifests, the raw export dump and docs/summary-data.json.
// Usage: node tools/build-summary.mjs [--check]
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const out = 'docs/SUMMARY.html';
const check = process.argv.includes('--check');
const fail = [];

const data = json('docs/summary-data.json');
const be = json('docs/migration-manifest.json');
const fe = json('docs/fe-manifest.json');

function kinds(app) {
  const counts = {};
  const lines = read(`docs/analysis/raw/${app}.tsv`).split('\n').slice(1).filter(Boolean);
  for (const l of lines) { const k = l.split('\t')[3]; counts[k] = (counts[k] || 0) + 1; }
  return counts;
}
const k101 = kinds('f101'), k102 = kinds('f102');

const migrations = ['V1__init_schema.sql', 'V2__runtime_and_transitions.sql', 'V3__task_operations.sql']
  .map((f) => read(`backend/src/main/resources/db/migration/${f}`)).join('\n');
const tables = [...migrations.matchAll(/CREATE TABLE (?:IF NOT EXISTS )?([a-z_]+)/g)].map((m) => m[1]);
const views = [...migrations.matchAll(/CREATE (?:OR REPLACE )?VIEW ([a-z_]+)/g)].map((m) => m[1]);
const appTables = [...read('ddl/schema.sql').matchAll(/CREATE TABLE ([a-z_]+)/g)].map((m) => m[1]);
const v2 = read('backend/src/main/resources/db/migration/V2__runtime_and_transitions.sql');
const seed = v2.slice(v2.indexOf('INSERT INTO request_transitions'));
const transitions = [...seed.slice(0, seed.indexOf(';')).matchAll(/^\s*\((NULL|'[^']*'),\s*'([^']*)'/gm)];
const statuses = new Set(transitions.flatMap((m) => [m[1], `'${m[2]}'`]).filter((s) => s !== 'NULL'));
const contract = read('docs/api-contract.md');
const endpoints = contract.split('\n').filter((l) => /^\|\s*(GET|POST|PUT|PATCH|DELETE)\s/.test(l)).length;
function walk(dir, acc = []) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(p, acc); else if (p.endsWith('.ts') && !p.endsWith('.spec.ts')) acc.push(p);
  }
  return acc;
}
const ngComponents = walk('frontend/src/app').filter((p) => /@Component\(/.test(read(p))).length;
const javaClasses = walk2('backend/src/main/java');
function walk2(dir, acc = []) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) walk2(p, acc); else if (p.endsWith('.java')) acc.push(p);
  }
  return acc;
}
const controllers = javaClasses.filter((p) => p.includes('/controller/')).length;

const beCount = (s) => be.units.filter((u) => u.status === s).length;
const feCount = (s) => fe.units.filter((u) => u.status === s).length;
const kindCount = (k) => be.units.filter((u) => u.kind === k).length;
const kindStatus = (k, s) => be.units.filter((u) => u.kind === k && u.status === s).length;
const beById = new Map(be.units.map((u) => [u.id, u]));
const feKindStatus = (k, s) => fe.units.filter((u) => u.status === s && (u.backendUnits || []).some((b) => beById.get(b)?.kind === k)).length;
const migLines = read('MIGRATION.md').split('\n');
const daRows = migLines.filter((l) => l.includes('| dynamic-action:') && !l.includes('| Reference only |'));
const daActRows = migLines.filter((l) => l.includes('| dynamic-action.action:') && !l.includes('| Reference only |'));
const daCited = daRows.filter((l) => !l.includes('| Page context |')).length;
const daCtx = daRows.filter((l) => l.includes('| Page context |')).length;
const daActCited = daActRows.filter((l) => !l.includes('| Page context |')).length;
const daActCtx = daActRows.filter((l) => l.includes('| Page context |')).length;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const badge = (s, raw) => `<span class="b b-${s}">${esc(s)}</span>${raw && raw !== s ? ` <small>(${esc(raw)})</small>` : ''}`;
const feDisplay = { implemented: 'generated', blocked: 'pending', reference: 'pending' };

const counts = [
  ['Pages', k101.page, k102.page, `${kindCount('page')} page units (${kindStatus('page', 'generated')} backend generated, ${kindStatus('page', 'pending')} pending; UI: ${feKindStatus('page', 'implemented')} implemented); ${ngComponents} Angular components`],
  ['Processes', k101.process, k102.process, `${kindCount('process')} process units (${kindStatus('process', 'generated')} backend generated, ${kindStatus('process', 'pending')} pending; UI: ${feKindStatus('process', 'implemented')} implemented, ${feKindStatus('process', 'blocked')} blocked)`],
  ['Dynamic actions (actions)', `${k101['dynamic-action']} (${k101['dynamic-action.action']})`, `${k102['dynamic-action']} (${k102['dynamic-action.action']})`, `${daCited}/${daRows.length} f101 DAs (${daActCited}/${daActRows.length} actions) cited in Angular; ${daCtx} DAs (${daActCtx} actions) mapped as page context only (e.g. P5 Expand Tree has no tree-expand handler in employee-details.ts, which renders a flat list)`],
  ['Validations', k101.validation, k102.validation, 'Reactive form validators plus backend checks'],
  ['Regions (columns)', `${k101.region} (${k101['region.column']})`, `${k102.region} (${k102['region.column']})`, 'Angular page templates'],
  ['Items / buttons', `${k101.item} / ${k101.button}`, `${k102.item} / ${k102.button}`, 'Reactive form controls and actions'],
  ['LOVs', k101.lov, k102.lov, `${kindCount('lov')} LOV units (${kindStatus('lov', 'generated')} backend generated); GET /api/lovs, GET /api/lovs/{name}`],
  ['Workflows / versions', `${k101.workflow} / ${k101['workflow.version']}`, `${k102.workflow} / ${k102['workflow.version']}`, `${kindCount('workflow-version')} workflow-version units (${kindStatus('workflow-version', 'generated')} backend generated, ${kindStatus('workflow-version', 'pending')} pending)`],
  ['Workflow activities (states)', k101['workflow.version.activity'], k102['workflow.version.activity'], `${statuses.size} request statuses in the target`],
  ['Workflow connections (transitions)', k101['workflow.version.activity.connection'], k102['workflow.version.activity.connection'], `${transitions.length} seeded request_transitions rows`],
  ['Task definitions', k101['task-definition'], k102['task-definition'], 'TaskService + tasks tables (V2/V3)'],
  ['Authorization / authentication schemes', `${k101.authorization} / ${k101.authentication}`, `${k102.authorization} / ${k102.authentication}`, 'Spring Security role gates and JWT login'],
  ['Tables', '-', '-', `${appTables.length} reconstructed application tables, ${tables.length - appTables.length} runtime/auth tables, ${views.length} views (${tables.length} tables total in Flyway)`],
  ['REST endpoints', '-', '-', `${endpoints} rows in docs/api-contract.md; ${controllers} controllers`],
  ['Scheduled jobs (sql/)', '-', '-', `${kindCount('scheduled-job')} unit: sql/purge_tasks.sql -> PurgeJob`],
];

const matrix = [
  ['Page (form, report, IG)', 'Angular standalone component + lazy route; Spring controller/service', ['frontend/src/app/app.routes.ts', 'backend/src/main/java/com/tcs/hr/controller/EmployeeController.java']],
  ['Page process (automatic row DML, PL/SQL)', '@Transactional service methods via Spring Data JPA', ['backend/src/main/java/com/tcs/hr/service/EmployeeService.java', 'backend/src/main/java/com/tcs/hr/service/RequestService.java']],
  ['Dynamic action', `Signals, computed state and form value listeners where cited (${daCited}/${daRows.length} f101 DAs); remaining ${daCtx} DAs mapped as page context only (e.g. P5 Expand Tree renders a flat list)`, ['frontend/src/app/pages/request-form.ts']],
  ['Validation / required item', 'Reactive form validators; Bean Validation and service checks', ['frontend/src/app/shared/rules.ts', 'backend/src/main/java/com/tcs/hr/exception/ApexMessages.java']],
  ['LOV (static/dynamic)', 'LookupController (GET /api/lovs, GET /api/lovs/{name}) and typed LovItem DTOs', ['backend/src/main/java/com/tcs/hr/controller/LookupController.java']],
  ['Authentication scheme (APEX Accounts)', 'JWT login with app_users and BCrypt; in-memory token in Angular', ['backend/src/main/java/com/tcs/hr/controller/AuthController.java', 'frontend/src/app/core/session-policy.ts']],
  ['Authorization scheme / ACL roles', 'Role guards (Angular) and method/URL security (Spring)', ['backend/src/main/java/com/tcs/hr/security', 'frontend/src/app/core/session-policy.ts']],
  ['Workflow (APEX Workflow)', 'RequestWorkflowEngine + WorkflowService state machine; request_transitions table', ['backend/src/main/java/com/tcs/hr/workflow/RequestWorkflowEngine.java', 'backend/src/main/java/com/tcs/hr/workflow/WorkflowService.java']],
  ['Human task definition (APEX_APPROVAL)', 'TaskService and tasks/task_history/task_parameters tables', ['backend/src/main/java/com/tcs/hr/service/TaskService.java', 'backend/src/main/resources/db/migration/V3__task_operations.sql']],
  ['Tables (no DDL in export)', 'Reconstructed PostgreSQL DDL, Flyway V1 identical to ddl/schema.sql', ['ddl/schema.sql', 'backend/src/main/resources/db/migration/V1__init_schema.sql']],
  ['Views JOB_DETAILS_VIEW, EMP_HIERARCHY_VIEW', 'PROPOSED view DDL (A5/A18)', ['ddl/schema.sql', 'docs/schema-decisions.md']],
  ['CONNECT BY (P4/P5 hierarchy; P1 year series)', 'Java traversal in EmployeeDetailsService (P4/P5); PostgreSQL generate_series in DashboardService (P1)', ['backend/src/main/java/com/tcs/hr/service/EmployeeDetailsService.java', 'backend/src/main/java/com/tcs/hr/service/DashboardService.java']],
  ['JET charts, map, calendar regions', 'Plain HTML/SCSS renderers (A35)', ['frontend/src/app/pages/charts.ts', 'frontend/src/app/pages/calendar.ts', 'frontend/src/app/pages/locations.ts']],
  ['Universal Theme 42 / Redwood', 'SCSS design tokens', ['frontend/src/styles/_variables.scss']],
  ['sql/purge_tasks.sql', '@Scheduled PurgeJob, property cron, disabled by default', ['backend/src/main/java/com/tcs/hr/job/PurgeJob.java']],
  ['SYSDATE', 'Injected Clock / DbClock', ['backend/src/main/java/com/tcs/hr/support/DbClock.java', 'backend/src/main/java/com/tcs/hr/config/ClockConfig.java']],
];
for (const [, , paths] of matrix) for (const p of paths) if (!existsSync(join(root, p))) fail.push(`coverage target missing: ${p}`);

const feByBe = new Map();
for (const u of fe.units) for (const b of u.backendUnits || []) {
  if (!feByBe.has(b)) feByBe.set(b, []);
  feByBe.get(b).push(u);
}
const beIds = new Set(be.units.map((u) => u.id));
const unitRows = be.units.map((u) => {
  const f = feByBe.get(u.id) || [];
  const feCell = f.length ? f.map((x) => `${badge(feDisplay[x.status] || x.status, x.status)} <code>${esc(x.id)}</code>`).join('<br>') : '<small>no UI unit</small>';
  const app = Array.isArray(u.app) ? u.app.join(', ') : u.app;
  return `<tr><td><code>${esc(u.id)}</code></td><td>${esc(u.kind)}</td><td>${esc(u.name)}</td><td>${esc(app)}</td><td>${esc(u.tier)}</td><td>${badge(u.status)}</td><td>${feCell}</td><td>${(u.javaTargets || []).length + (u.angularTargets || []).length}</td></tr>`;
}).join('\n');
const orphanFe = fe.units.filter((u) => !(u.backendUnits || []).some((b) => beIds.has(b)));
for (const u of orphanFe) fail.push(`FE unit without backend unit: ${u.id}`);

const rs = { Proven: 'proven', Partly: 'partly', 'Not built': 'notbuilt', Open: 'open' };
for (const r of data.readiness) if (!rs[r.status]) fail.push(`bad readiness status ${r.status}`);

const prRows = data.prs.map((p) => `<tr><td>${esc(p.phase)}</td><td><code>${esc(p.branch)}</code></td><td>${p.url ? `<a href="${esc(p.url)}">#${esc(p.number)}</a>` : 'this PR'}</td><td>${esc(p.state)}${p.merged ? '' : ', not merged'}</td><td>${esc(p.note || '')}</td></tr>`).join('\n')
  + data.otherPrs.map((p) => `<tr class="muted"><td>(not a phase PR)</td><td><code>${esc(p.branch)}</code></td><td><a href="${esc(p.url)}">#${esc(p.number)}</a></td><td>${esc(p.state)}</td><td>${esc(p.note)}</td></tr>`).join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HR APEX to Angular/Spring/PostgreSQL - migration summary</title>
<style>
:root{--fg:#1f2328;--muted:#59636e;--line:#d1d9e0;--bg:#fff;--alt:#f6f8fa;--pending:#9a6700;--pending-bg:#fff8c5;--generated:#0550ae;--generated-bg:#ddf4ff;--verified:#1a7f37;--verified-bg:#dafbe1;--done:#0e4429;--done-bg:#aceebb;--open:#cf222e;--open-bg:#ffebe9;--notbuilt:#59636e;--notbuilt-bg:#eaeef2}
*{box-sizing:border-box}body{margin:0;font:14px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:var(--fg);background:var(--bg)}
main{max-width:1200px;margin:0 auto;padding:24px}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 8px;border-bottom:1px solid var(--line);padding-bottom:4px}
p.lead{color:var(--muted);margin:0 0 16px}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}
th{background:var(--alt)}tr:nth-child(even) td{background:#fbfcfd}tr.muted td{color:var(--muted)}code{font:12px ui-monospace,SFMono-Regular,Menlo,monospace}small{color:var(--muted)}
.b{display:inline-block;padding:0 8px;border-radius:10px;font-size:12px;font-weight:600}
.b-pending{color:var(--pending);background:var(--pending-bg)}.b-generated{color:var(--generated);background:var(--generated-bg)}.b-verified{color:var(--verified);background:var(--verified-bg)}.b-done{color:var(--done);background:var(--done-bg)}
.b-proven{color:var(--verified);background:var(--verified-bg)}.b-partly{color:var(--generated);background:var(--generated-bg)}.b-open{color:var(--open);background:var(--open-bg)}.b-notbuilt{color:var(--notbuilt);background:var(--notbuilt-bg)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.card{border:1px solid var(--line);border-radius:6px;padding:8px}.card b{display:block;font-size:20px}
details summary{cursor:pointer;font-weight:600}
</style>
</head>
<body>
<main>
<h1>HR APEX migration summary</h1>
<p class="lead">Generated by <code>node tools/build-summary.mjs</code> from <code>docs/migration-manifest.json</code>, <code>docs/fe-manifest.json</code>, <code>docs/analysis/raw/</code>, the Flyway migrations, <code>docs/api-contract.md</code> and <code>docs/summary-data.json</code>. Base commit ${esc(data.baseCommit)}; checks run ${esc(data.runDate)}. Source of truth: <code>export/</code> (baseline f101, A1).</p>

<div class="cards">
<div class="card"><b>${be.units.length}</b>manifest units</div>
<div class="card"><b>${beCount('generated')}</b>generated</div>
<div class="card"><b>${beCount('pending')}</b>pending</div>
<div class="card"><b>${beCount('verified') + beCount('done')}</b>verified or done</div>
<div class="card"><b>${feCount('implemented')}/${fe.units.length}</b>UI units implemented</div>
<div class="card"><b>${endpoints}</b>API endpoints</div>
</div>

<h2>1. Migration counts</h2>
<table><thead><tr><th>Construct</th><th>f101</th><th>f102</th><th>Target</th></tr></thead><tbody>
${counts.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('\n')}
</tbody></table>
<p><small>f101/f102 counts are rows of the raw export dump (<code>docs/analysis/raw/*.tsv</code>), across all workflow versions. Tables: ${esc(tables.join(', '))}. Views: ${esc(views.join(', '))}.</small></p>

<h2>2. Status of every manifest unit</h2>
<p>Vocabulary: ${['pending', 'generated', 'verified', 'done'].map((s) => badge(s)).join(' ')}. No unit is <b>verified</b> or <b>done</b>: those need owner sign-off, which no PR has received. UI statuses map <code>implemented</code> to generated and <code>blocked</code>/<code>reference</code> to pending; the raw value is shown in brackets.</p>
<details open><summary>${be.units.length} units</summary>
<table><thead><tr><th>Unit</th><th>Kind</th><th>Name</th><th>App</th><th>Tier</th><th>Backend</th><th>UI</th><th>Targets</th></tr></thead><tbody>
${unitRows}
</tbody></table></details>

<h2>3. Coverage matrix: APEX construct to replacement</h2>
<table><thead><tr><th>APEX construct</th><th>Replacement</th><th>Where</th></tr></thead><tbody>
${matrix.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${c.map((p) => `<code>${esc(p)}</code>`).join('<br>')}</td></tr>`).join('\n')}
</tbody></table>

<h2>4. Readiness by area</h2>
<table><thead><tr><th>Area</th><th>Status</th><th>Evidence</th></tr></thead><tbody>
${data.readiness.map((r) => `<tr><td>${esc(r.area)}</td><td><span class="b b-${rs[r.status]}">${esc(r.status)}</span></td><td>${esc(r.evidence)}</td></tr>`).join('\n')}
</tbody></table>

<h2>5. Checks</h2>
<table><thead><tr><th>Command</th><th>Exit</th><th>Result</th></tr></thead><tbody>
${data.checks.map((c) => `<tr><td><code>${esc(c.command)}</code></td><td>${esc(c.exit)}</td><td>${esc(c.result)}</td></tr>`).join('\n')}
</tbody></table>
<h3>Historical checks from earlier phases (not re-run in Phase 5)</h3>
<table><thead><tr><th>Phase / PR</th><th>Command</th><th>Exit</th><th>Result</th></tr></thead><tbody>
${(data.historicalChecks || []).map((c) => `<tr><td>${esc(c.phase)}</td><td><code>${esc(c.command)}</code></td><td>${esc(c.exit)}</td><td>${esc(c.result)}</td></tr>`).join('\n')}
</tbody></table>
<h3>Not run</h3>
<table><thead><tr><th>Check</th><th>Reason</th></tr></thead><tbody>
${data.notRun.map((c) => `<tr><td>${esc(c.check)}</td><td>${esc(c.reason)}</td></tr>`).join('\n')}
</tbody></table>

<h2>6. Open questions and assumptions (ranked by impact)</h2>
<p>Full text, sources and decisions: <code>DISCOVERY.md</code> section 11 and <code>docs/schema-decisions.md</code>.</p>
<table><thead><tr><th>#</th><th>IDs</th><th>Why it matters</th></tr></thead><tbody>
${data.ranking.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.ids)}</td><td>${esc(r.impact)}</td></tr>`).join('\n')}
</tbody></table>

<h3>Export vs workflow YAML / f101 vs f102 disagreements</h3>
<table><thead><tr><th>IDs</th><th>Disagreement</th><th>Used in the port</th></tr></thead><tbody>
${data.disagreements.map((r) => `<tr><td>${esc(r.ids)}</td><td>${esc(r.what)}</td><td>${esc(r.chosen)}</td></tr>`).join('\n')}
</tbody></table>

<h3>Oracle features without a direct equivalent</h3>
<table><thead><tr><th>Oracle / APEX</th><th>Replacement</th><th>IDs</th></tr></thead><tbody>
${data.oracleNoEquivalent.map((r) => `<tr><td>${esc(r.oracle)}</td><td>${esc(r.chosen)}</td><td>${esc(r.ids)}</td></tr>`).join('\n')}
</tbody></table>

<h2>7. Pull requests</h2>
<p>Status from <code>gh pr list --state all</code>. Links are plain anchors; the page loads nothing external.</p>
<table><thead><tr><th>Phase</th><th>Branch</th><th>PR</th><th>Status</th><th>Note</th></tr></thead><tbody>
${prRows}
</tbody></table>
</main>
</body>
</html>
`;

// No external requests: forbid src/link/import/url() resources; only <a href> may point off-page.
const external = [/<(script|img|iframe|link|source|video|audio|embed|object)\b/i, /@import/i, /url\(/i, /\bsrc\s*=/i];
for (const re of external) if (re.test(html)) fail.push(`external resource pattern ${re}`);

if (check) {
  const cur = existsSync(join(root, out)) ? read(out) : '';
  if (cur !== html) fail.push(`${out} is out of date; run node tools/build-summary.mjs`);
} else if (!fail.length) {
  writeFileSync(join(root, out), html);
}
if (fail.length) { for (const f of fail) console.log(`FAIL ${f}`); console.log(`${fail.length} FAIL`); process.exit(1); }
console.log(`${out}: ${be.units.length} units (${beCount('generated')} generated, ${beCount('pending')} pending), ${fe.units.length} UI units, ${tables.length} tables, ${views.length} views, ${endpoints} endpoints, ${transitions.length} transitions; ${check ? 'current' : 'written'}; no external resources; 0 FAIL`);
