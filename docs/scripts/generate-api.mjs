import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reads the component API out of the source so the docs cannot drift from it:
 * prop names, types, defaults and doc comments, plus emits and slots.
 *
 * Members are parsed line by line rather than split on separators, because the
 * source mixes styles: some interfaces end members with `;` and some do not,
 * and doc comments contain apostrophes that naive quote tracking mistakes for
 * string literals.
 */

const here = dirname(fileURLToPath(import.meta.url));
const CORE = join(here, '../../packages/core/src');
const OUT = join(here, '../.vitepress/data/api.json');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

/** Body of the `{ ... }` that starts at `open`, brace-balanced. */
function block(source, open) {
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  return '';
}

const OPEN = '{[(';
const CLOSE = '}])';

function depthOf(line) {
  let delta = 0;
  for (const char of line) {
    if (OPEN.includes(char)) delta++;
    if (CLOSE.includes(char)) delta--;
  }
  return delta;
}

/**
 * Walks an interface body and yields `{ doc, code }` for each member.
 * A member is complete when bracket depth returns to zero.
 */
function parseMembers(body) {
  const members = [];
  let doc = [];
  let buffer = '';
  let depth = 0;
  let inBlockComment = false;

  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line) continue;

    if (inBlockComment) {
      doc.push(line.replace(/^\*+\s?/, '').replace(/\*\/$/, '').trim());
      if (line.includes('*/')) inBlockComment = false;
      continue;
    }
    if (depth === 0 && line.startsWith('/*')) {
      const single = line.match(/^\/\*+\s*(.*?)\s*\*\/$/);
      if (single) doc.push(single[1]);
      else {
        doc.push(line.replace(/^\/\*+\s?/, ''));
        inBlockComment = true;
      }
      continue;
    }
    if (depth === 0 && line.startsWith('//')) {
      doc.push(line.replace(/^\/\/\s?/, ''));
      continue;
    }

    buffer += (buffer ? ' ' : '') + line;
    depth += depthOf(line);

    if (depth <= 0) {
      const code = buffer.replace(/[;,]\s*$/, '').trim();
      if (code) members.push({ doc: doc.filter(Boolean).join(' ').trim(), code });
      buffer = '';
      depth = 0;
      doc = [];
    }
  }

  return members;
}

/* --------------------------------------------------------------- interfaces */

const files = walk(CORE).filter((path) => /\.(ts|vue)$/.test(path));
const interfaces = new Map(); // fallback for imported types
const byFile = new Map(); // every component declares its own `Props`

for (const path of files) {
  const source = readFileSync(path, 'utf8');
  const pattern = /(?:export\s+)?interface\s+(\w+)(?:<[^>]*>)?\s*(?:extends\s+([^{]+))?\{/g;
  let match;
  while ((match = pattern.exec(source))) {
    const [, name, extendsList] = match;
    const entry = {
      body: block(source, source.indexOf('{', match.index + match[0].length - 1)),
      extends: (extendsList ?? '')
        .split(',')
        .map((item) => item.trim().replace(/<.*>/, ''))
        .filter(Boolean),
    };
    if (!byFile.has(path)) byFile.set(path, new Map());
    byFile.get(path).set(name, entry);
    if (name !== 'Props') interfaces.set(name, entry);
  }
}

function membersOf(name, file = null, seen = new Set()) {
  const entry = (file && byFile.get(file)?.get(name)) ?? interfaces.get(name);
  const key = `${file ?? ''}:${name}`;
  if (!entry || seen.has(key)) return [];
  seen.add(key);

  const inherited = entry.extends.flatMap((parent) => membersOf(parent, file, seen));
  const own = parseMembers(entry.body)
    .map(({ doc, code }) => {
      const member = code.match(/^(\w+)(\?)?\s*:\s*([\s\S]+)$/);
      if (!member) return null;
      const [, prop, optional, type] = member;
      return {
        name: prop,
        required: !optional,
        type: type.replace(/\s+/g, ' ').trim(),
        description: doc,
      };
    })
    .filter(Boolean);

  // A component's own declaration wins over an inherited one of the same name.
  const merged = new Map();
  for (const member of [...inherited, ...own]) merged.set(member.name, member);
  return [...merged.values()];
}

/* --------------------------------------------------------------- components */

const api = {};

for (const path of files.filter((file) => file.endsWith('.vue'))) {
  const name = basename(path, '.vue');
  const source = readFileSync(path, 'utf8');

  const generic = source.match(/defineProps<\s*(\w+)(?:<[^>]*>)?\s*>/);
  const inline = source.match(/defineProps<\s*\{/);
  let props = [];

  if (generic) {
    props = membersOf(generic[1], path);
  } else if (inline) {
    const body = block(source, source.indexOf('{', inline.index));
    interfaces.set('__inline__', { body, extends: [] });
    props = membersOf('__inline__');
    interfaces.delete('__inline__');
  }

  const defaults = {};
  const withDefaults = source.indexOf('withDefaults(');
  if (withDefaults !== -1) {
    const objectStart = source.indexOf('{', source.indexOf('),', withDefaults));
    if (objectStart !== -1) {
      for (const { code } of parseMembers(block(source, objectStart))) {
        const pair = code.match(/^'?([\w-]+)'?\s*:\s*([\s\S]+)$/);
        if (pair) defaults[pair[1]] = pair[2].replace(/\s+/g, ' ').trim();
      }
    }
  }

  const emitsMatch = source.match(/defineEmits<\s*\{/);
  const emits = [];
  if (emitsMatch) {
    for (const { doc, code } of parseMembers(block(source, source.indexOf('{', emitsMatch.index)))) {
      const pair = code.match(/^'?([\w:-]+)'?\s*:\s*\[([\s\S]*)\]$/);
      if (pair) {
        emits.push({
          name: pair[1],
          payload: pair[2].replace(/\s+/g, ' ').trim() || '-',
          description: doc,
        });
      }
    }
  }

  const template = source.slice(source.indexOf('<template>'));
  const slots = new Set();
  // A quoted attribute can contain ">" (v-if="group > 0"), so skip over strings.
  for (const slot of template.matchAll(/<slot\b((?:"[^"]*"|'[^']*'|[^>])*)>/g)) {
    const named = slot[1].match(/name="(\w+)"/);
    slots.add(named ? named[1] : 'default');
  }
  for (const slot of source.matchAll(/\$slots\.(\w+)/g)) slots.add(slot[1]);

  if (!props.length && !emits.length && !slots.size) continue;

  api[name] = {
    props: props.map((prop) => ({
      ...prop,
      default: defaults[prop.name] ?? (prop.required ? '-' : 'undefined'),
    })),
    emits,
    slots: [...slots].sort(),
  };
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(api, null, 2)}\n`);

const total = Object.values(api).reduce((sum, entry) => sum + entry.props.length, 0);
console.log(`API written: ${Object.keys(api).length} components, ${total} props`);
console.log(
  Object.entries(api)
    .map(([name, entry]) => `${name}(${entry.props.length})`)
    .join(' '),
);
