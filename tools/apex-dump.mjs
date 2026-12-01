#!/usr/bin/env node
// Dumps an extracted Oracle APEX application export to one row per construct.
//
// Layout handled: the APEX 24.x split export, i.e.
//   <appDir>/f<NNN>.sql                       full install script (single file)
//   <appDir>/readable/application/f<NNN>.yaml application attributes
//   <appDir>/readable/application/pages/pNNNNN.yaml           one file per page
//   <appDir>/readable/application/shared_components/*.yaml    shared components
// The readable YAML is the primary source (file + line of every row). Each row
// also carries the line of the matching "p_id=>wwv_flow_imp.id(<id>)" in the
// install script, so a reader can check the same component in f<NNN>.sql.
//
// Usage: node tools/apex-dump.mjs <appDir> [--format tsv|json|md]
// Output goes to stdout. No dependencies besides Node >= 18.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative, basename } from 'node:path';
import { readApexYaml, flatten } from './lib/apex-yaml.mjs';

const args = process.argv.slice(2);
const appDir = args.find((a) => !a.startsWith('--'));
const fmtIdx = args.indexOf('--format');
const format = fmtIdx >= 0 ? args[fmtIdx + 1] : 'tsv';
if (!appDir) {
  console.error('usage: node tools/apex-dump.mjs <appDir> [--format tsv|json|md]');
  process.exit(2);
}
const root = process.cwd();
const rel = (f) => relative(root, f).split('\\').join('/');
const readable = join(appDir, 'readable', 'application');
if (!existsSync(readable)) {
  console.error(`no readable YAML export under ${readable}`);
  process.exit(2);
}
const appYamlFile = readdirSync(readable).find((f) => /^f\d+\.yaml$/.test(f));
const appId = appYamlFile ? appYamlFile.replace(/\D/g, '') : basename(appDir).replace(/\D/g, '');
const app = `f${appId}`;

// ---- install-script index: component id -> line, page id -> line ----------
const sqlFile = join(appDir, `f${appId}.sql`);
const sqlIdLine = new Map();
const sqlPageLine = new Map();
if (existsSync(sqlFile)) {
  const sl = readFileSync(sqlFile, 'utf8').split(/\r?\n/);
  let inCreatePage = -1;
  sl.forEach((l, i) => {
    const m = /^[ ,]*p_id=>wwv_flow_imp\.id\((\d+)\)/.exec(l);
    if (m && !sqlIdLine.has(m[1])) sqlIdLine.set(m[1], i + 1);
    if (/wwv_flow_imp_page\.create_page\(/.test(l)) inCreatePage = i;
    const pm = /^\s*p_id=>(\d+)\s*$/.exec(l);
    if (pm && inCreatePage >= 0 && i - inCreatePage <= 2) { sqlPageLine.set(pm[1], i + 1); inCreatePage = -1; }
  });
}

// ---- attribute selection -----------------------------------------------------
const NOISE = [
  /^id$/, /(^|\.)layout\./, /template-options/, /^accessibility\./, /^customization\./,
  /^subscription\./, /ui-defaults-reference/, /(^|\.)heading\.alignment/, /\.alignment$/,
  /^advanced\.(exclude-title-from-translation|region-display-selector|warn-on-unsaved-changes)$/,
  /^server-cache\.(?!evaluation-point$)/, /^quick-picks\.show-quick-picks$/, /^session-management\./,
  /^appearance\.(css-classes|icon|icon-position|hot)$/, /^single-row-view\./, /^enable-users-to\./,
  /^performance\./, /^export-\/-printing\./, /^column-filter\./,
];
const keep = (p) => !NOISE.some((re) => re.test(p));
const CODE_KEY = /(pl\/sql-(code|expression|function-body)|sql-query|sql-expression|javascript-(code|expression)|function-body|(^|\.)code$)/;
const isCode = (v) => typeof v === 'string' && v.includes('\n');
const lang = (path) => {
  if (/javascript|js-/i.test(path)) return 'javascript';
  if (/pl\/sql|plsql/i.test(path)) return 'plsql';
  if (/sql/i.test(path)) return 'sql';
  if (/html|text|message/i.test(path)) return 'text';
  return 'text';
};

function describe(node) {
  const attrs = [];
  const code = [];
  for (const [p, v, line, ref] of flatten(node)) {
    if (v === null || v === undefined || v === '') continue;
    const codeLang = p === 'settings.code' && node.identification?.action === 'Execute JavaScript Code' ? 'javascript' : lang(p);
    if (isCode(v)) { code.push({ key: p, line, lang: codeLang, text: v.replace(/\n$/, '') }); continue; }
    if (CODE_KEY.test(p)) code.push({ key: p, line, lang: codeLang, text: String(v) });
    if (!keep(p)) continue;
    attrs.push({ key: p, value: String(v), line, ref });
  }
  return { attrs, code };
}

const KIND = {
  regions: 'region', 'page-items': 'item', buttons: 'button', validations: 'validation',
  processes: 'process', branches: 'branch', 'dynamic-actions': 'dynamic-action', computations: 'computation',
};
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const rows = [];
function addRow(r) { rows.push(r); return r; }

function emitChildren(node, file, page, parentRow) {
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) {
      for (const child of v) {
        if (!child || !child.__title) continue;
        const r = emit(child, file, page, `${parentRow.kind}.${slug(child.__kind)}`, parentRow);
        emitChildren(child, file, page, r);
      }
    } else if (v && typeof v === 'object') {
      emitChildren(v, file, page, parentRow);
    }
  }
}

