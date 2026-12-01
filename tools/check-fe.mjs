import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const ts = createRequire(new URL('frontend/package.json', root))('typescript');
const read = path => readFileSync(new URL(path, root), 'utf8');
const exists = path => existsSync(new URL(path, root));
const manifest = JSON.parse(read('docs/fe-manifest.json'));
const backend = JSON.parse(read('docs/migration-manifest.json'));
const traceability = read('docs/FE-TRACEABILITY.md');
const apiPath = 'frontend/src/app/core/services/api.service.ts';
const contract = read('docs/api-contract.md');
const normalizePath = path => path.replace(/\{\w+\}/g, '{}');
const errors = [];
const ids = new Set();
const backendIds = new Set(backend.units.map(unit => unit.id));
const traced = new Set([...traceability.matchAll(/^\| `([^`]+)` \|/gm)].map(row => row[1]));
const citedTargets = new Set();
const sourceLengths = new Map();

for (const unit of manifest.units) {
  if (ids.has(unit.id)) errors.push(`Duplicate UI unit: ${unit.id}`);
  ids.add(unit.id);
  if (!traced.has(unit.id)) errors.push(`Missing traceability row: ${unit.id}`);
  if (!unit.backendUnits.length || !unit.backendUnits.includes(unit.id.replace(/\.ui$/, '')) ||
      !unit.id.endsWith('.ui') || unit.backendUnits.some(id => !backendIds.has(id))) {
    errors.push(`Invalid backend unit mapping: ${unit.id}`);
  }
  if (!sourceLengths.has(unit.source.file)) {
    sourceLengths.set(unit.source.file, exists(unit.source.file) ? read(unit.source.file).split('\n').length : 0);
  }
  if (!Number.isInteger(unit.source.line) || unit.source.line < 1 || unit.source.line > sourceLengths.get(unit.source.file)) {
    errors.push(`Invalid export source: ${unit.id}`);
  }
  if (unit.status === 'implemented' && !unit.angularTargets.length) errors.push(`Missing Angular target: ${unit.id}`);
  if (unit.status !== 'implemented' && !unit.notes) errors.push(`Missing gap notes: ${unit.id}`);
  for (const target of unit.angularTargets) citedTargets.add(target);
  for (const spec of unit.specs) {
    if (!spec.endsWith('.spec.ts') || !exists(spec)) errors.push(`Missing spec: ${unit.id} -> ${spec}`);
  }
}
for (const id of backendIds) if (!ids.has(id + '.ui')) errors.push(`Missing UI entry: ${id}.ui`);
for (const id of traced) if (!ids.has(id)) errors.push(`Unregistered traceability row: ${id}`);
for (const target of citedTargets) {
  if (!exists(target) || !/^\s*\/\/ APEX:\s+\S/m.test(read(target))) {
    errors.push(`Angular target needs a // APEX: citation: ${target}`);
  }
}

const contractRoutes = new Set([...contract.matchAll(/^\| (GET|POST|PUT|PATCH|DELETE) \| (\/api\/[^ |]+) \|/gm)]
  .map(([, verb, path]) => verb + ' ' + normalizePath(path)));
const registry = read(apiPath).split('export const endpoints = {')[1]?.split('} as const;')[0] ?? '';
const endpoints = new Set();
for (const declaration of registry.trim().split('\n')) {
  const route = declaration.match(/^\s*(\w+): \['(GET|POST|PUT|PATCH|DELETE)', '(\/[^']+)'\],\s*$/);
  if (!route) {
    errors.push(`Invalid endpoint declaration: ${declaration}`);
    continue;
  }
  const [, name, method, path] = route;
  if (endpoints.has(name)) errors.push(`Duplicate endpoint: ${name}`);
  endpoints.add(name);
  if (!contractRoutes.has(method + ' ' + normalizePath('/api' + path))) {
    errors.push(`Endpoint outside API contract: ${method} /api${path}`);
  }
}
if (!endpoints.size) errors.push('API endpoint registry is empty');

const sourceRoot = fileURLToPath(new URL('frontend/src/app/', root));
let registryDispatches = 0;
for (const file of readdirSync(sourceRoot, { recursive: true })) {
  if (!file.endsWith('.ts') || file.endsWith('.spec.ts')) continue;
  const path = 'frontend/src/app/' + file;
  const source = read(path);
  const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  function checkHttp(node) {
    const text = node.getText(tree);
    const parent = node.parent;
    const isApiClient = path === apiPath && ts.isIdentifier(node) && text === 'HttpClient' && (
      (ts.isImportSpecifier(parent) && !parent.propertyName) ||
      (ts.isTypeReferenceNode(parent) && ts.isParameter(parent.parent) &&
        parent.parent.name.getText(tree) === 'http' && ts.isConstructorDeclaration(parent.parent.parent))
    );
    if (ts.isIdentifier(node) && ['HttpClient', 'XMLHttpRequest', 'fetch'].includes(text) && !isApiClient) {
      errors.push(`Production HTTP must go through the API registry: ${path}`);
    }
    if (path === apiPath && (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) &&
        node.expression.kind === ts.SyntaxKind.ThisKeyword &&
        (ts.isPropertyAccessExpression(node) ? node.name.text === 'http' :
          ts.isStringLiteralLike(node.argumentExpression) && node.argumentExpression.text === 'http')) {
      const call = parent.parent;
      const method = ts.findAncestor(node, ts.isMethodDeclaration);
      const declarations = method?.body?.statements.filter(ts.isVariableStatement)
        .flatMap(statement => [...statement.declarationList.declarations]) ?? [];
      const dispatch = ts.isPropertyAccessExpression(parent) && parent.name.text === 'request' &&
        ts.isCallExpression(call) && call.expression === parent && method?.name.getText(tree) === 'call' &&
        declarations.some(d => d.name.getText(tree) === '[method, template]' && d.initializer?.getText(tree) === 'endpoints[endpoint]') &&
        declarations.some(d => d.name.getText(tree) === 'path' && d.initializer?.getText(tree).startsWith('template.replace(')) &&
        call.arguments[0]?.getText(tree) === 'method' && call.arguments[1]?.getText(tree) === 'environment.apiUrl + path';
      if (dispatch) registryDispatches++;
      else errors.push(`Production HTTP must go through the API registry: ${path}: ${parent.getText(tree)}`);
    }
    ts.forEachChild(node, checkHttp);
  }
  checkHttp(tree);
  for (const [, endpoint] of source.matchAll(/(?:\bapi|\.api)\.call(?:<[^\n]+?>)?\(\s*['"](\w+)['"]/g)) {
    if (!endpoints.has(endpoint)) errors.push(`Unknown endpoint ${endpoint}: ${path}`);
  }
}
if (registryDispatches !== 1) errors.push('Expected one HTTP dispatch through the API registry');

console.log(`FE traceability: ${ids.size} units, ${traced.size} rows, ${citedTargets.size} cited targets, ${endpoints.size} contract endpoints`);
for (const error of errors) console.error('FAIL ' + error);
console.log(`${errors.length} FAIL`);
process.exitCode = errors.length ? 1 : 0;
