// Minimal, line-aware reader for the APEX "readable" YAML export (APEX 24.x).
// Supports exactly what the export uses: block mappings, block sequences
// (items introduced by "- # ====== <Kind>: <Name> ===" or "- value"), plain,
// single- and double-quoted scalars, literal block scalars ("|", "|-", "|2")
// and trailing reference comments ("name: X # 123").
// Every mapping/sequence item carries non-enumerable metadata:
//   __line  (1-based line of the item), __lines[key] (line of each key),
//   __title (text of the "# ====== Kind: Name" comment), __kind, __name,
//   __refs[key] (the id in a trailing "# 123" comment).
import { readFileSync } from 'node:fs';

const meta = (obj, extra) => {
  for (const [k, v] of Object.entries(extra)) {
    Object.defineProperty(obj, k, { value: v, enumerable: false, writable: true });
  }
  return obj;
};

function indentOf(s) {
  const m = /^( *)/.exec(s);
  return m[1].length;
}

function parseScalar(raw) {
  let s = raw.trim();
  if (s === '') return { value: null };
  if (s.startsWith("'")) {
    let out = '';
    let i = 1;
    for (; i < s.length; i++) {
      if (s[i] === "'") {
        if (s[i + 1] === "'") { out += "'"; i++; continue; }
        break;
      }
      out += s[i];
    }
    const rest = s.slice(i + 1);
    const ref = /#\s*(\S+)/.exec(rest);
    return { value: out, ref: ref ? ref[1] : undefined };
  }
  if (s.startsWith('"')) {
    let i = 1;
    for (; i < s.length; i++) {
      if (s[i] === '\\') { i++; continue; }
      if (s[i] === '"') break;
    }
    const lit = s.slice(0, i + 1);
    let value;
    try { value = JSON.parse(lit); } catch { value = lit.slice(1, -1); }
    const ref = /#\s*(\S+)/.exec(s.slice(i + 1));
    return { value, ref: ref ? ref[1] : undefined };
  }
  const c = /^(.*?)\s+#\s*(.*)$/.exec(s);
  if (c) return { value: c[1], ref: c[2] };
  return { value: s };
}

const KEY_RE = /^(\S(?:[^:]|:(?! |$))*?):(?: (.*))?$/;

