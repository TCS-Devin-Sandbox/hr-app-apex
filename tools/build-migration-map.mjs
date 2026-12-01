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
const ranges = [];
const lineCounts = new Map();
const lineCount = (path) => {
  if (!lineCounts.has(path)) lineCounts.set(path, read(path).trimEnd().split(/\r?\n/).length);
  return lineCounts.get(path);
};
const citation = /((?:export\/f\d+\/[\w/.-]*\/)?)([\w-]+\.(?:yaml|sql)):(\d+(?:\s*[–-]\s*\d+)?(?:\s*,\s*\d+(?:\s*[–-]\s*\d+)?)*)/g;
const comment = /^\s*(?:\/\/|\/\*|\*|--)/;
const sqlComment = /^\s*COMMENT\s+ON\b[^;]*?\s+IS\s+'((?:[^']|'')*)'\s*;/gim;
const sourceFiles = [['frontend/src/app', '.ts'], ['backend/src/main/java', '.java'],
  ['backend/src/main/resources/db/migration', '.sql']];
for (const [directory, extension] of sourceFiles) {
  for (const file of readdirSync(resolve(root, directory), { recursive: true })) {
    if (!file.endsWith(extension) || file.endsWith('.spec.ts')) continue;
    const path = `${directory}/${file}`;
    let base = '';
    const content = read(path);
    const lines = content.split('\n').map((text) => comment.test(text) ? text : '');
    const sqlComments = extension === '.sql' ? [...content.matchAll(sqlComment)].map(([, value]) => value) : [];
    for (const text of [...lines, ...sqlComments.flatMap((value) => ['', value])]) {
      if (!text) { base = ''; continue; }
      for (const [, dir, name, locations] of text.matchAll(citation)) {
        if (dir) base = dir;
        else if (!base) continue;
        const source = `${base}${name}`;
        if (!source.startsWith('export/') || !statSync(resolve(root, source), { throwIfNoEntry: false })?.isFile()) continue;
        for (const location of locations.split(',')) {
          const [from, to = from] = location.split(/[–-]/).map((value) => Number(value.trim()));
          if (from === to && from !== 1) {
            const key = `${source}:${from}`;
            if (!cited.has(key)) cited.set(key, new Set());
            cited.get(key).add(path);
          } else {
            ranges.push({ source, from, to: from === to ? lineCount(source) : to, path });
          }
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
  const paths = new Set();
  const notes = new Set();
  for (const { unit, ui } of matches) {
    usedUnits.add(unit.id);
    if (layer === 'all') unit.javaTargets.forEach((path) => paths.add(path));
    (ui?.angularTargets ?? []).forEach((path) => paths.add(path));
    if (layer === 'all') {
      unit.openQuestions.forEach((id) => notes.add(id));
      unit.unresolved.forEach((text) => notes.add(text));
      if (ui?.notes) notes.add(ui.notes);
    }
  }
  return { paths: [...paths], note: [...notes].join('; ') };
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

const short = (source) => source.replace(/^export\/f\d+\/readable\/application\//, '');
const blockRows = new Map();
const blockRanges = new Map();
const sqlSource = (row) => `export/${row.app}/${row.app}.sql`;
const exactCitations = (row) => {
  const paths = new Set(cited.get(`${row.file}:${row.line}`) ?? []);
  if (row.sqlLine) (cited.get(`${sqlSource(row)}:${row.sqlLine}`) ?? []).forEach((path) => paths.add(path));
  (blockRows.get(row) ?? []).forEach((path) => paths.add(path));
  return [...paths];
};
const rangeCitations = (row) => [
  ...(blockRanges.get(row) ?? []),
  ...ranges.filter(({ source, from, to }) => (source === row.file && from <= row.line && row.line <= to) ||
    (row.sqlLine && source === sqlSource(row) && from <= row.sqlLine && row.sqlLine <= to)),
];

function indexBlocks(rows) {
  // A citation of an attribute line inside a component's YAML block names the innermost enclosing component.
  const byFile = Map.groupBy(rows, (row) => row.file);
  const contents = new Map();
  const indent = (text) => /^\s*/.exec(text)[0].length;
  function ownerOf(file, line) {
    const fileRows = byFile.get(file);
    if (!fileRows || fileRows.some((row) => row.line === line)) return;
    if (!contents.has(file)) contents.set(file, read(file).split(/\r?\n/));
    const lines = contents.get(file);
    const depth = indent(lines[line - 1] ?? '');
    return fileRows.filter((row) => row.line < line && indent(lines[row.line - 1]) < depth)
      .sort((x, y) => y.line - x.line)[0];
  }
  for (const [key, paths] of cited) {
    const [, file, line] = /^(.*):(\d+)$/.exec(key);
    const owner = ownerOf(file, Number(line));
    if (!owner) continue;
    if (!blockRows.has(owner)) blockRows.set(owner, new Set());
    paths.forEach((path) => blockRows.get(owner).add(path));
  }
  for (const range of ranges) {
    const owner = ownerOf(range.source, range.from);
    if (!owner) continue;
    if (!blockRanges.has(owner)) blockRanges.set(owner, []);
    blockRanges.get(owner).push(range);
  }
}

function ancestors(row, recent) {
  const chain = [];
  const seen = new Set();
  for (let parent = recent.get(row.parent); parent && !seen.has(parent); parent = recent.get(parent.parent)) {
    seen.add(parent);
    chain.push(parent);
  }
  return chain;
}

function roleSchemes(row, rows) {
  if (row.kind !== 'acl-role') return [];
  return rows.filter((scheme) => scheme.kind === 'authorization' && scheme.app === row.app && !scheme.page
    && (scheme.attrs ?? []).some(({ key, value }) => key === 'settings.name(s)'
      && String(value).split(',').map((name) => name.trim()).includes(row.name)));
}

function mapping(row, pages, recent, rows) {
  const matches = direct(row);
  if (row.app === 'f102') {
    const { paths } = details(matches);
    return [paths, 'Reference only', paths.length ? 'Target is the f101 implementation (A1).' : 'Not baseline (A1).'];
  }
  const exact = exactCitations(row);
  const covering = rangeCitations(row);
  const citedPaths = [...new Set([...exact, ...covering.map(({ path }) => path)])];
  const schemes = roleSchemes(row, rows);
  if (schemes.length) {
    const paths = new Set(citedPaths);
    const notes = new Set();
    for (const scheme of schemes) {
      const { paths: schemePaths, note } = details(direct(scheme));
      [...schemePaths, ...exactCitations(scheme)].forEach((path) => paths.add(path));
      if (note) notes.add(note);
    }
    const names = schemes.map((scheme) => `${scheme.name} (${short(scheme.file)}:${scheme.line})`).join(', ');
    return [[...paths], 'Mapped', `Enforced through ${names}, which name this role. ${[...notes].join('; ')}`.trim()];
  }
  if (matches.length) {
    const { paths, note } = details(matches);
    const all = [...new Set([...paths, ...citedPaths])];
    const status = matches.some(({ ui }) => ui?.status === 'blocked') ? 'Blocked' :
      all.length ? 'Mapped' : 'Reference only';
    return [all, status, note || 'No deviation recorded on the matched manifest unit.'];
  }
  if (row.kind.startsWith('theme.')) {
    return [['frontend/src/styles.scss', 'frontend/src/styles/_variables.scss', ...citedPaths], 'Theme context',
      'No one-for-one Universal Theme port (A39).'];
  }
  if (exact.length) return [citedPaths, 'Source cited', 'Direct code citation; parity not asserted.'];
  const chain = ancestors(row, recent);
  const owner = chain.findIndex((parent) => direct(parent).length);
  const citedParent = chain.slice(0, owner < 0 ? chain.length : owner).find((parent) => exactCitations(parent).length);
  if (covering.length || citedParent) {
    const paths = new Set(covering.map(({ path }) => path));
    if (citedParent) exactCitations(citedParent).forEach((path) => paths.add(path));
    const reasons = [...new Set(covering.map(({ source, from, to }) => `${short(source)}:${from}–${to}`))]
      .map((text) => `Within cited range ${text}`);
    if (citedParent) reasons.push(`Owning component ${citedParent.kind} ${citedParent.name} (L${citedParent.line}) is cited`);
    return [[...paths], covering.length ? 'Range cited' : 'Parent cited', `${reasons.join('; ')}; parity not asserted.`];
  }
  if (row.page) {
    const { paths } = details(pages.get(row.page) ?? [], 'ui');
    return [paths, paths.length ? 'Page context' : 'Unmapped', 'Owning page only; no independent target attested.'];
  }
  const parent = owner < 0 ? undefined : chain[owner];
  if (parent) {
    const { paths, note } = details(direct(parent));
    return [paths, paths.length ? 'Parent context' : 'Reference only',
      owner > 0 && note ? note : 'Owning shared component only; no independent replacement attested.'];
  }
  return [[], 'Unmapped', 'No direct target recorded in either manifest.'];
}

const mapped = [];
function render(rows) {
  const pages = new Map(rows.filter((row) => row.kind === 'page').map((row) => [row.page, direct(row)]));
  const groups = Map.groupBy(rows, (row) => row.page ? `P${row.page} — ${row.pageName}` : 'Shared and application components');
  const tables = [];
  for (const [title, group] of groups) {
    const recent = new Map();
    tables.push(`#### ${cell(title)}`, '', '| Source | Kind / component | Replacement | Status | Deviation or scope |',
      '|---|---|---|---|---|');
    for (const row of group) {
      const [paths, status, deviation] = mapping(row, pages, recent, rows);
      mapped.push({ row, paths, status, recent: new Map(recent) });
      const files = paths.map(target).join(', ') || '—';
      const parent = row.parent && !row.page ? ` (${row.parent})` : '';
      tables.push(`| ${link(`L${row.line}`, row.file, row.line)} | ${cell(row.kind)}: ${cell(row.name || row.type || basename(row.file))}${cell(parent)} | ${files} | ${status} | ${cell(deviation)} |`);
      if (row.name) recent.set(`${row.kind}:${row.name}`, row);
    }
    tables.push('');
  }
  return tables.join('\n');
}

function verifyCitations() {
  // Every f101 construct whose source line is cited by target code must name that code and not be Unmapped.
  const problems = [];
  for (const { row, paths, status, recent } of mapped) {
    if (row.app !== 'f101') continue;
    const sources = new Set([...exactCitations(row), ...rangeCitations(row).map(({ path }) => path)]);
    const missing = [...sources].filter((path) => !paths.includes(path));
    if (missing.length) problems.push(`${row.file}:${row.line} ${row.kind} ${row.name}: cited by ${missing.join(', ')} but not mapped to it`);
    const covered = sources.size || ancestors(row, recent).some((parent) => exactCitations(parent).length);
    if (status === 'Unmapped' && covered) problems.push(`${row.file}:${row.line} ${row.kind} ${row.name}: cited but Unmapped`);
  }
  if (problems.length) throw new Error(`Citation coverage failed:\n${problems.join('\n')}`);
  return mapped.filter(({ row, status }) => row.app === 'f101' && status === 'Unmapped').length;
}

const apps = ['f101', 'f102'].map((app) => ({ app, ...exportRows(app) }));
indexBlocks(apps.flatMap(({ rows, details }) => [...rows, ...details]));
const job = { kind: 'job', name: 'Purge tasks', file: 'sql/purge_tasks.sql', line: 1 };
const sections = apps.map(({ app, rows }) => `### ${app}\n\n${rows.length} export rows.\n\n${render(rows)}`);
sections.push(`### Oracle maintenance script\n\n${render([job]).replace('Shared and application components', 'Purge job')}`);
const remaining = entries.filter(({ unit }) => !usedUnits.has(unit.id));
if (remaining.length) {
  const table = remaining.map(({ unit, ui }) => {
    const { paths, note } = details([{ unit, ui }]);
    const files = paths.map(target).join(', ') || '—';
    const status = ui?.status === 'blocked' ? 'Blocked' : paths.length ? 'Mapped' : 'Reference only';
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
const unmapped = verifyCitations();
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
console.log(`Citations: ${cited.size} lines, ${ranges.length} ranges/files; every cited f101 construct names its citing code; ${unmapped} uncited f101 rows Unmapped.`);
console.log(`Verified ${verifiedTargets.size} target files and declarations where applicable; ${mainLinks + linkDefinitions.size} source/target links.`);
