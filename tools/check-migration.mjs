#!/usr/bin/env node
// Validates docs/migration-manifest.json. Exits 1 on any FAIL.
// Checks: every unit has tier 1-3 and a known status; every dep is a unit; ids are unique;
// a blocked unit has an unresolved entry; every javaTargets/angularTargets file exists and
// contains an "APEX:" source comment (once code exists); openQuestions are A-ids present in DISCOVERY.md.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';

function hasSourceComment(path, text) {
  if (/^\.html?$/i.test(extname(path))) {
    const tokens = /<!--[\s\S]*?-->|<(script|style|textarea|title)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi;
    return [...text.matchAll(tokens)].some(([token]) => token.startsWith('<!--') && token.includes('APEX:'));
  }
  const tokens = /\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"""(?:\\[\s\S]|(?!""")[\s\S])*"""|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`/g;
  return [...text.matchAll(tokens)].some(([token]) => token.startsWith('/') && token.includes('APEX:'));
}

const backendJava = 'backend/src/main/java/com/tcs/hr/';
const portedPackages = new Set(['controller', 'domain', 'dto', 'job', 'repository', 'service', 'workflow']);
const transportTypes = new Set(['dto/PageQuery.java', 'dto/PageResponse.java']);
const portedSupport = new Set(['support/DbClock.java', 'support/RowVersion.java', 'exception/ApexMessages.java',
  'exception/GlobalExceptionHandler.java', 'security/SecurityConfig.java', 'security/Role.java',
  'security/AppUserDetailsService.java', 'security/SeedPasswordOverride.java']);
const sourceReference = /(?:^|\n)[ \t]*(?:\/\/|\/\*\*?|\*)\s*APEX:[^\r\n]*?\b((?:export\/[\w./-]+|sql\/purge_tasks\.sql)):(\d+)/g;
const sourceLengths = new Map();

function hasExportReference(comment) {
  return [...comment.matchAll(sourceReference)].some(([, file, line]) => {
    if (!sourceLengths.has(file)) {
      sourceLengths.set(file, existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/).length : 0);
    }
    return Number(line) > 0 && Number(line) <= sourceLengths.get(file);
  });
}

function hasMemberSource(lines, i) {
  let start = i;
  while (start > 0 && lines[start - 1].trim() !== '' && !/^\s*}\s*$/.test(lines[start - 1])) start--;
  return hasExportReference(lines.slice(start, i).join('\n'));
}

function checkBackendMembers(path, source) {
  const lines = source.split(/\r?\n/);
  const relative = path.slice(backendJava.length);
  const declaration = lines.findIndex((line) => /^(?:(?:public|final|abstract|sealed) )*(class|enum|record|interface) /.test(line));
  if (declaration < 0 || !hasMemberSource(lines, declaration)) {
    fails.push(`${path}: class has no APEX export file and line comment`);
  }
  if (/^(controller|service|workflow|job)\//.test(relative)) {
    for (const [i, line] of lines.entries()) {
      if (/^ {4}public\s+[\w<>,? .\[\]]+\s+\w+\(/.test(line)
          && !hasMemberSource(lines, i)) {
        fails.push(`${path}:${i + 1}: method has no APEX export file and line comment`);
      }
    }
  }
  if (path === backendJava + 'dto/TaskDtos.java') {
    for (const [field, sourceLine] of [['newPotentialOwner', 4061], ['newValue', 4082]]) {
      const i = lines.findIndex((line) => line.includes('@NotBlank(') && line.includes(`String ${field})`));
      if (i < 0 || !hasMemberSource(lines, i)
          || !lines[i - 1].includes('export/f101/readable/application/pages/p00007.yaml:')
          || !lines[i - 1].includes(`:${sourceLine}`)) {
        fails.push(`${path}: ${field} validator has no P7 validation message source (line ${sourceLine})`);
      }
    }
  }
}

const file = process.argv[2] || 'docs/migration-manifest.json';
const m = JSON.parse(readFileSync(file, 'utf8'));
const STATUSES = ['pending', 'analysed', 'approved', 'generated', 'verified', 'done', 'blocked', 'needs-human'];
const disc = existsSync('DISCOVERY.md') ? readFileSync('DISCOVERY.md', 'utf8') : '';
const aIds = new Set([...disc.matchAll(/\*\*(A\d+)\*\*/g)].map((x) => x[1]));
const fails = [];
const warns = [];
const ids = new Set();
const checkedBackendMembers = new Set();
for (const u of m.units) {
  if (ids.has(u.id)) fails.push(`${u.id}: duplicate id`);
  ids.add(u.id);
}
let targets = 0;
for (const u of m.units) {
  if (![1, 2, 3].includes(u.tier)) fails.push(`${u.id}: missing or invalid tier (${u.tier})`);
  if (!STATUSES.includes(u.status)) fails.push(`${u.id}: invalid status ${u.status}`);
  if (!u.source || !u.source.file || !u.source.line) fails.push(`${u.id}: missing source file/line`);
  else if (!existsSync(u.source.file)) fails.push(`${u.id}: source file ${u.source.file} not found`);
  for (const d of u.deps || []) if (!ids.has(d)) fails.push(`${u.id}: dependency ${d} is not a unit`);
  if (u.status === 'blocked' && !(u.unresolved || []).length) fails.push(`${u.id}: blocked without unresolved entry`);
  for (const q of u.openQuestions || []) if (disc && !aIds.has(q)) fails.push(`${u.id}: open question ${q} not defined in DISCOVERY.md`);
  for (const t of [...(u.javaTargets || []), ...(u.angularTargets || [])]) {
    targets++;
    const p = typeof t === 'string' ? t : t.file;
    if (!existsSync(p)) { fails.push(`${u.id}: target ${p} does not exist`); continue; }
    const source = readFileSync(p, 'utf8');
    if (!hasSourceComment(p, source)) fails.push(`${u.id}: target ${p} has no "APEX:" source comment`);
    if (p.startsWith(backendJava) && !checkedBackendMembers.has(p)) {
      checkBackendMembers(p, source);
      checkedBackendMembers.add(p);
    }
  }
  if (u.tier === 3 && u.status === 'done' && !u.signedOffBy) warns.push(`${u.id}: tier 3 done without signedOffBy`);
}
if (existsSync(backendJava)) {
  for (const dir of readdirSync(backendJava, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const name of readdirSync(backendJava + dir.name).filter((name) => name.endsWith('.java')
        && !['package-info.java', 'module-info.java'].includes(name))) {
      const relative = `${dir.name}/${name}`;
      if ((portedPackages.has(dir.name) && !transportTypes.has(relative) || portedSupport.has(relative))
          && !checkedBackendMembers.has(backendJava + relative)) {
        fails.push(`${backendJava + relative}: ported class is missing from javaTargets`);
      }
    }
  }
}
const byTier = [1, 2, 3].map((t) => m.units.filter((u) => u.tier === t).length);
const byStatus = Object.fromEntries(STATUSES.map((s) => [s, m.units.filter((u) => u.status === s).length]).filter(([, n]) => n));
for (const f of fails) console.log(`FAIL ${f}`);
for (const w of warns) console.log(`WARN ${w}`);
console.log(`units: ${m.units.length}; tiers 1/2/3: ${byTier.join('/')}; status: ${JSON.stringify(byStatus)}; targets checked: ${targets}`);
console.log(`${fails.length} FAIL, ${warns.length} WARN`);
process.exit(fails.length ? 1 : 0);
