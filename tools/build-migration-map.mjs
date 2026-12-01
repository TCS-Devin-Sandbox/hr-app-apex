import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const backend = json('docs/migration-manifest.json').units;
const frontend = new Map(json('docs/fe-manifest.json').units.map((unit) => [unit.id, unit]));
const entries = backend.map((unit) => ({ unit, ui: frontend.get(`${unit.id}.ui`) }));
const marker = '<!-- Generated component mapping';
const end = '<!-- End generated component mapping -->';
const migration = read('MIGRATION.md');
const linkDefinitions = new Map();
const targets = new Map();
const sourceLines = new Map();
const usedUnits = new Set();
const cited = new Map();
for (const [directory, extension] of [['frontend/src/app', '.ts'], ['backend/src/main/java', '.java']]) {
  for (const file of readdirSync(resolve(root, directory), { recursive: true })) {
    if (!file.endsWith(extension) || file.endsWith('.spec.ts')) continue;
    const path = `${directory}/${file}`;
    for (const line of read(path).split('\n').filter((line) => /(?:\/\/|\*)\s*APEX:/.test(line))) {
      for (const [, source, locations] of line.matchAll(/(export\/f\d+\/[\w/.-]+\.yaml):(\d+(?:,\d+)*)/g)) {
        for (const location of locations.split(',')) {
          const key = `${source}:${location}`;
          if (!cited.has(key)) cited.set(key, new Set());
          cited.get(key).add(path);
        }
      }
    }
  }
}

function cell(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('|', '&#124;').replace(/\s+/g, ' ').trim();
}

function link(label, path, line) {
  if (!statSync(resolve(root, path)).isFile()) throw new Error(`Not a file: ${path}`);
  const href = line ? `${path}#L${line}` : path;
  if (line) {
    if (!sourceLines.has(path)) sourceLines.set(path, read(path).trimEnd().split(/\r?\n/).length);
    if (!Number.isInteger(line) || line < 1 || line > sourceLines.get(path)) {
      throw new Error(`Invalid source: ${href}`);
    }
  }
  if (!linkDefinitions.has(href)) linkDefinitions.set(href, `m${linkDefinitions.size + 1}`);
  return `[${label}][${linkDefinitions.get(href)}]`;
}

function target(path) {
  if (!targets.has(path)) {
    const content = read(path);
    let label = basename(path);
    if (path.endsWith('.java')) {
      label = basename(path, '.java');
      if (!new RegExp(`\\b(?:class|interface|record|enum)\\s+${label}\\b`).test(content)) {
        throw new Error(`Missing Java declaration: ${path} (${label})`);
      }
    } else if (path.endsWith('.ts')) {
      const classes = [...content.matchAll(/^export (?:abstract )?class (\w+)/gm)];
      if (classes.length === 1) label = classes[0][1];
    }
    targets.set(path, link(label, path));
  }
  return targets.get(path);
}

const match = (source, row) => source?.file === row.file && source.line === row.line;
const direct = (row) => entries.filter(({ unit, ui }) =>
  [unit.source, ...(unit.sources ?? []), ui?.source, ...(ui?.sources ?? [])]
    .some((source) => match(source, row)));

function details(matches, layer = 'all') {
  const files = new Set();
  const notes = new Set();
  for (const { unit, ui } of matches) {
    usedUnits.add(unit.id);
    if (layer === 'all') unit.javaTargets.forEach((path) => files.add(path));
    (ui?.angularTargets ?? []).forEach((path) => files.add(path));
    if (layer === 'all') {
      unit.openQuestions.forEach((id) => notes.add(id));
      unit.unresolved.forEach((text) => notes.add(text));
      if (ui?.notes) notes.add(ui.notes);
    }
  }
  return { files: [...files].map(target).join(', ') || '—', note: [...notes].join('; ') };
}

