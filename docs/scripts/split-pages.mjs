import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Writes many markdown pages from one bundle file, so a batch of docs can be
 * authored in a single pass. Pages are separated by:  ===== path/to/page.md =====
 */
const here = dirname(fileURLToPath(import.meta.url));
const bundle = readFileSync(process.argv[2], 'utf8');

const parts = bundle.split(/^===== (.+?) =====$/m);
let written = 0;

for (let i = 1; i < parts.length; i += 2) {
  const path = parts[i].trim();
  const body = parts[i + 1].replace(/^\n/, '');
  const target = join(here, '..', path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body.trimEnd() + '\n');
  written++;
  console.log('  ' + path);
}

console.log(`${written} pages written`);