function emit(node, file, page, kind, parent) {
  const ident = node.identification || {};
  const { attrs, code } = describe(node);
  const r = addRow({
    app,
    page: page ? page.id : '',
    pageName: page ? page.name : '',
    kind,
    parent: parent ? `${parent.kind}:${parent.name}` : '',
    name: node.__name || ident.name || ident['static-id'] || ident['file-name'] || '',
    type: ident.type || '',
    file: rel(file),
    line: node.__line,
    sqlLine: node.id ? sqlIdLine.get(String(node.id)) || '' : '',
    id: node.id ? String(node.id) : '',
    attrs,
    code,
  });
  return r;
}

// ---- application --------------------------------------------------------------
if (appYamlFile) {
  const f = join(readable, appYamlFile);
  const a = readApexYaml(f);
  const r = emit(a, f, null, 'application');
  r.name = a.identification?.name || r.name;
  emitChildren(a, f, null, r);
}

// ---- pages --------------------------------------------------------------------
const pagesDir = join(readable, 'pages');
const pageFiles = existsSync(pagesDir) ? readdirSync(pagesDir).filter((f) => f.endsWith('.yaml')).sort() : [];
const lovRefs = [];
for (const pf of pageFiles) {
  const f = join(pagesDir, pf);
  const p = readApexYaml(f);
  const page = { id: String(p.id), name: p.identification?.name || '' };
  const pr = emit(p, f, page, 'page');
  pr.name = page.name;
  pr.sqlLine = sqlPageLine.get(page.id) || '';
  for (const [key, kind] of Object.entries(KIND)) {
    for (const c of p[key] || []) {
      const r = emit(c, f, page, kind, null);
      emitChildren(c, f, page, r);
    }
  }
}
// derived reference rows: LOV and authorization scheme usage, per page
for (const r of [...rows]) {
  if (!r.page) continue;
  for (const a of r.attrs) {
    if (/(^|\.)list-of-values(\.list-of-values)?$/.test(a.key) && !/type$/.test(a.key)) {
      lovRefs.push(addRow({ ...base(r), kind: 'lov', name: a.value, type: 'reference', line: a.line, sqlLine: '', id: a.ref || '', attrs: [{ key: 'used-by', value: `${r.kind}:${r.name}` }], code: [] }));
    }
    if (/authorization-scheme$/.test(a.key)) {
      addRow({ ...base(r), kind: 'authorization', name: a.value, type: 'reference', line: a.line, sqlLine: '', id: a.ref || '', attrs: [{ key: 'used-by', value: `${r.kind}:${r.name}` }], code: [] });
    }
  }
  if (r.kind === 'item' || r.kind.endsWith('.column') || r.kind.endsWith('.facet')) {
    const t = r.attrs.find((a) => /list-of-values\.type$/.test(a.key));
    const s = r.code.find((c) => /list-of-values\.sql-query$/.test(c.key));
    const st = r.attrs.filter((a) => /list-of-values\.static-values/.test(a.key));
    if (t && t.value !== 'Shared Component') {
      addRow({ ...base(r), kind: 'lov', name: `(inline) ${r.name}`, type: t.value, line: t.line, sqlLine: '', id: '', attrs: [{ key: 'used-by', value: `${r.kind}:${r.name}` }, ...st], code: s ? [s] : [] });
    }
  }
}
function base(r) { return { app: r.app, page: r.page, pageName: r.pageName, parent: `${r.kind}:${r.name}`, file: r.file }; }

