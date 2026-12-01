#!/usr/bin/env node
// Validates docs/migration-manifest.json. Exits 1 on any FAIL.
// Checks: every unit has tier 1-3 and a known status; every dep is a unit; ids are unique;
// a blocked unit has an unresolved entry; every javaTargets/angularTargets file exists and
// contains an "APEX:" source comment (once code exists); openQuestions are A-ids present in DISCOVERY.md.
import { readFileSync, existsSync } from 'node:fs';
import { extname } from 'node:path';

function hasSourceComment(path, text) {
  if (/^\.html?$/i.test(extname(path))) {
    const tokens = /<!--[\s\S]*?-->|<(script|style|textarea|title)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>|<\/?[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi;
    return [...text.matchAll(tokens)].some(([token]) => token.startsWith('<!--') && token.includes('APEX:'));
  }
  const tokens = /\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|"""(?:\\[\s\S]|(?!""")[\s\S])*"""|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|`(?:\\[\s\S]|[^`\\])*`/g;
  return [...text.matchAll(tokens)].some(([token]) => token.startsWith('/') && token.includes('APEX:'));
}

const file = process.argv[2] || 'docs/migration-manifest.json';
const m = JSON.parse(readFileSync(file, 'utf8'));
const STATUSES = ['pending', 'analysed', 'approved', 'generated', 'verified', 'done', 'blocked', 'needs-human'];
const disc = existsSync('DISCOVERY.md') ? readFileSync('DISCOVERY.md', 'utf8') : '';
const aIds = new Set([...disc.matchAll(/\*\*(A\d+)\*\*/g)].map((x) => x[1]));
const fails = [];
const warns = [];
const ids = new Set();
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
    if (!hasSourceComment(p, readFileSync(p, 'utf8'))) fails.push(`${u.id}: target ${p} has no "APEX:" source comment`);
  }
  if (u.tier === 3 && u.status === 'done' && !u.signedOffBy) warns.push(`${u.id}: tier 3 done without signedOffBy`);
}
const byTier = [1, 2, 3].map((t) => m.units.filter((u) => u.tier === t).length);
const byStatus = Object.fromEntries(STATUSES.map((s) => [s, m.units.filter((u) => u.status === s).length]).filter(([, n]) => n));
for (const f of fails) console.log(`FAIL ${f}`);
for (const w of warns) console.log(`WARN ${w}`);
console.log(`units: ${m.units.length}; tiers 1/2/3: ${byTier.join('/')}; status: ${JSON.stringify(byStatus)}; targets checked: ${targets}`);
console.log(`${fails.length} FAIL, ${warns.length} WARN`);
process.exit(fails.length ? 1 : 0);