function exportRows(app) {
  const { rows } = JSON.parse(execFileSync(process.execPath,
    ['tools/apex-dump.mjs', `export/${app}`, '--format', 'json'],
    { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }));
  const theme = `export/${app}/readable/application/shared_components/theme_42/`;
  for (const [name, kind, header] of [
    ['global_template_options', 'theme.global-template-option', 'Global Template Option'],
    ['template_option_groups', 'theme.template-option-group', 'Template Option Group'],
    ['universal_theme', 'theme.style', 'Style'],
  ]) {
    const file = `${theme}${name}.yaml`;
    read(file).split(/\r?\n/).forEach((text, index) => {
      const match = new RegExp(`^- # =+ ${header}: (.*?) =+\\s*$`).exec(text);
      if (match) rows.push({ app, file, kind, name: match[1], line: index + 1 });
    });
  }
  const details = [];
  const shared = `export/${app}/readable/application/shared_components`;
  const sources = ['plugins.yaml', ...readdirSync(resolve(root, theme)).map((file) => `theme_42/${file}`)];
  const existing = new Set(rows.map((row) => `${row.file}:${row.line}`));
  for (const source of sources) {
    const file = `${shared}/${source}`;
    let parent = '';
    read(file).split(/\r?\n/).forEach((text, index) => {
      const match = /^(\s*)- # =+ ([^:]+): (.*?) =+\s*$/.exec(text);
      if (!match) return;
      if (!match[1]) parent = match[3];
      if (!existing.has(`${file}:${index + 1}`)) {
        const prefix = source === 'plugins.yaml' ? 'plugin' : 'theme';
        details.push({ app, file, kind: `${prefix}.${match[2].toLowerCase().replaceAll(' ', '-')}`,
          name: match[3], line: index + 1, parent });
      }
    });
  }
  return { rows, details };
}

function mapping(row, pages, recent) {
  const matches = direct(row);
  if (row.app === 'f102') {
    const { files } = details(matches);
    return [files, 'Reference only', files === '—' ? 'Not baseline (A1).' :
      'Target is the f101 implementation (A1).'];
  }
  if (matches.length) {
    const { files, note } = details(matches);
    const status = matches.some(({ ui }) => ui?.status === 'blocked') ? 'Blocked' :
      files !== '—' ? 'Mapped' : 'Reference only';
    return [files, status, note || 'No deviation recorded on the matched manifest unit.'];
  }
  if (row.kind.startsWith('theme.')) {
    const files = ['frontend/src/styles.scss', 'frontend/src/styles/_variables.scss'].map(target);
    return [files.join(', '), 'Theme context', 'No one-for-one Universal Theme port (A39).'];
  }
  const citedFiles = cited.get(`${row.file}:${row.line}`);
  if (citedFiles) {
    return [[...citedFiles].map(target).join(', '), 'Source cited', 'Direct code citation; parity not asserted.'];
  }
  if (row.page) {
    const { files } = details(pages.get(row.page) ?? [], 'ui');
    return [files, files === '—' ? 'Unmapped' : 'Page context',
      'Owning page only; no independent target attested.'];
  }
  const parent = recent.get(row.parent);
  const related = parent ? direct(parent) : [];
  if (related.length) {
    const { files } = details(related);
    return [files, files === '—' ? 'Reference only' : 'Parent context',
      'Owning shared component only; no independent replacement attested.'];
  }
  return ['—', 'Unmapped', 'No direct target recorded in either manifest.'];
}