// ---- shared components ------------------------------------------------------
const SHARED = {
  'lovs.yaml': 'lov', 'authorizations.yaml': 'authorization', 'acl_roles.yaml': 'acl-role',
  'authentications.yaml': 'authentication', 'lists.yaml': 'list', 'breadcrumbs.yaml': 'breadcrumb',
  'build_options.yaml': 'build-option', 'app_static_files.yaml': 'static-file',
  'task_definitions.yaml': 'task-definition', 'workflows.yaml': 'workflow', 'plugins.yaml': 'plugin',
};
const scDir = join(readable, 'shared_components');
function sharedFile(f, kind, deep) {
  const doc = readApexYaml(f);
  for (const c of Array.isArray(doc) ? doc : [doc]) {
    if (!c) continue;
    const r = emit(c, f, null, kind);
    if (deep) emitChildren(c, f, null, r);
  }
}
if (existsSync(scDir)) {
  for (const [file, kind] of Object.entries(SHARED)) {
    const f = join(scDir, file);
    if (existsSync(f)) sharedFile(f, kind, kind !== 'plugin');
  }
  const themeDir = join(scDir, 'theme_42');
  if (existsSync(themeDir)) {
    for (const tf of readdirSync(themeDir).sort()) {
      const doc = readApexYaml(join(themeDir, tf));
      for (const c of Array.isArray(doc) ? doc : [doc]) {
        if (!c) continue;
        if (/template_option_groups|global_template_options/.test(tf)) continue;
        const r = emit(c, join(themeDir, tf), null, `theme.${slug(c.__kind || tf.replace('.yaml', ''))}`);
        r.attrs = r.attrs.filter((a) => !/^(subscription|template-options|theme-style|.*\.(definition|html).*)/.test(a.key)).slice(0, 25);
        if (!/universal_theme/.test(tf)) r.code = [];
      }
    }
  }
}
for (const extra of ['page_groups.yaml']) {
  const f = join(readable, extra);
  if (existsSync(f)) sharedFile(f, 'page-group', false);
}
const supDir = join(readable, 'supporting_objects');
if (existsSync(supDir)) {
  for (const sf of readdirSync(supDir).sort()) sharedFile(join(supDir, sf), `supporting-object.${slug(sf.replace('.yaml', ''))}`, true);
}

// ---- output --------------------------------------------------------------
const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\r?\n/g, '\\n');
const attrText = (r) => r.attrs.map((a) => `${a.key}=${a.value}${a.ref ? ` #${a.ref}` : ''}`).join(' | ');
const codeText = (r) => r.code.map((c) => `[${c.key} @${c.line}] ${c.text}`).join(' || ');

if (format === 'json') {
  process.stdout.write(JSON.stringify({ app, generatedBy: 'tools/apex-dump.mjs', source: rel(readable), sqlFile: existsSync(sqlFile) ? rel(sqlFile) : null, rows }, null, 2) + '\n');
} else if (format === 'md') {
  const out = [];
  out.push(`# ${app} construct dump`, '', `Generated by \`node tools/apex-dump.mjs ${rel(appDir)} --format md\`. Do not edit by hand.`, '');
  out.push(`Source: \`${rel(readable)}\`; install-script line column refers to \`${rel(sqlFile)}\`.`, '');
  const groups = new Map();
  for (const r of rows) {
    const g = r.page !== '' ? `Page ${r.page}: ${r.pageName}` : 'Application and shared components';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(r);
  }
  for (const [g, rs] of groups) {
    out.push(`## ${g}`, '', '| kind | name | type | parent | file:line | sql line | attributes |', '|---|---|---|---|---|---|---|');
    const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    for (const r of rs) out.push(`| ${r.kind} | ${cell(r.name)} | ${cell(r.type)} | ${cell(r.parent)} | ${r.file}:${r.line ?? ''} | ${r.sqlLine} | ${cell(attrText(r))} |`);
    out.push('');
    for (const r of rs) {
      for (const c of r.code) {
        out.push(`### ${r.kind} ${r.name} — \`${c.key}\` (${r.file}:${c.line})`, '', '```' + (c.lang === 'text' ? '' : c.lang), c.text, '```', '');
      }
    }
  }
  process.stdout.write(out.join('\n') + '\n');
} else {
  const head = ['app', 'page', 'page_name', 'kind', 'parent', 'name', 'type', 'file', 'line', 'sql_line', 'attributes', 'code'];
  const lines = [head.join('\t')];
  for (const r of rows) lines.push([r.app, r.page, r.pageName, r.kind, r.parent, r.name, r.type, r.file, r.line ?? '', r.sqlLine, attrText(r), codeText(r)].map(esc).join('\t'));
  process.stdout.write(lines.join('\n') + '\n');
}
