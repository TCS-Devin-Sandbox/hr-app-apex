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
const has102 = new Set(P102.map((p) => p.page));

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
  if (tp) s += ` → page ${tp}`;
  if (db) s += ` (${db})`;
  if (act === 'Defined by Dynamic Action') {
    const das = R[b.app].filter((d) => d.page === b.page && d.kind === 'dynamic-action' && attr(d, 'when.button') === b.name);
    const acts = das.flatMap((d) => R[b.app].filter((x) => x.parent === `dynamic-action:${d.name}` && x.page === b.page).map((x) => x.name));
    if (acts.length) s += `: ${[...new Set(acts)].join(', ')}`;
  }
  return s;
}

// ---------- navigation ----------
function navEdges(a) {
  const edges = [];
  for (const r of R[a]) {
    for (const x of r.attrs) {
      if (/(^|\.)(target|link|home-url|details-page)\.page$|(^|\.)link\.page$|target\.page$/.test(x.key) || /\.page$/.test(x.key) && /target|link/.test(x.key)) {
        const to = String(x.value).replace(/\s.*$/, '');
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
  return [p.page, p.name, attr(p, 'identification.alias'), `${mode}${tmpl ? ` / ${tmpl}` : ''}`, attr(p, 'security.authentication'), attr(p, 'security.authorization-scheme') || 'none',
    regions.map((r) => `${r.name} (${r.type})`).join('; '), items.length + (facets.length ? ` + ${facets.length} facets` : ''), proc.length, da.length, btn.length, val.length, br.length, has102.has(p.page) ? 'yes' : '**absent**', loc(p)];
}
G.pages = table(['id', 'name', 'alias', 'mode / template', 'authentication (f101)', 'page authorization scheme', 'regions (type)', 'items', 'processes', 'dynamic actions', 'buttons', 'validations', 'branches', 'in f102', 'source'], P101.map((p) => pageRow(p, 'f101')));

G['page-details'] = P101.filter((p) => p.page !== '0').map((p) => {
  const a = 'f101';
  const out = [`#### Page ${p.page}: ${p.name}`, ''];
  const btn = onPage(a, p.page, 'button');
  if (btn.length) out.push(table(['button', 'label', 'what it does', 'condition / authorization', 'source'], btn.map((b) => [b.name, attr(b, 'identification.label'), buttonDoes(b), cond(b), loc(b)])), '');
  const items = onPage(a, p.page, 'item');
  if (items.length) out.push(table(['item', 'type', 'label', 'required', 'column', 'format / LOV / default', 'condition', 'source'], items.map((i) => [i.name, i.type, attr(i, 'label.label'), attr(i, 'validation.value-required') === 'true' ? 'yes' : '', attr(i, 'source.column'),
    [attr(i, 'appearance.format-mask'), attr(i, /^list-of-values\.(list-of-values|static-values)$/), attr(i, 'default.static-value') && `default ${attr(i, 'default.static-value')}`, attr(i, 'validation.maximum-length') && `max ${attr(i, 'validation.maximum-length')}`].filter(Boolean).join('; '), cond(i), loc(i)])), '');
  const proc = onPage(a, p.page, 'process');
  if (proc.length) out.push(table(['process', 'type', 'point', 'condition', 'tables / DML', 'source'], proc.map((x) => [x.name, x.type, attr(x, 'execution.point'), cond(x), [...tablesOf(x), ...dmlOf(x)].join(', ') || attr(x, 'identification.form-region'), loc(x)])), '');
  const val = onPage(a, p.page, 'validation');
  if (val.length) out.push(table(['validation', 'type', 'item', 'message (verbatim)', 'condition', 'source'], val.map((v) => [v.name, attr(v, 'validation.type'), attr(v, 'validation.item'), attr(v, 'error.error-message'), cond(v), loc(v)])), '');
  const da = onPage(a, p.page, 'dynamic-action');
  if (da.length) out.push(table(['dynamic action', 'event', 'on', 'actions', 'source'], da.map((d) => [d.name, attr(d, 'when.event'), [attr(d, 'when.selection-type'), attr(d, /^when\.(button|region|item\(s\)|jquery-selector)$/)].filter(Boolean).join(' '),
    R[a].filter((x) => x.page === p.page && x.parent === `dynamic-action:${d.name}`).map((x) => x.name).join(', '), loc(d)])), '');
  const br = onPage(a, p.page, 'branch');
  if (br.length) out.push(table(['branch', 'type', 'target', 'source'], br.map((b) => [b.name, attr(b, /\.type$/), attr(b, /url$/), loc(b)])), '');
  return out.join('\n');
}).join('\n');

const E101 = navEdges('f101');
G.navmap = table(['from', 'to page', 'via', 'source'], E101.map((e) => [e.from, e.to, e.via, e.where]));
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
G.authz = table(['scheme', 'type', 'exact definition', 'evaluation', 'source'], shared('f101', 'authorization').map((s) => [s.name, attr(s, 'authorization-scheme.type'), `${attr(s, 'settings.type')}: ${attr(s, 'settings.name(s)')}`, attr(s, /evaluation-point/), loc(s)])) +
  '\n\nUsage of authorization schemes (every reference in f101):\n\n' + table(['scheme', 'page', 'component', 'source'], R.f101.filter((r) => r.kind === 'authorization' && r.type === 'reference').map((r) => [r.name, r.page, r.parent, loc(r)]).concat(
    R.f101.filter((r) => r.kind === 'list.entry' && attr(r, /authorization-scheme$/)).map((r) => [attr(r, /authorization-scheme$/), 'menu', `list entry ${r.name}`, loc(r)])));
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
G.dbrefs = table(['object', 'kind', 'referenced by (f101 page: component)', 'DDL in repository'], [...TABLES, ...APEXV].map((t) => {
  const users = R.f101.filter((r) => !r.kind.startsWith('theme') && tablesOfAny(r, t)).map((r) => `${r.page !== '' ? `p${r.page}` : r.kind}: ${r.name}`);
  return [t, t.startsWith('APEX_') ? 'APEX dictionary view (runtime)' : t.endsWith('_VIEW') ? 'view' : 'table', [...new Set(users)].join('; '), t.startsWith('APEX_') ? 'n/a (APEX engine)' : '**missing**'];
}));
function tablesOfAny(r, t) { const txt = [...r.code.map((c) => c.text), ...r.attrs.filter((x) => /table-name$/.test(x.key)).map((x) => x.value)].join('\n').replace(/'[^']*'/g, ''); return new RegExp(`\\b${t}\\b`, 'i').test(txt); }
G.columns = (() => {
  const cols = new Map();
  const add = (t, c, how, r, line) => { if (!c) return; const k = `${t}.${c.toUpperCase()}`; if (!cols.has(k)) cols.set(k, { t, c: c.toUpperCase(), how: new Set(), src: new Set() }); const e = cols.get(k); if (how) e.how.add(how); e.src.add(`${loc(r, line)}`); };
  for (const reg of R.f101.filter((r) => r.kind === 'region' && attr(r, 'source.table-name'))) {
    const t = attr(reg, 'source.table-name');
    for (const i of R.f101.filter((x) => x.page === reg.page && (x.kind === 'item' && attr(x, 'source.form-region') === reg.name || x.parent === `region:${reg.name}` && x.kind === 'region.column'))) {
      const col = attr(i, 'source.column') || (i.kind === 'region.column' ? attr(i, 'source.database-column') || i.name : '');
      const dt = attr(i, 'source.data-type');
      add(t, col, [dt, attr(i, 'source.primary-key') === 'true' ? 'PK' : '', attr(i, 'validation.value-required') === 'true' ? 'required' : '', attr(i, 'validation.maximum-length') ? `max ${attr(i, 'validation.maximum-length')}` : ''].filter(Boolean).join(' '), i);
    }
  }
  return table(['table', 'column', 'type / flags from export metadata', 'evidence (first 3)'], [...cols.values()].sort((x, y) => (x.t + x.c).localeCompare(y.t + y.c)).map((e) => [e.t, e.c, [...e.how].join('; '), [...e.src].slice(0, 3).join(', ')]));
})();

G.code = R.f101.filter((r) => !r.kind.startsWith('theme') && r.code.some((c) => /sql|plsql|javascript/.test(c.lang))).map((r) => r.code.filter((c) => /sql|plsql|javascript/.test(c.lang)).map((c) => [r, c])).flat()
  .map(([r, c]) => `- **${r.page !== '' ? `p${r.page}` : r.kind.split('.')[0]} ${r.kind} "${r.name}"** \`${c.key}\` (${loc(r, c.line)}) — ${c.lang}; Oracle/APEX constructs: ${oraOf(c.text).join(', ') || 'none'}; tables: ${tablesOfAny2(c.text) || 'none'}\n\n  \`\`\`${c.lang === 'plsql' ? 'sql' : c.lang}\n${c.text.split('\n').map((l) => `  ${l}`).join('\n')}\n  \`\`\``).join('\n');
function tablesOfAny2(t) { const s = t.replace(/'[^']*'/g, ''); return [...TABLES, ...APEXV].filter((x) => new RegExp(`\\b${x}\\b`, 'i').test(s)).join(', '); }

G['page-tables'] = table(['page', 'component', 'tables / views', 'access'], R.f101.filter((r) => r.page !== '' && !/column|axis|facet|filter|saved-report/.test(r.kind)).map((r) => [r, [...TABLES, ...APEXV].filter((t) => tablesOfAny(r, t))]).filter(([, t]) => t.length).map(([r, t]) => {
  const dml = r.kind === 'process' && /DML|Interactive Grid/.test(r.type) ? 'read/write (DML)' : dmlOf(r).length ? dmlOf(r).join(', ') : (r.kind === 'region' && /Form|Interactive Grid/.test(r.type) ? 'read/write via form/grid' : 'read');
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
for (const p of P101) {
  if (p.page === '0') continue;
  const writes = onPage('f101', p.page, 'process').some((x) => /DML|Interactive Grid|Automatic Row/.test(x.type));
  const tier = T3PAGES.has(p.page) ? 3 : writes ? 2 : 1;
  const id = `P${p.page}.page`;
  units.push({ id, kind: 'page', name: p.name, app: has102.has(p.page) ? ['f101', 'f102'] : ['f101'], source: { file: p.file, line: p.line }, tier, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
  for (const x of onPage('f101', p.page, 'process')) {
    const t = /Workflow|Approval|Login|Authentication|Human Task/i.test(x.type) || T3PAGES.has(p.page) && x.code.length ? 3 : /DML|Interactive Grid/.test(x.type) ? 2 : 1;
    units.push({ id: `P${p.page}.${slug(x.name)}`, kind: 'process', name: x.name, processType: x.type, app: has102.has(p.page) ? ['f101', 'f102'] : ['f101'], source: { file: x.file, line: x.line }, tier: Math.max(t, tier === 3 && /Workflow/.test(x.type) ? 3 : t), status: 'pending', deps: [id], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
  }
}
const wf = R.f101.find((r) => r.kind === 'workflow');
const td = R.f101.find((r) => r.kind === 'task-definition');
units.push({ id: 'WF.request-workflow', kind: 'workflow', name: wf.name, app: ['f101', 'f102'], source: { file: wf.file, line: wf.line }, tier: 3, status: 'pending', deps: ['TASK.request-approval'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
units.push({ id: 'TASK.request-approval', kind: 'task-definition', name: td.name, app: ['f101', 'f102'], source: { file: td.file, line: td.line }, tier: 3, status: 'pending', deps: ['P7.page'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
units.push({ id: 'JOB.purge-tasks', kind: 'scheduled-job', name: 'sql/purge_tasks.sql', app: ['f101'], source: { file: 'sql/purge_tasks.sql', line: 1 }, tier: 3, status: 'pending', deps: ['WF.request-workflow'], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'authorization')) units.push({ id: `AUTHZ.${slug(s.name)}`, kind: 'authorization-scheme', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 3, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'authentication')) units.push({ id: `AUTHN.${slug(s.name)}`, kind: 'authentication-scheme', name: s.name, app: s.name === 'No Authentication' ? ['f101'] : ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 3, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of shared('f101', 'lov')) units.push({ id: `LOV.${slug(s.name)}`, kind: 'lov', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
for (const s of R.f101.filter((r) => r.kind === 'list')) units.push({ id: `LIST.${slug(s.name)}`, kind: 'list', name: s.name, app: ['f101', 'f102'], source: { file: s.file, line: s.line }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
units.push({ id: 'THEME.universal-theme-42', kind: 'theme', name: 'Universal Theme 42', app: ['f101', 'f102'], source: { file: 'export/f101/readable/application/shared_components/theme_42/universal_theme.yaml', line: 1 }, tier: 1, status: 'pending', deps: [], javaTargets: [], angularTargets: [], unresolved: [], openQuestions: [] });
// dependencies derived from the export
const byId = new Map(units.map((u) => [u.id, u]));
const addDep = (u, d) => { if (byId.has(u) && byId.has(d) && !byId.get(u).deps.includes(d)) byId.get(u).deps.push(d); };
for (const e of E101) if (/^\d+$/.test(e.from) && e.from !== e.to) addDep(`P${e.from}.page`, `P${e.to}.page`);
for (const r of R.f101.filter((x) => x.kind === 'lov' && x.type === 'reference')) addDep(`P${r.page}.page`, `LOV.${slug(r.name)}`);
addDep('P16.request-workflow', 'WF.request-workflow');
for (const p of ['P7.page', 'P21.page']) addDep(p, 'TASK.request-approval');
for (const p of ['P18.page', 'P19.page']) addDep(p, 'WF.request-workflow');
for (const e of R.f101.filter((r) => r.kind === 'list.entry' && attr(r, /authorization-scheme$/))) { const pg = attr(e, /target\.page$/); addDep(`P${pg}.page`, `AUTHZ.${slug(attr(e, /authorization-scheme$/))}`); }
addDep('P9999.page', 'AUTHN.oracle-apex-accounts');
for (const [id, q] of Object.entries(AQ.units || {})) { const u = byId.get(id); if (u) { u.openQuestions = q.openQuestions || []; u.unresolved = q.unresolved || []; if (q.status) u.status = q.status; } }
writeFileSync('docs/migration-manifest.json', JSON.stringify({ generatedBy: 'tools/build-discovery.mjs', statuses: ['pending', 'analysed', 'approved', 'generated', 'verified', 'done', 'blocked', 'needs-human'], units }, null, 2) + '\n');
G.risk = table(['unit', 'kind', 'name', 'tier', 'why', 'source', 'open questions'], units.map((u) => [u.id, u.kind, u.name, `Tier ${u.tier}`,
  u.tier === 3 ? (u.kind === 'page' || u.kind === 'process' ? 'workflow/approval/authentication across transactions' : u.kind === 'scheduled-job' ? 'deletes data, runs outside a request' : 'workflow or security') : u.tier === 2 ? 'CRUD with validation' : 'static or read-only',
  `${u.source.file.replace(/^export\//, '')}:${u.source.line}`, u.openQuestions.join(', ')]));

// ---------- write DISCOVERY.md ----------
let md = readFileSync('DISCOVERY.md', 'utf8');
for (const [k, v] of Object.entries(G)) {
  const re = new RegExp(`(<!-- GEN:${k} -->)[\\s\\S]*?(<!-- /GEN:${k} -->)`);
  if (!re.test(md)) { console.error(`missing GEN block ${k}`); process.exitCode = 1; continue; }
  md = md.replace(re, `$1\n${v}\n$2`);
}
writeFileSync('DISCOVERY.md', md);

// ---------- DISCOVERY.html ----------
mkdirSync('docs/analysis/diagrams', { recursive: true });
let mi = 0;
const svgFor = (src) => {
  const f = `docs/analysis/diagrams/diagram-${++mi}`;
  writeFileSync(`${f}.mmd`, src);
  try {
    execFileSync('mmdc', ['-i', `${f}.mmd`, '-o', `${f}.svg`, '-b', 'white', ...(existsSync('tools/puppeteer.json') ? ['-p', 'tools/puppeteer.json'] : [])], { stdio: 'ignore' });
  } catch { /* keep previously rendered svg, if any */ }
  return existsSync(`${f}.svg`) ? readFileSync(`${f}.svg`, 'utf8').replace(/<\?xml[^>]*>/, '') : `<pre class="mermaid-src">${esc(src)}</pre>`;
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
