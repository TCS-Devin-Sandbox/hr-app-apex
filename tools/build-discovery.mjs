#!/usr/bin/env node
// Regenerates the mechanical parts of DISCOVERY.md (blocks between
// "<!-- GEN:<name> -->" and "<!-- /GEN:<name> -->"), docs/migration-manifest.json
// and DISCOVERY.html from the dumps written by tools/apex-dump.mjs.
// Hand-written text outside the GEN blocks is kept as is.
// Usage: node tools/build-discovery.mjs            (expects docs/analysis/raw/f101.json, f102.json)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const RAW = 'docs/analysis/raw';
const load = (a) => JSON.parse(readFileSync(join(RAW, `${a}.json`), 'utf8')).rows;
const R = { f101: load('f101'), f102: load('f102') };
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
const attr = (r, re) => { const a = r.attrs.find((x) => (re instanceof RegExp ? re.test(x.key) : x.key === re)); return a ? a.value : ''; };
const attrs = (r, re) => r.attrs.filter((x) => re.test(x.key));
const loc = (r, line) => `${r.file.replace(/^export\//, '')}:${line ?? r.line}`;
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');

const pagesOf = (a) => R[a].filter((r) => r.kind === 'page');
const onPage = (a, p, kind) => R[a].filter((r) => r.page === p && (kind instanceof RegExp ? kind.test(r.kind) : r.kind === kind));
const P101 = pagesOf('f101');
const P102 = pagesOf('f102');
const apps = Object.keys(R);