export function parseApexYaml(text) {
  const lines = text.split(/\r?\n/);
  let pos = 0;
  const isSkippable = (l) => l.trim() === '' || /^\s*#/.test(l) || l.trim() === '---';
  const skip = () => { while (pos < lines.length && isSkippable(lines[pos])) pos++; };

  function blockScalar(header, keyIndent) {
    const m = /^\|([-+]?)(\d*)([-+]?)$/.exec(header.trim());
    const chomp = m[1] || m[3];
    let start = pos;
    let contentIndent = m[2] ? keyIndent + Number(m[2]) : null;
    const body = [];
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.trim() === '') { body.push(''); pos++; continue; }
      const ind = indentOf(l);
      if (ind <= keyIndent) break;
      if (contentIndent === null) contentIndent = ind;
      if (ind < contentIndent) break;
      body.push(l.slice(contentIndent));
      pos++;
    }
    while (body.length && body[body.length - 1] === '') { body.pop(); }
    let value = body.join('\n');
    if (chomp !== '-') value += '\n';
    while (start < lines.length && lines[start].trim() === '') start++;
    return { value };
  }

  function parseValueAfterKey(rest, keyIndent) {
    // returns { value, ref, line? }
    if (rest === undefined || rest.trim() === '') {
      skip();
      if (pos >= lines.length) return { value: null };
      const l = lines[pos];
      const ind = indentOf(l);
      if (ind > keyIndent) return { value: parseNode(ind) };
      if (ind === keyIndent && l.slice(ind).startsWith('- ')) return { value: parseSeq(ind) };
      return { value: null };
    }
    if (/^\|[-+]?\d*[-+]?\s*$/.test(rest.trim())) return blockScalar(rest, keyIndent);
    return parseScalar(rest);
  }

  function parseMap(indent, first) {
    const obj = meta({}, { __lines: {}, __refs: {}, __line: undefined });
    if (first) {
      obj.__line = first.line;
      assign(obj, first.key, first.rest, first.line, indent);
    }
    for (;;) {
      skip();
      if (pos >= lines.length) break;
      const l = lines[pos];
      const ind = indentOf(l);
      if (ind !== indent) break;
      const body = l.slice(ind);
      if (body.startsWith('- ')) break;
      const m = KEY_RE.exec(body.replace(/\s+$/, ''));
      if (!m) throw new Error(`Unparseable line ${pos + 1}: ${l}`);
      const line = pos + 1;
      if (obj.__line === undefined) obj.__line = line;
      pos++;
      assign(obj, m[1], m[2], line, indent);
    }
    return obj;
  }

  function assign(obj, key, rest, line, indent) {
    const r = parseValueAfterKey(rest, indent);
    obj[key] = r.value;
    obj.__lines[key] = r.line || line;
    if (r.ref) obj.__refs[key] = r.ref;
  }

  function parseSeq(indent) {
    const arr = [];
    for (;;) {
      skip();
      if (pos >= lines.length) break;
      const l = lines[pos];
      const ind = indentOf(l);
      if (ind !== indent || !l.slice(ind).startsWith('- ')) break;
      const line = pos + 1;
      const after = l.slice(ind + 2);
      pos++;
      if (/^#/.test(after.trim())) {
        const title = after.trim().replace(/^#\s*=*\s*/, '').replace(/\s*=+\s*$/, '');
        const tm = /^([^:]+):\s*(.*)$/.exec(title);
        skip();
        const item = (pos < lines.length && indentOf(lines[pos]) > indent)
          ? parseNode(indentOf(lines[pos]))
          : meta({}, { __lines: {}, __refs: {} });
        meta(item, { __line: line, __title: title, __kind: tm ? tm[1] : title, __name: tm ? tm[2] : '' });
        arr.push(item);
      } else {
        const m = KEY_RE.exec(after.replace(/\s+$/, ''));
        if (m && !after.startsWith("'") && !after.startsWith('"')) {
          arr.push(parseMap(indent + 2, { key: m[1], rest: m[2], line }));
        } else {
          const r = parseScalar(after);
          arr.push(r.value);
        }
      }
    }
    meta(arr, { __line: arr.length ? undefined : undefined });
    return arr;
  }

  function parseNode(indent) {
    skip();
    if (pos >= lines.length) return null;
    const body = lines[pos].slice(indent);
    if (body.startsWith('- ')) return parseSeq(indent);
    return parseMap(indent);
  }

  // Header comment of a single-object document ("# ====== Page: Home ===")
  let title;
  for (const l of lines) {
    if (l.trim() === '---' || l.trim() === '') continue;
    if (/^#\s*=+/.test(l)) title = l.replace(/^#\s*=*\s*/, '').replace(/\s*=+\s*$/, '');
    break;
  }
  const root = parseNode(0);
  skip();
  if (pos < lines.length) throw new Error(`Trailing content at line ${pos + 1}: ${lines[pos]}`);
  if (root && title && !Array.isArray(root)) {
    const tm = /^([^:]+):\s*(.*)$/.exec(title);
    meta(root, { __title: title, __kind: tm ? tm[1] : title, __name: tm ? tm[2] : '' });
  }
  return root;
}

export function readApexYaml(file) {
  return parseApexYaml(readFileSync(file, 'utf8'));
}

// Flattens a node to [path, value, line, ref] tuples (leaves only, nested
// sequences of titled items are skipped: they are reported as child rows).
export function flatten(node, prefix = '', out = []) {
  if (node === null || node === undefined) return out;
  if (Array.isArray(node)) {
    if (node.every((x) => typeof x !== 'object' || x === null)) {
      out.push([prefix, node.join(', '), undefined, undefined]);
      return out;
    }
    node.forEach((x, i) => {
      if (x && x.__title) return;
      flatten(x, `${prefix}[${i}]`, out);
    });
    return out;
  }
  for (const k of Object.keys(node)) {
    const v = node[k];
    const p = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object') {
      if (Array.isArray(v) && v.length && v.every((x) => typeof x !== 'object')) {
        out.push([p, v.join(', '), node.__lines[k], node.__refs[k]]);
      } else flatten(v, p, out);
    } else {
      out.push([p, v, node.__lines[k], node.__refs[k]]);
    }
  }
  return out;
}