function render(rows) {
  const pages = new Map(rows.filter((row) => row.kind === 'page').map((row) => [row.page, direct(row)]));
  const groups = Map.groupBy(rows, (row) => row.page ? `P${row.page} — ${row.pageName}` : 'Shared and application components');
  const tables = [];
  for (const [title, group] of groups) {
    const recent = new Map();
    tables.push(`#### ${cell(title)}`, '', '| Source | Kind / component | Replacement | Status | Deviation or scope |',
      '|---|---|---|---|---|');
    for (const row of group) {
      const [files, status, deviation] = mapping(row, pages, recent);
      const parent = row.parent && !row.page ? ` (${row.parent})` : '';
      tables.push(`| ${link(`L${row.line}`, row.file, row.line)} | ${cell(row.kind)}: ${cell(row.name || row.type || basename(row.file))}${cell(parent)} | ${files} | ${status} | ${cell(deviation)} |`);
      if (row.name) recent.set(`${row.kind}:${row.name}`, row);
    }
    tables.push('');
  }
  return tables.join('\n');
}

const apps = ['f101', 'f102'].map((app) => ({ app, ...exportRows(app) }));
const job = { kind: 'job', name: 'Purge tasks', file: 'sql/purge_tasks.sql', line: 1 };
const sections = apps.map(({ app, rows }) => `### ${app}\n\n${rows.length} export rows.\n\n${render(rows)}`);
sections.push(`### Oracle maintenance script\n\n${render([job]).replace('Shared and application components', 'Purge job')}`);
const remaining = entries.filter(({ unit }) => !usedUnits.has(unit.id));
if (remaining.length) {
  const table = remaining.map(({ unit, ui }) => {
    const { files, note } = details([{ unit, ui }]);
    const status = ui?.status === 'blocked' ? 'Blocked' : files === '—' ? 'Reference only' : 'Mapped';
    return `| ${link(`L${unit.source.line}`, unit.source.file, unit.source.line)} | ${cell(unit.id)} | ${files} | ${status} | ${cell(note)} |`;
  });
  sections.push(['### Additional manifest citations', '',
    '| Source | Unit | Replacement | Status | Deviation or scope |', '|---|---|---|---|---|', ...table].join('\n'));
}

const refs = [...linkDefinitions].map(([href, id]) => `[${id}]: ${href}`).join('\n');
const generated = `${marker}; run node tools/build-migration-map.mjs -->\n\n${sections.join('\n')}\n\n${refs}\n\n${end}`;
const mainLinks = linkDefinitions.size;
const verifiedTargets = new Set(targets.keys());
linkDefinitions.clear();
targets.clear();
const appendixPath = 'docs/migration-component-details.md';
const appendixTables = apps.map(({ app, details }) => `## ${app}\n\n${render(details)}`);
const appendixRefs = [...linkDefinitions].map(([href, id]) => `[${id}]: ../${href}`).join('\n');
const appendix = ['# Component mapping — nested template and plug-in metadata', '',
  'Generated by `node tools/build-migration-map.mjs`. See the [main component mapping](../MIGRATION.md#component-mapping).',
  '', ...appendixTables, appendixRefs, ''].join('\n');
targets.keys().forEach((path) => verifiedTargets.add(path));
const start = migration.indexOf(marker);
const finish = migration.indexOf(end);
if (start < 0 || finish < start) throw new Error('Missing component mapping markers');
const expected = migration.slice(0, start) + generated + migration.slice(finish + end.length);

if (process.argv.includes('--check')) {
  if (migration !== expected) throw new Error('Component mapping is stale; run node tools/build-migration-map.mjs');
  if (read(appendixPath) !== appendix) throw new Error('Nested component mapping is stale; regenerate it');
  for (const [, path] of migration.matchAll(/\]\((?!https?:|#)([^)#]+)(?:#[^)]+)?\)/g)) {
    statSync(resolve(root, path));
  }
} else {
  writeFileSync(resolve(root, 'MIGRATION.md'), expected);
  writeFileSync(resolve(root, appendixPath), appendix);
}
console.log(`Phase 4 mapping: ${apps.map(({ app, rows, details }) => `${app} ${rows.length + details.length}`).join(', ')}; 1 purge script; ${usedUnits.size}/${backend.length} manifest units indexed.`);
console.log(`Verified ${verifiedTargets.size} target files and declarations where applicable; ${mainLinks + linkDefinitions.size} source/target links.`);