// ---------- behaviour descriptions ----------
function cond(r) {
  const t = attr(r, 'server-side-condition.type');
  const parts = [];
  if (t) {
    const v = attr(r, /^server-side-condition\.(pl\/sql-expression|item|value|sql-query)$/);
    parts.push(`if ${t}${v ? ` \`${v.split('\n')[0]}\`` : ''}`);
  }
  const wb = attr(r, 'server-side-condition.when-button-pressed');
  if (wb) parts.push(`when button ${wb} pressed`);
  const az = attr(r, /authorization-scheme$/);
  if (az) parts.push(`authorization: ${az}`);
  return parts.join('; ');
}
function buttonDoes(b) {
  const act = attr(b, 'behavior.action');
  const db = attr(b, 'behavior.database-action');
  const tp = attr(b, 'behavior.target.page');
  let s = act || '';
  if (tp) s += ` → page ${tp} (${pagesOf(b.app).find((p) => p.page === tp)?.name || 'target as configured'})`;
  if (db) s += ` (${db})`;
  if (act === 'Defined by Dynamic Action') {
    const das = R[b.app].filter((d) => d.page === b.page && d.kind === 'dynamic-action' && attr(d, 'when.button') === b.name);
    const acts = das.flatMap(daActions);
    if (acts.length) s += `: ${[...new Set(acts)].join(', ')}`;
    else s += ': no button-bound dynamic action found in the export';
  }
  if (act === 'Submit Page') {
    const handlers = onPage(b.app, b.page, /^(process|branch)$/).filter((r) => {
      if (!/^(Processing|After Processing)$/.test(attr(r, 'execution.point'))) return false;
      const button = attr(r, 'server-side-condition.when-button-pressed');
      if (button) return button === b.name;
      const expression = attr(r, 'server-side-condition.pl/sql-expression');
      if (/^:REQUEST IN \(/i.test(expression)) return expression.includes(`'${b.name}'`);
      const requestList = attr(r, 'server-side-condition.value');
      const condition = attr(r, 'server-side-condition.type');
      if (requestList && /^Request is .*contained in Value$/i.test(condition)) {
        const contained = requestList.split(/[,:\s]+/).includes(b.name);
        return /NOT/i.test(condition) ? !contained : contained;
      }
      return true;
    });
    s += ': ' + (handlers.map((r) => {
      const target = attr(r, 'behavior.target.page');
      return `${r.kind} ${r.name}${r.type ? ` (${r.type})` : ''}${target ? ` → ${target === '&APP_PAGE_ID.' ? 'current page' : `page ${target}`}` : ''}${!attr(r, 'server-side-condition.when-button-pressed') && cond(r) ? ` [${cond(r)}]` : ''}`;
    }).join('; ') || 'no processing handler or after-processing branch found in the export');
  }
  return s;
}
function daActions(d) {
  return R[d.app].filter((x) => x.page === d.page && x.parent === `dynamic-action:${d.name}`).map((x) => {
    const target = attr(x, /^affected-elements\.(region|item\(s\)|jquery-selector)$/);
    const code = x.code.map((c) => purpose(x, c)).join('; ');
    return `${x.name}${target ? `: ${target}` : ''}${code ? ` (${code})` : ''}`;
  });
}
const messages = (r, key) => [...r.attrs, ...r.code].filter((x) => x.key === key)
  .map((x) => `${x.value ?? x.text} [${loc(r, x.line)}]`).join('; ');

// ---------- navigation ----------
function navEdges(a) {
  const edges = [];
  for (const r of R[a]) {
    for (const x of r.attrs) {
      if (/(^|\.)(target|link|home-url|details-page)\.page$|(^|\.)link\.page$|target\.page$/.test(x.key) || /\.page$/.test(x.key) && /target|link/.test(x.key)) {
        const to = x.value === '&APP_PAGE_ID.' && r.page !== '' ? r.page : String(x.value).replace(/\s.*$/, '');
        if (!/^\d+$/.test(to)) continue;
        const from = r.page !== '' ? r.page : (r.kind.startsWith('list') ? `menu:${r.parent.replace(/^list:/, '') || r.name}` : r.kind);
        edges.push({ from, to, via: `${r.kind} ${r.name}`, where: loc(r, x.line) });
      }
    }
  }
  return edges;
}

// ---------- Oracle-only construct detection ----------
const ORA = [
  [/apex_approval\./i, 'APEX approvals API'], [/apex_workflow\./i, 'APEX workflow API'], [/apex_authentication\./i, 'APEX authentication API'],
  [/apex_application\.g_/i, 'apex_application globals'], [/apex_application\.g_f0\d/i, 'apex_application.g_f0x arrays'], [/apex_collection/i, 'APEX collections'],
  [/apex_string\./i, 'apex_string'], [/apex_mail/i, 'apex_mail'], [/\bsysdate\b/i, 'SYSDATE'], [/\buser\b(?!_)/, 'USER'],
  [/connect\s+by|connect_by_|start\s+with|\blevel\b/i, 'hierarchical query (CONNECT BY)'], [/\bnvl2?\s*\(/i, 'NVL/NVL2'], [/\bdecode\s*\(/i, 'DECODE'],
  [/months_between|add_months/i, 'MONTHS_BETWEEN/ADD_MONTHS'], [/\btrunc\s*\(/i, 'TRUNC(date)'], [/\bmedian\s*\(/i, 'MEDIAN'], [/to_clob|\bclob\b/i, 'CLOB'],
  [/ora_hash/i, 'ORA_HASH'], [/table\s*\(/i, 'TABLE() pipelined function'], [/execute\s+immediate|open\s+\w+\s+for/i, 'dynamic SQL'],
  [/pragma\s+autonomous_transaction/i, 'autonomous transaction'], [/dbms_scheduler|dbms_job/i, 'jobs'], [/:\w+/, 'bind variables (:ITEM)'],
  [/&\w+\./, 'substitution strings (&ITEM.)'], [/\bapex\.(jQuery|message|items|item)\b/, 'APEX JavaScript API'], [/\brownum\b/i, 'ROWNUM'], [/\bto_char\s*\(/i, 'TO_CHAR'],
];
const oraOf = (t) => ORA.filter(([re]) => re.test(t)).map(([, n]) => n);
const TABLES = ['EMPLOYEES', 'DEPARTMENTS', 'JOBS', 'JOB_HISTORY', 'LOCATIONS', 'COUNTRIES', 'REGIONS', 'REQUESTS', 'JOB_DETAILS_VIEW', 'EMP_HIERARCHY_VIEW'];
const APEXV = ['APEX_TASKS', 'APEX_TASK_COMMENTS', 'APEX_TASK_PARAMETERS', 'APEX_WORKFLOW_ACTIVITIES', 'APEX_WORKFLOW_AUDIT', 'APEX_WORKFLOW_VARIABLES', 'APEX_WORKFLOWS'];
function tablesOf(r) {
  const txt = [...r.code.map((c) => c.text), ...r.attrs.filter((x) => /table-name$/.test(x.key)).map((x) => x.value)].join('\n').replace(/'[^']*'/g, '');
  return TABLES.filter((t) => new RegExp(`\\b${t}\\b`, 'i').test(txt));
}
function dmlOf(r) {
  const out = [];
  for (const c of r.code) for (const m of c.text.matchAll(/\b(update|insert\s+into|delete\s+from|delete)\s+([a-z_]+)/gi)) out.push(`${m[1].toUpperCase().split(/\s+/)[0]} ${m[2].toUpperCase()}`);
  return out;
}
function purpose(r, c) {
  const t = c.text;
  const api = t.match(/\b(apex_approval|apex_workflow|apex_authentication)\.(\w+)\s*\(/i);
  if (/\.is_allowed\s*\(/i.test(t)) {
    const operation = t.match(/c_(?:task|workflow)_op_\w+/i)?.[0];
    return `Checks whether APEX allows ${operation || 'the configured operation'} for ${r.name}`;
  }
  if (api) {
    const actions = {
      add_task_comment: 'Adds a comment to the human task',
      approve_task: 'Approves the human task',
      claim_task: 'Claims the human task',
      reject_task: 'Rejects the human task',
      update_variables: 'Updates the selected workflow variable',
    };
    return `${actions[api[2].toLowerCase()] || `Checks or retrieves ${r.name}`} via ${api[1]}.${api[2]}`;
  }
  const status = t.match(/\bUPDATE\s+requests\s+SET\s+status\s*=\s*'([^']+)'/i);
  if (status) return `Sets the request status to ${status[1]} for the bound request ID`;
  if (c.lang === 'javascript') {
    const data = t.match(/\.dataset\.(\w+)|\.attr\("data-([^"]+)"\)/);
    if (data) return `Reads the triggering element's data-${data[1] || data[2]} for ${r.parent.replace('dynamic-action:', '')}`;
    const success = t.match(/showPageSuccess\(\s*'([^']+)'/);
    if (success) return `Displays the success message “${success[1]}”`;
    if (/showPageSuccess/.test(t)) return 'Displays the success text supplied by the triggering event';
    if (/P19_NEW_VALUE.value != apex.items.P19_CURRENT_VALUE.value/.test(t)) return 'Checks whether the proposed workflow variable value differs from its current value';
  }
  if (/g_print_success_message/.test(t)) return 'Copies the APEX success message into P7_SUCCESS_MESSAGE for the dialog';
  if (/get_login_username_cookie/.test(t)) return 'Restores the remembered username and sets the remember-me flag';
  if (/lower\(\s*:P9999_USERNAME/i.test(t)) return 'Lowercases the username before it is stored in the login cookie';
  if (/SELECT FIRST_NAME, LAST_NAME INTO/i.test(t)) return 'Loads the selected employee’s first and last names into page items';
  if (/l_result clob/i.test(t)) return 'Renders the task subject and status badge as an HTML card';
  const bindings = [...new Set([...t.matchAll(/(?<!:):([a-z][\w$]*)/gi)].map((m) => m[1]))];
  if (/condition/.test(c.key)) return `Determines whether ${r.name} applies${bindings.length ? ` using ${bindings.join(', ')}` : ''}`;
  if (/list-of-values/.test(c.key) || r.kind === 'lov') return `Supplies display/return options for ${r.name.replace(/^\(inline\) /, '')}`;
  if (/value\.sql-query/.test(c.key)) return `Computes the ${r.name} value from the query`;
  if (c.lang === 'sql') {
    const objects = tablesOfAny2(t);
    return `Fetches ${r.name} ${r.kind === 'region.series' ? 'chart series' : 'data'}${objects ? ` from ${objects}` : ''}${bindings.length ? ` using ${bindings.join(', ')}` : ''}`;
  }
  return `Evaluates ${r.name}${bindings.length ? ` using ${bindings.join(', ')}` : ''}`;
}

// ---------- GEN blocks ----------
const G = {};
G.counts = (() => {
  const kinds = ['page', 'region', 'item', 'button', 'validation', 'process', 'branch', 'dynamic-action', 'dynamic-action.action', 'computation', 'region.facet', 'region.column', 'lov', 'authorization', 'list.entry', 'workflow.version', 'workflow.version.activity', 'workflow.version.activity.connection', 'task-definition'];
  const count = (a, k) => R[a].filter((r) => r.kind === k && !(r.type === 'reference')).length;
  return table(['construct (rows in docs/analysis/raw/fNNN.tsv)', 'f101', 'f102'], kinds.map((k) => [k === 'lov' ? 'lov (shared definitions + inline)' : k === 'authorization' ? 'authorization scheme (definitions)' : k, count('f101', k), count('f102', k)]));
})();

function pageRow(p, a) {
  const regions = onPage(a, p.page, 'region');
  const items = onPage(a, p.page, 'item');
  const facets = onPage(a, p.page, 'region.facet');
  const btn = onPage(a, p.page, 'button');
  const proc = onPage(a, p.page, 'process');
  const da = onPage(a, p.page, 'dynamic-action');
  const val = onPage(a, p.page, 'validation');
  const br = onPage(a, p.page, 'branch');
  const mode = attr(p, 'appearance.page-mode');
  const tmpl = attr(p, 'appearance.page-template') || attr(p, 'appearance.dialog-template') || 'Theme Default';
  return [a, p.page, p.name, attr(p, 'identification.alias'), `${mode || (p.page === '0' ? 'Global' : 'not specified')} / ${tmpl}`, attr(p, 'security.authentication'), attr(p, 'security.authorization-scheme') || 'none',
    regions.map((r) => `${r.name} (${r.type})`).join('; '), items.length + (facets.length ? ` + ${facets.length} facets` : ''), proc.length, da.length, btn.length, val.length, br.length, loc(p)];
}
G.pages = table(['app', 'id', 'name', 'alias', 'mode / template', 'authentication', 'page authorization scheme', 'regions (type)', 'items', 'processes', 'dynamic actions', 'buttons', 'validations', 'branches', 'source'], apps.flatMap((a) => pagesOf(a).map((p) => pageRow(p, a))));

G['page-details'] = [...P101, ...P102].map((p) => {
  const a = p.app;
  const out = [`#### ${a} Page ${p.page}: ${p.name}`, ''];
  const regions = onPage(a, p.page, 'region');
  if (regions.length) out.push(table(['region', 'type', 'source type / object', 'condition', 'export source'], regions.map((r) => [r.name, r.type, [attr(r, 'source.type'), attr(r, 'source.table-name')].filter(Boolean).join(' / '), cond(r), loc(r)])), '');
  if (p.page === '0' && !regions.length) out.push('Global Page: no page components defined.', '');
  const btn = onPage(a, p.page, 'button');
  if (btn.length) out.push(table(['button', 'label', 'what it does', 'condition / authorization', 'source'], btn.map((b) => [b.name, attr(b, 'identification.label'), buttonDoes(b), cond(b), loc(b)])), '');
  const items = onPage(a, p.page, 'item');
  if (items.length) out.push(table(['item', 'type', 'label', 'required', 'column', 'format / LOV / default', 'condition', 'source'], items.map((i) => [i.name, i.type, attr(i, 'label.label'), attr(i, 'validation.value-required') === 'true' ? 'yes' : '', attr(i, 'source.column'),
    [attr(i, 'appearance.format-mask'), attr(i, /^list-of-values\.(list-of-values|static-values)$/), attr(i, 'default.static-value') && `default ${attr(i, 'default.static-value')}`, attr(i, 'validation.maximum-length') && `max ${attr(i, 'validation.maximum-length')}`].filter(Boolean).join('; '), cond(i), loc(i)])), '');
  const proc = onPage(a, p.page, 'process');
  if (proc.length) out.push(table(['process', 'type', 'point', 'condition', 'tables / DML', 'success message (verbatim)', 'error message (verbatim)', 'source'], proc.map((x) => [x.name, x.type, attr(x, 'execution.point'), cond(x), [...tablesOf(x), ...dmlOf(x)].join(', ') || attr(x, /^identification\.(form-region|editable-region)$/), messages(x, 'success-message.success-message'), messages(x, 'error.error-message'), loc(x)])), '');
  const val = onPage(a, p.page, 'validation');
  if (val.length) out.push(table(['validation', 'type', 'item', 'message (verbatim)', 'condition', 'source'], val.map((v) => [v.name, attr(v, 'validation.type'), attr(v, 'validation.item'), messages(v, 'error.error-message'), cond(v), loc(v)])), '');
  const da = onPage(a, p.page, 'dynamic-action');
  if (da.length) out.push(table(['dynamic action', 'event', 'on', 'actions', 'source'], da.map((d) => [d.name, attr(d, 'when.event'), [attr(d, 'when.selection-type'), attr(d, /^when\.(button|region|item\(s\)|jquery-selector)$/)].filter(Boolean).join(' '),
    daActions(d).join('; '), loc(d)])), '');
  const br = onPage(a, p.page, 'branch');
  if (br.length) out.push(table(['branch', 'type', 'target', 'source'], br.map((b) => [b.name, attr(b, /\.type$/), attr(b, /url$/), loc(b)])), '');
  return out.join('\n');
}).join('\n');

const E101 = navEdges('f101');
const E102 = navEdges('f102');
G.navmap = table(['app', 'from', 'to page', 'via', 'source'], apps.flatMap((a) => {
  const edges = a === 'f101' ? E101 : E102;
  return [...edges.map((e) => [a, e.from, e.to, e.via, e.where]), ...pagesOf(a).filter((p) => !edges.some((e) => e.to === p.page && e.from !== p.page)).map((p) => [a, '—', p.page, p.page === '0' ? 'Global page, not routed' : 'No explicit inbound page target found', loc(p)])];
}));
G['nav-mermaid'] = (() => {
  const name = new Map(P101.map((p) => [p.page, p.name]));
  const seen = new Set();
  const lines = ['flowchart LR'];
  for (const p of P101) if (p.page !== '0') lines.push(`  P${p.page}["${p.page} ${p.name}"]`);
  lines.push('  MENU(["Navigation Menu"])');
  for (const e of E101) {
    const f = /^\d+$/.test(e.from) ? `P${e.from}` : e.from.startsWith('menu:') || e.from.startsWith('list') ? 'MENU' : null;
    if (!f || !name.has(e.to)) continue;
    const k = `${f}>${e.to}`; if (seen.has(k) || f === `P${e.to}`) continue; seen.add(k);
    lines.push(`  ${f} --> P${e.to}`);
  }
  return '```mermaid\n' + lines.join('\n') + '\n```';
})();

const shared = (a, k) => R[a].filter((r) => r.kind === k && r.page === '');
G.lovs = table(['LOV', 'source type', 'query / table', 'return / display', 'used by (f101)', 'source'], shared('f101', 'lov').map((l) => {
  const used = R.f101.filter((r) => r.kind === 'lov' && r.type === 'reference' && r.name === l.name).map((r) => `p${r.page} ${r.parent.replace(/^\w+:/, '')}`);
  const entries = R.f101.filter((r) => r.kind === 'lov.entry' && r.parent === `lov:${l.name}`).map((e) => attr(e, /display/) || e.name);
  return [l.name, attr(l, 'source.type') || (entries.length ? 'Static' : ''), attr(l, 'source.table-name') || (l.code[0] ? l.code[0].text.replace(/\s+/g, ' ').slice(0, 160) : entries.join(', ')), `${attr(l, 'column-mapping.return')} / ${attr(l, 'column-mapping.display')}`, used.join(', ') || 'not referenced by a page item', loc(l)];
})) + '\n\nInline (page-level) LOVs:\n\n' + table(['page', 'item', 'type', 'values / query', 'source'], R.f101.filter((r) => r.kind === 'lov' && r.name.startsWith('(inline)')).map((l) => [l.page, l.name.replace('(inline) ', ''), l.type, attr(l, /static-values/) || (l.code[0] ? l.code[0].text.replace(/\s+/g, ' ') : ''), loc(l)]));
G.lists = table(['list', 'entry', 'target', 'authorization / condition', 'source'], R.f101.filter((r) => r.kind === 'list.entry').map((e) => [e.parent.replace(/^list:/, ''), e.name, attr(e, /target(\.page|\.url)?$/) + (attr(e, /target\.page$/) ? ` (page ${attr(e, /target\.page$/)})` : ''), cond(e), loc(e)]));
G.breadcrumbs = table(['breadcrumb entry', 'parent', 'page', 'source'], R.f101.filter((r) => r.kind === 'breadcrumb.entry').map((e) => [e.name, attr(e, /parent/), attr(e, /\.page$/), loc(e)]));
G.templates = table(['kind', 'name', 'source'], R.f101.filter((r) => r.kind.startsWith('theme.') && !/template-option/.test(r.kind)).map((t) => [t.kind.replace('theme.', ''), t.name, loc(t)])) +
  '\n\nStatic application files:\n\n' + table(['file', 'mime type', 'source'], shared('f101', 'static-file').map((s) => [s.name, attr(s, /mime-type/), loc(s)]));
G.authz = table(['app', 'scheme', 'type', 'exact definition', 'evaluation', 'source'], apps.flatMap((a) => shared(a, 'authorization').map((s) => [a, s.name, attr(s, 'authorization-scheme.type'), `${attr(s, 'settings.type')}: ${attr(s, 'settings.name(s)')}`, attr(s, 'server-cache.evaluation-point'), loc(s)]))) +
  '\n\nUsage of authorization schemes and row-operation guards:\n\n' + table(['app', 'scheme', 'page', 'component', 'source'], apps.flatMap((a) => R[a].flatMap((r) => {
    if (r.kind === 'authorization' && r.type === 'reference') return [[a, r.name, r.page, r.parent, loc(r)]];
    if (r.kind === 'list.entry') return attrs(r, /authorization-scheme$/).map((x) => [a, x.value, 'menu', `list entry ${r.name}`, loc(r, x.line)]);
    return attrs(r, /^attributes\.edit-authorization\./).map((x) => [a, x.value, r.page, `${r.name}: ${x.key.split('.').at(-1)}`, loc(r, x.line)]);
  })));
G.auth = table(['authentication scheme', 'type', 'settings', 'current?', 'source'], shared('f101', 'authentication').map((s) => [s.name, attr(s, 'settings.type'), attrs(s, /^settings\./).map((x) => `${x.key.replace('settings.', '')}=${x.value}`).join('; '), s.name === attr(R.f101.find((r) => r.kind === 'application'), /authentication-scheme/) ? 'yes' : 'no', loc(s)])) +
  '\n\n' + table(['ACL role', 'static id', 'source'], shared('f101', 'acl-role').map((s) => [s.name, attr(s, 'advanced.static-id'), loc(s)]));

// workflow
function wfVersion(a, v) {
  const vEnd = R[a].filter((r) => r.kind === 'workflow.version' && r.line > v.line).map((r) => r.line).sort((x, y) => x - y)[0] || 1e9;
  const inV = (r) => r.line > v.line && r.line < vEnd;
  const A = R[a].filter((r) => r.kind === 'workflow.version.activity' && inV(r));
  const C = R[a].filter((r) => r.kind === 'workflow.version.activity.connection' && inV(r));
  return { A, C, P: R[a].filter((r) => r.kind === 'workflow.version.participant' && inV(r)), V: R[a].filter((r) => r.kind === 'workflow.version.variable' && inV(r)) };
}
function wfTables(a) {
  return R[a].filter((r) => r.kind === 'workflow.version').map((v) => {
    const { A, C, P, V } = wfVersion(a, v);
    const out = [`#### ${a} ${v.name} — state: ${attr(v, 'settings.state')} (${loc(v)})`, ''];
    out.push(table(['activity', 'type', 'what it does', 'deadline', 'source'], A.map((x) => [x.name, x.type, x.code.length ? x.code.map((c) => `\`${c.text.replace(/\s+/g, ' ')}\``).join(' ') : [attr(x, 'settings.definition') && `task ${attr(x, 'settings.definition')}`, attr(x, 'settings.subject') && `subject ${attr(x, 'settings.subject')}`, attr(x, 'settings.outcome') && `outcome → ${attr(x, 'settings.outcome')}`, attr(x, 'compare.compare-variable') && `compare ${attr(x, 'compare.compare-variable')}`, attr(x, 'settings.end-state') && `end state ${attr(x, 'settings.end-state')}`].filter(Boolean).join('; '), attr(x, 'deadline.due-on-type'), loc(x)])), '');
    out.push(table(['transition', 'from', 'to', 'condition', 'source'], C.map((c) => [c.name, attr(c, 'activity.from') || c.parent.replace(/^[\w.]+:/, ''), attr(c, 'activity.to'), [attr(c, 'condition.when') && `switch result ${attr(c, 'condition.when')}`, attr(c, 'condition.operator') && `${attr(c, 'condition.operator')} ${attr(c, 'condition.value')}`].filter(Boolean).join('') || 'always', loc(c)])), '');
    out.push(table(['participant / variable', 'type', 'value', 'source'], [...P.map((p) => [p.name, attr(p, 'identification.type'), attr(p, 'value.static-value'), loc(p)]), ...V.map((x) => [x.name, 'variable', attr(x, 'variable.data-type'), loc(x)])]), '');
    return out.join('\n');
  }).join('\n');
}
G.workflow = wfTables('f101') + '\n' + wfTables('f102');
G.tasks = ['f101', 'f102'].map((a) => R[a].filter((r) => r.kind === 'task-definition').map((t) => `#### ${a} task definition ${t.name} (${loc(t)})\n\n` +
  table(['attribute', 'value'], attrs(t, /^(settings|deadline|source|column-mapping|advanced)\./).map((x) => [x.key, x.value])) + '\n\n' +
  table(['participant type', 'value', 'source'], R[a].filter((r) => r.kind === 'task-definition.participant').map((p) => [attr(p, 'identification.type'), attr(p, 'value.static-value'), loc(p)])) + '\n\n' +
  table(['parameter', 'static id', 'required', 'updatable', 'source'], R[a].filter((r) => r.kind === 'task-definition.parameter').map((p) => [p.name, attr(p, 'identification.static-id'), attr(p, 'value.required'), attr(p, 'advanced.updatable'), loc(p)]))).join('\n')).join('\n\n');

// database objects
G.dbrefs = table(['object', 'kind', 'referenced by (f101 page: component)', 'Oracle DDL in repository'], [...TABLES, ...APEXV].map((t) => {
  const users = R.f101.filter((r) => !r.kind.startsWith('theme') && tablesOfAny(r, t)).map((r) => `${r.page !== '' ? `p${r.page}` : r.kind}: ${r.name}`);
  const viewQuestion = { JOB_DETAILS_VIEW: 'A5', EMP_HIERARCHY_VIEW: 'A18' }[t];
  const ddl = viewQuestion ? `**missing in export**; PostgreSQL reconstruction in \`ddl/schema.sql\` has proposed rules (${viewQuestion})` : t.startsWith('APEX_') ? 'n/a (APEX engine)' : '**missing**';
  return [t, t.startsWith('APEX_') ? 'APEX dictionary view (runtime)' : t.endsWith('_VIEW') ? 'view' : 'table', [...new Set(users)].join('; '), ddl];
}));
function tablesOfAny(r, t) { const txt = [...r.code.map((c) => c.text), ...r.attrs.filter((x) => /table-name$/.test(x.key)).map((x) => x.value)].join('\n').replace(/'[^']*'/g, ''); return new RegExp(`\\b${t}\\b`, 'i').test(txt); }
function queryColumns(code) {
  const sql = code.text.replace(/'[^']*(?:''[^']*)*'|"[^"]*"|--[^\n]*|\/\*[\s\S]*?\*\//g, (s) => {
    if (s === '"#OWNER#"') return 'PARSING_SCHEMA';
    return /^"[\w$]+"$/.test(s) ? s.slice(1, -1) : s.replace(/[^\n]/g, ' ');
  }).toUpperCase();
  const relations = new Map();
  const reserved = /^(?:WHERE|GROUP|ORDER|HAVING|CONNECT|START|JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|FULL|ON|UNION|MINUS|INTERSECT|FETCH)$/;
  for (const m of sql.matchAll(/\b(?:FROM|JOIN)\s+(?:[A-Z_][\w$]*\.)?([A-Z_][\w$]*)(?:\s+(?:AS\s+)?([A-Z_][\w$]*))?/g)) {
    if (!TABLES.includes(m[1]) && !APEXV.includes(m[1])) continue;
    const alias = m[2] && !reserved.test(m[2]) ? m[2] : m[1];
    if (relations.has(alias) && relations.get(alias) !== m[1]) relations.set(alias, null);
    else relations.set(alias, m[1]);
  }
  const evidence = [...sql.matchAll(/\b([A-Z_][\w$]*)\.([A-Z_][\w$]*)\b/g)].filter((m) => relations.get(m[1])).map((m) => [relations.get(m[1]), m[2]]);
  // Unqualified names can be attributed only in single-relation, non-compound queries.
  if (relations.size === 1 && !/\b(?:JOIN|UNION|INTERSECT|MINUS)\b|\bFROM\s*\(/.test(sql)) {
    const table = [...relations.values()][0];
    const select = /^\s*SELECT\s+/i.exec(sql);
    let depth = 0;
    const from = [...sql.matchAll(/\(|\)|\bFROM\b/g)].find((m) => {
      if (m[0] === '(') depth++;
      if (m[0] === ')') depth--;
      return depth === 0 && m[0] === 'FROM';
    });
    if (select && from && !/\bSELECT\b/.test(sql.slice(select[0].length))) {
      const stop = /^(SELECT|DISTINCT|AS|WHERE|GROUP|ORDER|BY|HAVING|AND|OR|IS|NOT|NULL|ASC|DESC|IN|LIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|SYSDATE|CURRENT_DATE|USER|ROWNUM|LEVEL|TRUE|FALSE|OVER|PARTITION|ROW|ROWS|UNBOUNDED|PRECEDING|FOLLOWING|EXTRACT|YEAR|MONTH|DAY|FROM|START|WITH|CONNECT|PRIOR|CONNECT_BY_ISLEAF|SIBLINGS)$/;
      const projection = sql.slice(select[0].length, from.index);
      const aliases = new Set([...projection.matchAll(/\bAS\s+(\w+)/g)].map((m) => m[1]));
      const tail = sql.slice(from.index + 4).replace(/^\s+(?:[\w$]+\.)?[\w$]+(?:\s+(?:AS\s+)?(\w+))?/, (s, alias) => reserved.test(alias || '') ? alias : '');
      for (const m of `${projection} ${tail}`.matchAll(/(?<![\w$.:&])([A-Z_][\w$]*)\b(?!\s*[(.])/g)) {
        if (!stop.test(m[1]) && !aliases.has(m[1])) evidence.push([table, m[1]]);
      }
    }
  }
  return evidence;
}
G.columns = (() => {
  const cols = new Map();
  const add = (t, c, how, r, line) => {
    if (!c) return;
    const k = `${r.app}.${t}.${c.toUpperCase()}`;
    if (!cols.has(k)) cols.set(k, { app: r.app, t, c: c.toUpperCase(), how: new Set(), metadata: new Set(), sql: new Set() });
    const e = cols.get(k);
    if (how) e.how.add(how);
    e[line ? 'sql' : 'metadata'].add(loc(r, line));
  };
  for (const a of apps) for (const reg of R[a].filter((r) => r.kind === 'region' && attr(r, 'source.table-name'))) {
    const t = attr(reg, 'source.table-name');
    for (const i of R[a].filter((x) => x.page === reg.page && (x.kind === 'item' && attr(x, 'source.form-region') === reg.name || x.parent === `region:${reg.name}` && x.kind === 'region.column'))) {
      const col = attr(i, 'source.column') || (i.kind === 'region.column' ? attr(i, 'source.database-column') : '');
      const dt = attr(i, 'source.data-type');
      add(t, col, [dt, attr(i, 'source.primary-key') === 'true' ? 'PK' : '', attr(i, 'validation.value-required') === 'true' ? 'required' : '', attr(i, 'validation.maximum-length') ? `max ${attr(i, 'validation.maximum-length')}` : ''].filter(Boolean).join(' '), i);
    }
  }
  for (const a of apps) for (const r of R[a]) for (const c of r.code.filter((c) => c.lang === 'sql')) {
    for (const [t, col] of queryColumns(c)) add(t, col, '', r, c.line);
  }
  return table(['app', 'table or view', 'column', 'type / flags from export metadata', 'metadata evidence', 'SQL evidence'], [...cols.values()].sort((x, y) => `${x.app}.${x.t}.${x.c}`.localeCompare(`${y.app}.${y.t}.${y.c}`)).map((e) => [e.app, e.t, e.c, [...e.how].join('; ') || 'not evidenced', [...e.metadata].join(', '), [...e.sql].join(', ')]));
})();

G.code = (() => {
  const baseline = new Map();
  const info = [];
  const details = [];
  for (const a of apps) for (const r of R[a].filter((r) => !r.kind.startsWith('theme') && !(r.kind === 'lov' && r.page !== ''))) for (const c of r.code.filter((c) => /^(sql|plsql|javascript)$/.test(c.lang))) {
    const key = JSON.stringify([r.page, r.kind, r.parent, r.name, c.key, c.text]);
    const id = `${a}-L${info.length + 1}`;
    const same = a === 'f102' && baseline.get(key);
    if (a === 'f101') baseline.set(key, id);
    const component = [r.page && `p${r.page}`, r.parent, `${r.kind} ${r.name}`].filter(Boolean).join(' / ');
    info.push([id, component, c.key, purpose(r, c), oraOf(c.text).join(', ') || 'none', loc(r, c.line), same ? `same as ${same}` : `[${id}](#${id})`]);
    if (!same) details.push(`#### ${id}\n\n\`\`\`${c.lang === 'plsql' ? 'sql' : c.lang}\n${c.text.replace(/[ \t]+$/gm, '')}\n\`\`\``);
  }
  return `${table(['block', 'page / component', 'attribute', 'purpose', 'Oracle/APEX constructs', 'source', 'code'], info)}\n\n${details.join('\n\n')}`;
})();
function tablesOfAny2(t) { const s = t.replace(/'[^']*'/g, ''); return [...TABLES, ...APEXV].filter((x) => new RegExp(`\\b${x}\\b`, 'i').test(s)).join(', '); }

G['page-tables'] = table(['page', 'component', 'tables / views', 'access'], R.f101.filter((r) => r.page !== '' && !/column|axis|facet|filter|saved-report/.test(r.kind)).map((r) => [r, [...TABLES, ...APEXV].filter((t) => tablesOfAny(r, t))]).filter(([, t]) => t.length).map(([r, t]) => {
  const dml = r.kind === 'process' && /DML|Interactive Grid/.test(r.type) ? 'read/write (DML)' : dmlOf(r).length ? dmlOf(r).join(', ') : (r.kind === 'region' && (r.type === 'Form' || attr(r, 'attributes.edit.enabled') === 'true') ? 'read/write via form/grid' : 'read');
  return [r.page, `${r.kind} ${r.name}`, t.join(', '), dml];
}));

G.f102diff = (() => {
  const rows = [];
  const all = [...new Set([...P101.map((p) => p.page), ...P102.map((p) => p.page)])].sort((a, b) => a - b);
  for (const p of all) {
    const a = P101.find((x) => x.page === p); const b = P102.find((x) => x.page === p);
    const c = (app, pg) => pg ? ['region', 'item', 'button', 'process', 'dynamic-action'].map((k) => onPage(app, p, k).length).join('/') : 'absent';
    rows.push([p, (a || b).name, a ? attr(a, 'security.authentication') : 'absent', b ? attr(b, 'security.authentication') : 'absent', c('f101', a), c('f102', b)]);
  }
  return table(['page', 'name', 'authentication f101', 'authentication f102', 'f101 regions/items/buttons/processes/DAs', 'f102 regions/items/buttons/processes/DAs'], rows);
})();

// ---------- manifest + risk tiers ----------
const units = [];
const T3PAGES = new Set(['7', '16', '18', '19', '21', '9999']);
const AQ = JSON.parse(readFileSync('docs/analysis/unit-questions.json', 'utf8'));
const source = (r) => ({ file: r.file, line: r.line });
const moneyName = /(?:^|_)(?:SALARY|COMMISSION|MONEY)(?:_|$)/i;
function moneyWrites(p) {
  if (p.code.some((c) => /\b(?:UPDATE|INSERT\s+INTO)\b/i.test(c.text) && moneyName.test(c.text.match(/\b(?:SALARY|COMMISSION\w*|MONEY)\b/i)?.[0] || ''))) return true;
  if (!/DML/.test(p.type)) return false;
  const region = attr(p, /^identification\.(form-region|editable-region)$/);
  return onPage(p.app, p.page, /^(item|region\.column)$/).some((x) => {
    const belongs = attr(x, 'source.form-region') === region || x.parent === `region:${region}`;
    return region && belongs && !/Display Only|Read Only/.test(x.type) && !attr(x, 'read-only.type')
      && moneyName.test(attr(x, /^source\.(column|database-column)$/));
  });
}
for (const p of P101) {
  const equivalent = P102.find((q) => q.page === p.page);
  const processes = onPage('f101', p.page, 'process');
  const writes = processes.some((x) => /DML|Interactive Grid|Automatic Row/.test(x.type));
  const money = processes.some(moneyWrites);
  const tier = T3PAGES.has(p.page) || money ? 3 : writes ? 2 : 1;
  const id = `P${p.page}.page`;
  units.push({ id, kind: 'page', name: p.name, app: equivalent ? apps : ['f101'], source: source(p), ...(equivalent && { sources: [source(p), source(equivalent)] }), tier, ...(money && { riskReason: 'writes salary or commission data' }), status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
  const jobTitleGrids = apps.flatMap((a) => onPage(a, p.page, 'region').filter((r) => attr(r, 'source.table-name') === 'JOB_DETAILS_VIEW'));
  if (jobTitleGrids.length) {
    units.push({ id: `P${p.page}.job-titles-grid`, kind: 'region', name: 'Job Titles grid', app: jobTitleGrids.map((r) => r.app), source: source(jobTitleGrids[0]), sources: jobTitleGrids.map(source), tier: 1, status: 'pending', deps: [id], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
  }
  for (const x of processes) {
    const counterpart = onPage('f102', p.page, 'process').find((q) => q.name === x.name);
    const salary = moneyWrites(x) || counterpart && moneyWrites(counterpart);
    const t = salary || p.page === '9999' || /Workflow|Approval|Login|Authentication|Human Task/i.test(x.type) || T3PAGES.has(p.page) && x.code.length ? 3 : /DML|Interactive Grid/.test(x.type) ? 2 : 1;
    units.push({ id: `P${p.page}.${slug(x.name)}`, kind: 'process', name: x.name, processType: x.type, app: counterpart ? apps : ['f101'], source: source(x), ...(counterpart && { sources: [source(x), source(counterpart)] }), tier: t, ...(salary && { riskReason: 'writes salary or commission data' }), status: 'pending', deps: [id], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
  }
}
const wf = R.f101.find((r) => r.kind === 'workflow');
const td = R.f101.find((r) => r.kind === 'task-definition');
const wf102 = shared('f102', 'workflow').find((r) => r.name === wf.name);
const td102 = shared('f102', 'task-definition').find((r) => r.name === td.name);
const versions = apps.flatMap((a) => shared(a, 'workflow.version'));
const versionId = (r) => `WF.request-workflow.${r.app}.${slug(r.name)}`;
units.push({ id: 'WF.request-workflow', kind: 'workflow', name: wf.name, app: apps, source: source(wf), sources: [source(wf), source(wf102)], tier: 3, status: 'pending', deps: versions.map(versionId), javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const v of versions) units.push({ id: versionId(v), kind: 'workflow-version', name: `${v.app} ${v.name}`, app: [v.app], source: source(v), tier: 3, status: 'pending', deps: ['TASK.request-approval'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: ['A8', 'A17'] });
units.push({ id: 'TASK.request-approval', kind: 'task-definition', name: td.name, app: apps, source: source(td), sources: [source(td), source(td102)], tier: 3, status: 'pending', deps: ['P7.page'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
units.push({ id: 'JOB.purge-tasks', kind: 'scheduled-job', name: 'sql/purge_tasks.sql', app: ['f101'], source: { file: 'sql/purge_tasks.sql', line: 1 }, tier: 3, status: 'pending', deps: ['WF.request-workflow'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'authorization')) units.push({ id: `AUTHZ.${slug(s.name)}`, kind: 'authorization-scheme', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 3, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'authentication')) units.push({ id: `AUTHN.${slug(s.name)}`, kind: 'authentication-scheme', name: s.name, app: s.name === 'No Authentication' ? ['f101'] : ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 3, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'lov')) units.push({ id: `LOV.${slug(s.name)}`, kind: 'lov', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of R.f101.filter((r) => r.kind === 'list')) units.push({ id: `LIST.${slug(s.name)}`, kind: 'list', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
units.push({ id: 'THEME.universal-theme-42', kind: 'theme', name: 'Universal Theme 42', app: ['f101', 'f102'], source: { file: 'export/f101/readable/application/shared_components/theme_42/universal_theme.yaml', line: 1 }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
// dependencies derived from the export
const byId = new Map(units.map((u) => [u.id, u]));
const addDep = (u, d) => { if (byId.has(u) && byId.has(d) && !byId.get(u).deps.includes(d)) byId.get(u).deps.push(d); };
for (const e of [...E101, ...E102]) if (/^\d+$/.test(e.from) && e.from !== e.to) addDep(`P${e.from}.page`, `P${e.to}.page`);
for (const r of R.f101.filter((x) => x.kind === 'lov' && x.type === 'reference')) addDep(`P${r.page}.page`, `LOV.${slug(r.name)}`);
addDep('P16.request-workflow', 'WF.request-workflow');
for (const p of ['P7.page', 'P21.page']) addDep(p, 'TASK.request-approval');
for (const p of ['P18.page', 'P19.page']) addDep(p, 'WF.request-workflow');
for (const e of R.f101.filter((r) => r.kind === 'list.entry' && attr(r, /authorization-scheme$/))) { const pg = attr(e, /target\.page$/); addDep(`P${pg}.page`, `AUTHZ.${slug(attr(e, /authorization-scheme$/))}`); }
addDep('P9999.page', 'AUTHN.oracle-apex-accounts');
for (const [id, q] of Object.entries(AQ.units || {})) { const u = byId.get(id); if (u) { u.openQuestions = q.openQuestions || []; u.unresolved = q.unresolved || []; if (q.status) u.status = q.status; } }
writeFileSync('docs/migration-manifest.json', JSON.stringify({ generatedBy: 'tools/build-discovery.mjs', statuses: ['pending', 'analysed', 'approved', 'generated', 'verified', 'done', 'blocked', 'needs-human'], units }, null, 2) + '\n');
function riskFlow(u) {
  const pageFlows = {
    'P3.page': 'Open the employee form → initialize the selected employee or a new row → create, update (including salary and commission), or delete through form DML → close on the configured request.',
    'P7.page': 'Open task details by task ID → evaluate operation-specific APEX permissions → apply the requested task action → close or reload the dialog with the process message.',
    'P16.page': 'Open or initialize a request → save/delete through form DML → only Submit Request saves and starts Request Workflow → close the dialog.',
    'P18.page': 'Select the Admin-gated Workflows menu entry → query instances via apex_workflow.get_workflows with ADMIN_WORKFLOWS context → follow an instance link to P19.',
    'P19.page': 'Open a workflow instance → display state and logs → evaluate available workflow operations → run suspend, resume, terminate, retry, or variable-update processing.',
    'P21.page': 'Select the Admin-gated Tasks menu entry → load the task list → open task details or invoke Claim, Approve, or Reject; reflect the result in the list.',
    'P22.page': 'Open the public grid → gate add/update/delete by Must Not Be Public User → submit edited rows, including salary and commission → run the grid save process.',
    'P9999.page': 'Restore remembered username on load → submit credentials to the configured login process → update the username cookie and clear page session state as configured.',
    'WF.request-workflow': 'Start the selected workflow version with the saved request ID → set Submitted → evaluate the duration rule → auto-approve or start manual approval → store the final outcome.',
    'TASK.request-approval': 'Workflow creates Request Approval → APEX resolves the named potential owners and business administrators → display P7 task details → return the outcome to the workflow; ASSUMPTION A17 for the port: the initiator cannot complete their own task, pending approval.',
    'JOB.purge-tasks': 'Remove development workflow instances via apex_workflow → delete all REQUESTS rows → commit; no schedule is evidenced (A11).',
    'AUTHN.jwt': 'If switched to the custom JWT scheme → invoke validate_token as sentry → route invalid sessions to Login Page; the sentry implementation is missing and the scheme is not current (A6).',
    'AUTHN.oracle-apex-accounts': 'Require authentication on protected pages → display P9999 → validate login using the configured APEX Accounts scheme → establish the authenticated session.',
    'AUTHN.no-authentication': 'If switched to the f101 No Authentication scheme → permit sessions without an authentication challenge; this scheme is present but not current.',
  };
  if (pageFlows[u.id]) return pageFlows[u.id];
  const r = R[u.app[0]].find((x) => x.file === u.source.file && x.line === u.source.line && x.kind === u.kind.replace('workflow-version', 'workflow.version').replace('authorization-scheme', 'authorization'));
  if (u.kind === 'workflow-version') {
    return `Start ${r.name} (${attr(r, 'settings.state')}) → mark Submitted → run this version’s “More than 1 day ?” query (§5) → either auto-approve or set Under Review and await Request Approval → write the result.`;
  }
  if (u.kind === 'authorization-scheme') return `On scheme use, evaluate membership in ${attr(r, 'settings.name(s)')} → cache the result once per session → control the associated page or menu component.`;
  if (u.kind !== 'process') throw new Error(`Missing Tier 3 flow: ${u.id}`);
  if (u.riskReason) {
    const target = attr(r, /^identification\.(form-region|editable-region)$/);
    return `Receive changes from ${target} → execute ${r.type} against EMPLOYEES, including salary/commission on create or update → return to the form/grid or report a persistence error.`;
  }
  if (/Human Task - Manage/.test(r.type)) return `Submit ${attr(r, 'server-side-condition.when-button-pressed')} → run APEX Human Task Manage (${r.name}) for the selected task → report the configured success message or engine error.`;
  if (r.type === 'Workflow') return `On ${attr(r, 'server-side-condition.when-button-pressed') || 'Submit Request'}, invoke Workflow ${attr(r, 'settings.type') || r.name} ${r.page === '16' ? 'with the saved request ID and subject' : 'against the selected workflow instance'} → report the engine result.`;
  if (r.page === '9999') {
    if (r.name === 'Login') return 'Submit username and password → invoke APEX_AUTHENTICATION.LOGIN for the configured scheme.';
    if (r.name === 'Set Username Cookie') return 'Submit the remember-me preference → pass the lowercased username to APEX_AUTHENTICATION.SEND_LOGIN_USERNAME_COOKIE.';
    if (r.name === 'Get Username Cookie') return 'Before page header → restore the remembered username and set the remember-me item if present.';
    if (r.name === 'Clear Page(s) Cache') return 'On login form processing → clear session state for all items on the current page.';
  }
  if (r.code.length) return `${attr(r, 'execution.point')} → ${purpose(r, r.code[0])}.`;
  throw new Error(`Missing Tier 3 flow: ${u.id}`);
}
G.risk = table(['unit', 'kind', 'name', 'tier', 'why', 'source', 'open questions'], units.map((u) => [u.id, u.kind, u.name, `Tier ${u.tier}`,
  u.riskReason || (u.tier === 3 ? (u.kind === 'page' || u.kind === 'process' ? 'workflow, authorization or authentication' : u.kind === 'scheduled-job' ? 'deletes data, runs outside a request' : 'workflow or security') : u.tier === 2 ? 'CRUD with validation' : 'static or read-only'),
  (u.sources || [u.source]).map((s) => `${s.file.replace(/^export\//, '')}:${s.line}`).join(', '), u.openQuestions.join(', ')])) +
  '\n\n### 12.1 Tier 3 flows and sign-off\n\n' + table(['unit', 'export flow', 'human sign-off'], units.filter((u) => u.tier === 3).map((u) => [u.id, riskFlow(u), 'Required — pending']));

// ---------- write DISCOVERY.md ----------
let md = readFileSync('DISCOVERY.md', 'utf8');
for (const [k, v] of Object.entries(G)) {
  const re = new RegExp(`(<!-- GEN:${k} -->)[\\s\\S]*?(<!-- /GEN:${k} -->)`);
  if (!re.test(md)) { console.error(`missing GEN block ${k}`); process.exitCode = 1; continue; }
  md = md.replace(re, (_match, start, end) => `${start}\n${v}\n${end}`);
}
writeFileSync('DISCOVERY.md', md);

// ---------- DISCOVERY.html ----------
mkdirSync('docs/analysis/diagrams', { recursive: true });
let mi = 0;
const svgFor = (src) => {
  const f = `docs/analysis/diagrams/diagram-${++mi}`;
  if (!existsSync(`${f}.svg`) || !existsSync(`${f}.mmd`) || src !== readFileSync(`${f}.mmd`, 'utf8')) {
    try {
      execFileSync('mmdc', ['-i', '-', '-o', `${f}.svg`, '-b', 'white', ...(existsSync('tools/puppeteer.json') ? ['-p', 'tools/puppeteer.json'] : [])], { input: src });
    } catch (error) {
      throw new Error(`Could not render changed diagram ${f} with mmdc`, { cause: error });
    }
    writeFileSync(`${f}.mmd`, src);
  }
  return readFileSync(`${f}.svg`, 'utf8').replace(/<\?xml[^>]*>/, '');
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
  .replace(/\bTier 3\b/g, '<span class="t3">Tier 3</span>').replace(/\bTier 2\b/g, '<span class="t2">Tier 2</span>').replace(/\bTier 1\b/g, '<span class="t1">Tier 1</span>').replace(/\b(A\d{1,2})\b/g, '<a class="aq" href="#$1">$1</a>');
function toHtml(src) {
  const L = src.replace(/<!-- \/?GEN:[\w-]+ -->\n?/g, '').split('\n');
  const out = []; const toc = []; let i = 0; let lastHead = '';
  const splitRow = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
  while (i < L.length) {
    const l = L[i];
    const fence = /^(\s*)```(\w*)/.exec(l);
    if (fence) {
      const ind = fence[1].length; const body = []; i++;
      while (i < L.length && !/^\s*```\s*$/.test(L[i])) { body.push(L[i].slice(ind)); i++; } i++;
      if (fence[2] === 'mermaid') out.push(`<figure class="diagram">${svgFor(body.join('\n'))}</figure>`);
      else out.push(`<details${body.length < 8 ? ' open' : ''}><summary>${esc(fence[2] || 'text')} (${body.length} lines)${lastHead ? ` — ${esc(lastHead).slice(0, 120)}` : ''}</summary><pre><code>${esc(body.join('\n'))}</code></pre></details>`);
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) { const id = slug(h[2]); const n = h[1].length; if (n <= 3) toc.push([n, id, h[2]]); out.push(`<h${n} id="${id}">${inline(h[2])}</h${n}>`); lastHead = h[2]; i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]);
      const head = splitRow(rows[0]); const body = rows.slice(2).map(splitRow);
      out.push(`<div class="tbl"><input class="filter" placeholder="Filter ${body.length} rows…"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*[-*]\s+/.test(l)) {
      const items = []; while (i < L.length && /^\s*[-*]\s+/.test(L[i])) { let t = L[i++].replace(/^\s*[-*]\s+/, ''); while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*```/.test(L[i]) && !/^\s*[-*]\s/.test(L[i])) t += ' ' + L[i++].trim(); items.push(t); if (i < L.length && /^\s*```/.test(L[i])) break; }
      out.push(`<ul>${items.map((t) => { const m = /^\*\*(A\d+)\*\*/.exec(t); return `<li${m ? ` id="${m[1]}" class="question"` : ''}>${inline(t)}</li>`; }).join('')}</ul>`); continue;
    }
    if (/^\d+\.\s+/.test(l)) { const items = []; while (i < L.length && /^\d+\.\s+/.test(L[i])) items.push(L[i++].replace(/^\d+\.\s+/, '')); out.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ol>`); continue; }
    if (l.trim() === '') { i++; continue; }
    const para = []; while (i < L.length && L[i].trim() !== '' && !/^(#|\||```|\s*[-*]\s|\d+\.\s)/.test(L[i])) para.push(L[i++]);
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return { body: out.join('\n'), toc };
}
const { body, toc } = toHtml(md);
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DISCOVERY — APEX HR app (f101/f102)</title>
<style>
:root{--fg:#1d2430;--muted:#5b6575;--line:#d9dee7;--bg:#fff;--side:#f5f7fa;--accent:#0b5cad;--t1:#e6f4ea;--t1f:#1e6b34;--t2:#fff4d6;--t2f:#7a5600;--t3:#fde2e1;--t3f:#9b1c1c}
*{box-sizing:border-box}body{margin:0;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--fg);background:var(--bg);display:flex}
nav{position:sticky;top:0;height:100vh;overflow:auto;width:280px;flex:none;background:var(--side);border-right:1px solid var(--line);padding:12px 10px;font-size:13px}
nav a{display:block;color:var(--fg);text-decoration:none;padding:2px 4px;border-radius:4px}nav a:hover{background:#e3e8f0}nav .l3{padding-left:18px;color:var(--muted)}
nav input{width:100%;padding:6px;margin-bottom:8px;border:1px solid var(--line);border-radius:4px}
main{flex:1;min-width:0;padding:16px 28px 80px;max-width:1500px}h1{font-size:24px}h2{border-bottom:2px solid var(--line);padding-bottom:4px;margin-top:36px}h3{margin-top:26px}h4{margin:18px 0 6px}
.tbl{overflow:auto;margin:8px 0 16px}table{border-collapse:collapse;font-size:12.5px;width:100%}th,td{border:1px solid var(--line);padding:4px 6px;text-align:left;vertical-align:top}th{background:var(--side);position:sticky;top:0}
.filter{margin:2px 0 4px;padding:4px 6px;border:1px solid var(--line);border-radius:4px;width:260px;font-size:12px}
code{background:#f0f2f5;padding:0 3px;border-radius:3px;font-size:12px}pre{background:#f6f8fa;border:1px solid var(--line);padding:8px;overflow:auto;font-size:12px}pre code{background:none}
details{margin:4px 0 10px}summary{cursor:pointer;color:var(--accent);font-size:12.5px}
.t1,.t2,.t3{padding:0 6px;border-radius:10px;font-weight:600;white-space:nowrap}.t1{background:var(--t1);color:var(--t1f)}.t2{background:var(--t2);color:var(--t2f)}.t3{background:var(--t3);color:var(--t3f)}
li.question{background:#fff8e1;border-left:4px solid #f0a500;padding:4px 8px;margin:4px 0;list-style:none}a.aq{color:#8a5a00;font-weight:600}
figure.diagram{overflow:auto;border:1px solid var(--line);padding:8px;margin:8px 0}figure.diagram svg{max-width:100%;height:auto}
</style></head><body>
<nav><input id="tocq" placeholder="Search sections…">${toc.map(([n, id, t]) => `<a class="l${n}" href="#${id}">${esc(t)}</a>`).join('')}</nav>
<main>${body}</main>
<script>
document.querySelectorAll('.tbl').forEach(function(w){var q=w.querySelector('.filter');var rows=w.querySelectorAll('tbody tr');q.addEventListener('input',function(){var v=q.value.toLowerCase();rows.forEach(function(r){r.style.display=r.textContent.toLowerCase().indexOf(v)>=0?'':'none';});});});
var tq=document.getElementById('tocq');tq.addEventListener('input',function(){var v=tq.value.toLowerCase();document.querySelectorAll('nav a').forEach(function(a){a.style.display=a.textContent.toLowerCase().indexOf(v)>=0?'':'none';});});
</script></body></html>
`;
writeFileSync('DISCOVERY.html', html);
console.log(`DISCOVERY.md: ${Object.keys(G).length} generated blocks; manifest: ${units.length} units; DISCOVERY.html: ${html.length} bytes, ${mi} diagrams`);
